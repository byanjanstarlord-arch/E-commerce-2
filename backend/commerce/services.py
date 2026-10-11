import hashlib
import json
from decimal import Decimal
from datetime import timedelta
from django.db import transaction
from django.db.models import F
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from .models import Cart, CartItem, WishlistItem, SavedConfiguration, ProductVariant, Order


def configuration_price(variant, configuration):
    product = variant.product
    if not product.active or not variant.active:
        raise ValidationError("This product variant is unavailable.")
    if not isinstance(configuration, dict):
        raise ValidationError("Configuration must be an object.")
    options = list(product.options.prefetch_related("values"))
    if not product.configurable and configuration:
        raise ValidationError("This product does not support customization.")
    if set(configuration) - {option.key for option in options}:
        raise ValidationError("Unsupported configuration option.")
    price = product.price + variant.price_delta
    normalized = {}
    if configuration:
        for option in options:
            key = configuration.get(option.key)
            value = next((v for v in option.values.all() if v.key == key and v.available), None)
            if value is None:
                raise ValidationError({option.key: "Choose an available value for every option."})
            normalized[option.key] = value.key
            price += value.price_delta
        if normalized.get("material") == "walnut" and normalized.get("finish") == "brushed":
            raise ValidationError("Brushed finish is only available for aluminum.")
    if price < 0:
        raise ValidationError("Invalid product pricing. Contact the studio.")
    return price.quantize(Decimal("0.01")), normalized


def configuration_hash(configuration):
    return hashlib.sha256(json.dumps(configuration, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def get_cart(request):
    if request.user.is_authenticated:
        return Cart.objects.get_or_create(user=request.user)[0]
    if not request.session.session_key:
        request.session.create()
    return Cart.objects.get_or_create(session_key=request.session.session_key)[0]


@transaction.atomic
def merge_cart(guest_key, user):
    target, _ = Cart.objects.get_or_create(user=user)
    target = Cart.objects.select_for_update().get(pk=target.pk)
    guest = Cart.objects.filter(session_key=guest_key, user__isnull=True).first()
    if not guest or guest.pk == target.pk:
        return
    for item in guest.items.select_related("variant__product"):
        existing = target.items.filter(variant=item.variant, configuration_hash=item.configuration_hash).first()
        desired = item.quantity + (existing.quantity if existing else 0)
        in_cart = sum(i.quantity for i in target.items.filter(variant=item.variant).exclude(pk=existing.pk if existing else None))
        quantity = min(desired, 10, max(0, item.variant.stock - in_cart))
        if quantity:
            if existing:
                existing.quantity = quantity
                existing.save(update_fields=["quantity"])
            else:
                item.cart = target
                item.quantity = quantity
                item.save(update_fields=["cart", "quantity"])
    for item in guest.wishlist_items.all():
        WishlistItem.objects.get_or_create(cart=target, product=item.product)
    SavedConfiguration.objects.filter(cart=guest).update(cart=target)
    Order.objects.filter(cart=guest, user__isnull=True).update(cart=target, user=user)
    guest.delete()


def cart_payload(cart):
    items = []
    subtotal = Decimal("0.00")
    for item in cart.items.select_related("variant__product").prefetch_related("variant__product__images", "variant__product__options__values").order_by("created_at"):
        product = item.variant.product
        try:
            price, _ = configuration_price(item.variant, item.configuration)
            valid = item.quantity <= item.variant.stock
        except ValidationError:
            price, valid = Decimal("0.00"), False
        image = product.images.first()
        items.append({"id": str(item.pk), "product_id": str(product.pk), "slug": product.slug, "name": product.name, "image": item.variant.image or (image.url if image else ""), "variant_id": str(item.variant_id), "variant_name": item.variant.name, "stock": item.variant.stock, "quantity": item.quantity, "configuration": item.configuration, "unit_price": str(price), "line_total": str(price * item.quantity), "available": valid})
        subtotal += price * item.quantity
    shipping = Decimal("0.00") if subtotal >= 3000 or not items else Decimal("150.00")
    return {"id": str(cart.pk), "items": items, "count": sum(i["quantity"] for i in items), "subtotal": str(subtotal), "shipping": str(shipping), "total": str(subtotal + shipping), "currency": "INR", "is_demo": True}


@transaction.atomic
def release_expired_orders():
    for order in Order.objects.select_for_update().filter(status="pending", inventory_released=False, reserved_until__lt=timezone.now()).order_by("id"):
        release_inventory(order)


def release_inventory(order):
    if order.inventory_released or order.status == "paid":
        return
    for item in order.items.order_by("variant_id"):
        if item.variant_id:
            ProductVariant.objects.filter(pk=item.variant_id).update(stock=F("stock") + item.quantity)
    order.status = "cancelled"
    order.inventory_released = True
    order.save(update_fields=["status", "inventory_released", "updated_at"])


@transaction.atomic
def confirm_payment(payment, payment_id):
    order = Order.objects.select_for_update().get(pk=payment.order_id)
    if order.status in ("paid", "processing", "shipped", "delivered"):
        return order
    if order.inventory_released or order.status != "pending":
        raise ValidationError("This reservation expired. Contact support for payment reconciliation.")
    payment.provider_payment_id = payment_id
    payment.status = "captured"
    payment.save(update_fields=["provider_payment_id", "status", "updated_at"])
    order.status = "paid"
    order.save(update_fields=["status", "updated_at"])
    # Only remove purchased configurations and quantities; items added later remain.
    if order.cart_id:
        for purchased in order.items.all():
            line = CartItem.objects.filter(cart_id=order.cart_id, variant_id=purchased.variant_id, configuration_hash=configuration_hash(purchased.snapshot["configuration"])).first()
            if line:
                if line.quantity <= purchased.quantity:
                    line.delete()
                else:
                    line.quantity -= purchased.quantity
                    line.save(update_fields=["quantity"])
    return order
