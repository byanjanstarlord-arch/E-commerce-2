import hashlib
import hmac
import json
from decimal import Decimal, InvalidOperation
from datetime import timedelta
from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.mail import send_mail
from django.core.validators import validate_email
from django.db import transaction, IntegrityError
from django.db.models import Q, Sum, F, Case, When, Value, IntegerField
from django.middleware.csrf import get_token
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes
from rest_framework import serializers, status
from rest_framework.decorators import api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework.exceptions import ValidationError
from .models import Product, ProductVariant, Category, Collection, Cart, CartItem, WishlistItem, SavedConfiguration, Address, Order, OrderItem, Payment, PaymentEvent, NewsletterSubscription, ContactMessage
from .serializers import ProductSerializer, CategorySerializer, CollectionSerializer, OptionSerializer, CartInputSerializer, AddressInputSerializer, AddressSerializer, ProfileSerializer, OrderSerializer
from .services import configuration_price, configuration_hash, get_cart, cart_payload, merge_cart, release_expired_orders, confirm_payment
from .payments import RazorpayProvider, PaymentUnavailable
from .throttling import CatalogRateThrottle


def product_query():
    return Product.objects.filter(active=True).select_related("category").prefetch_related("collections", "images", "variants", "options__values")


@api_view(["GET"])
@throttle_classes([CatalogRateThrottle])
def health(request):
    return Response({"status": "ok", "catalog_count": Product.objects.filter(active=True).count(), "database": "postgresql" if "postgresql" in settings.DATABASES["default"]["ENGINE"] else "sqlite-development", "payments_enabled": settings.PAYMENTS_ENABLED, "is_demo": True})


@api_view(["GET"])
def csrf(request):
    if not request.session.session_key:
        request.session.create()
    return Response({"csrfToken": get_token(request), "profile": ProfileSerializer(request.user).data if request.user.is_authenticated else None})


@api_view(["GET"])
@throttle_classes([CatalogRateThrottle])
def products(request):
    qs = product_query()
    params = request.query_params
    if category := params.get("category"):
        qs = qs.filter(category__slug=category[:100])
    if collection := params.get("collection"):
        qs = qs.filter(collections__slug=collection[:100])
    if params.get("featured") == "true":
        qs = qs.filter(featured=True)
    term = params.get("q", "").strip()[:100]
    if term:
        qs = qs.filter(Q(name__icontains=term) | Q(description__icontains=term) | Q(category__name__icontains=term) | Q(collections__name__icontains=term))
        qs = qs.annotate(search_rank=Case(When(name__iexact=term, then=Value(0)), When(name__icontains=term, then=Value(1)), default=Value(2), output_field=IntegerField()))
    for key, lookup in [("min_price", "price__gte"), ("max_price", "price__lte")]:
        raw = params.get(key)
        if raw:
            try:
                value = Decimal(raw)
                if value.is_finite() and 0 <= value <= 10000000:
                    qs = qs.filter(**{lookup: value})
            except InvalidOperation:
                pass
    ordering = {"price": "price", "-price": "-price", "newest": "-created_at", "name": "name"}.get(params.get("sort"), "search_rank" if term else "sort_order")
    qs = qs.distinct().order_by(ordering, "id")
    try:
        page = max(1, min(int(params.get("page", 1)), 10000))
    except (ValueError, TypeError):
        page = 1
    count = qs.count()
    page_size = 12
    return Response({"count": count, "page": page, "pages": max(1, (count + page_size - 1) // page_size), "results": ProductSerializer(qs[(page - 1) * page_size:page * page_size], many=True).data})


@api_view(["GET"])
@throttle_classes([CatalogRateThrottle])
def product_detail(request, slug):
    return Response(ProductSerializer(get_object_or_404(product_query(), slug=slug)).data)


@api_view(["GET"])
@throttle_classes([CatalogRateThrottle])
def categories(request):
    return Response(CategorySerializer(Category.objects.all(), many=True).data)


@api_view(["GET"])
@throttle_classes([CatalogRateThrottle])
def collections(request, slug=None):
    if slug:
        collection = get_object_or_404(Collection, slug=slug)
        return Response({**CollectionSerializer(collection).data, "products": ProductSerializer(product_query().filter(collections=collection), many=True).data})
    return Response(CollectionSerializer(Collection.objects.all(), many=True).data)


@api_view(["GET"])
@throttle_classes([CatalogRateThrottle])
def configurator(request, slug):
    product = get_object_or_404(product_query(), slug=slug, configurable=True)
    defaults = {option.key: next((value.key for value in option.values.all() if value.available), "") for option in product.options.all()}
    return Response({"product": ProductSerializer(product).data, "preview_kind": "procedural-3d-concept", "rules": [{"material": "walnut", "unavailable_finish": "brushed"}], "defaults": defaults})


@api_view(["POST"])
def validate_configuration(request):
    data = CartInputSerializer(data=request.data)
    data.is_valid(raise_exception=True)
    variant = get_object_or_404(ProductVariant.objects.select_related("product"), pk=data.validated_data["variant_id"])
    price, configuration = configuration_price(variant, data.validated_data["configuration"])
    if data.validated_data["quantity"] > variant.stock:
        raise ValidationError("The requested quantity exceeds available demonstration stock.")
    return Response({"unit_price": str(price), "configuration": configuration, "hash": configuration_hash(configuration), "currency": "INR"})


@api_view(["GET"])
def cart(request):
    return Response(cart_payload(get_cart(request)))


@api_view(["POST", "PATCH", "DELETE"])
def cart_item(request, item_id=None):
    cart = get_cart(request)
    with transaction.atomic():
        Cart.objects.select_for_update().get(pk=cart.pk)
        if request.method == "DELETE":
            get_object_or_404(CartItem, pk=item_id, cart=cart).delete()
        else:
            existing = get_object_or_404(CartItem, pk=item_id, cart=cart) if item_id else None
            payload = request.data.copy()
            if existing:
                payload.setdefault("variant_id", str(existing.variant_id))
                payload.setdefault("configuration", existing.configuration)
                payload.setdefault("quantity", existing.quantity)
            data = CartInputSerializer(data=payload)
            data.is_valid(raise_exception=True)
            variant = get_object_or_404(ProductVariant.objects.select_for_update().select_related("product"), pk=data.validated_data["variant_id"])
            _, config = configuration_price(variant, data.validated_data["configuration"])
            key = configuration_hash(config)
            match = cart.items.filter(variant=variant, configuration_hash=key).exclude(pk=existing.pk if existing else None).first()
            quantity = data.validated_data["quantity"]
            if not existing and match:
                quantity += match.quantity
            other_quantity = cart.items.filter(variant=variant).exclude(pk=existing.pk if existing else None).exclude(pk=match.pk if match else None).aggregate(total=Sum("quantity"))["total"] or 0
            if quantity > 10 or quantity + other_quantity > variant.stock:
                raise ValidationError("Quantity exceeds the 10-item limit or available demonstration stock.")
            if existing:
                if match:
                    raise ValidationError("This configuration is already in your cart. Update that line instead.")
                existing.variant, existing.quantity, existing.configuration, existing.configuration_hash = variant, quantity, config, key
                existing.save()
            elif match:
                match.quantity = quantity
                match.save(update_fields=["quantity"])
            else:
                CartItem.objects.create(cart=cart, variant=variant, quantity=quantity, configuration=config, configuration_hash=key)
    return Response(cart_payload(cart), status=201 if request.method == "POST" else 200)


@api_view(["GET", "POST", "DELETE"])
def wishlist(request, product_id=None):
    owner = get_cart(request)
    if request.method == "POST":
        field = serializers.UUIDField()
        pk = field.run_validation(request.data.get("product_id"))
        product = get_object_or_404(Product, pk=pk, active=True)
        WishlistItem.objects.get_or_create(cart=owner, product=product)
    elif request.method == "DELETE":
        WishlistItem.objects.filter(cart=owner, product_id=product_id).delete()
    return Response(ProductSerializer(product_query().filter(wishlistitem__cart=owner), many=True).data)


@api_view(["GET", "POST", "DELETE"])
def saved_configurations(request, config_id=None):
    owner = get_cart(request)
    if request.method == "POST":
        data = CartInputSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        variant = get_object_or_404(ProductVariant.objects.select_related("product"), pk=data.validated_data["variant_id"])
        _, config = configuration_price(variant, data.validated_data["configuration"])
        if not config:
            raise ValidationError("Select a complete configuration before saving.")
        if owner.configurations.count() >= 30:
            raise ValidationError("You can save up to 30 configurations.")
        SavedConfiguration.objects.create(cart=owner, product=variant.product, variant=variant, configuration=config)
    elif request.method == "DELETE":
        get_object_or_404(SavedConfiguration, pk=config_id, cart=owner).delete()
    return Response([{ "id": str(c.pk), "name": c.name, "slug": c.product.slug, "variant_id": str(c.variant_id), "configuration": c.configuration } for c in owner.configurations.select_related("product")])


class AuthView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request, action):
        if action == "logout":
            logout(request)
            return Response({"message": "Signed out."})
        email = serializers.EmailField().run_validation(request.data.get("email", "")).lower()
        password = request.data.get("password", "")
        if action == "password-reset":
            user = User.objects.filter(username=email, is_active=True).first()
            if user:
                uid = urlsafe_base64_encode(force_bytes(user.pk))
                token = default_token_generator.make_token(user)
                send_mail("Reset your OBJECTORY password", f"Reset your password: {settings.SITE_URL}/account/reset?uid={uid}&token={token}", settings.DEFAULT_FROM_EMAIL, [email])
            message = "If an account exists, a password reset link has been sent."
            if settings.EMAIL_BACKEND == "django.core.mail.backends.console.EmailBackend":
                message = "If an account exists, a recovery link was generated. Email delivery is not connected in this demo."
            return Response({"message": message})
        if not isinstance(password, str) or len(password) > 128:
            raise ValidationError({"password": "Password must be at most 128 characters."})
        guest_key = request.session.session_key
        if action == "register":
            name = serializers.CharField(max_length=100).run_validation(request.data.get("name", ""))
            user = User(username=email, email=email, first_name=name)
            try:
                validate_password(password, user)
            except DjangoValidationError as exc:
                raise ValidationError({"password": exc.messages})
            try:
                with transaction.atomic():
                    user.set_password(password)
                    user.save()
            except IntegrityError:
                raise ValidationError("An account with this email already exists.")
        elif action == "login":
            user = authenticate(request, username=email, password=password)
            if user is None:
                raise ValidationError("The email or password is incorrect.")
        else:
            raise ValidationError("Unknown authentication action.")
        login(request, user)
        merge_cart(guest_key, user)
        return Response({"profile": ProfileSerializer(user).data, "cart": cart_payload(get_cart(request)), "message": "Your guest bag and saved objects have been merged. Stock limits are applied."})


class ResetConfirmView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        try:
            user = User.objects.get(pk=urlsafe_base64_decode(request.data.get("uid", "")).decode())
        except (ValueError, TypeError, UnicodeDecodeError, User.DoesNotExist):
            raise ValidationError("Invalid password reset link.")
        if not default_token_generator.check_token(user, request.data.get("token", "")):
            raise ValidationError("The password reset link is invalid or expired.")
        password = serializers.CharField(max_length=128).run_validation(request.data.get("password"))
        try:
            validate_password(password, user)
        except DjangoValidationError as exc:
            raise ValidationError({"password": exc.messages})
        user.set_password(password)
        user.save(update_fields=["password"])
        return Response({"message": "Password updated. You can now sign in."})


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def profile(request):
    serializer = ProfileSerializer(request.user, data=request.data, partial=True) if request.method == "PATCH" else ProfileSerializer(request.user)
    if request.method == "PATCH":
        serializer.is_valid(raise_exception=True)
        serializer.save()
    return Response(serializer.data)


@api_view(["GET", "POST", "DELETE"])
@permission_classes([IsAuthenticated])
def addresses(request, address_id=None):
    if request.method == "POST":
        serializer = AddressInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if request.user.addresses.count() >= 20:
            raise ValidationError("You can save up to 20 addresses.")
        Address.objects.create(user=request.user, **serializer.validated_data)
    if request.method == "DELETE":
        get_object_or_404(Address, pk=address_id, user=request.user).delete()
    return Response(AddressSerializer(request.user.addresses.all(), many=True).data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def account_orders(request, order_id=None):
    qs = request.user.orders.prefetch_related("items")
    return Response(OrderSerializer(get_object_or_404(qs, pk=order_id)).data if order_id else OrderSerializer(qs, many=True).data)


@api_view(["POST"])
def checkout_preview(request):
    payload = cart_payload(get_cart(request))
    if not payload["items"] or not all(i["available"] for i in payload["items"]):
        raise ValidationError("Your bag is empty or contains an unavailable item.")
    return Response({**payload, "payments_enabled": settings.PAYMENTS_ENABLED and bool(settings.RAZORPAY_KEY_ID) and not settings.RAZORPAY_KEY_ID.startswith("rzp_live_"), "tax_note": "Demonstration prices include applicable taxes. Shipping is a demonstration estimate."})


@api_view(["POST"])
def checkout_create(request):
    provider = RazorpayProvider()
    if request.data.get("consent") is not True:
        raise ValidationError("Agree to the demonstration terms before continuing.")
    email = serializers.EmailField().run_validation(request.data.get("email"))
    serializer = AddressInputSerializer(data=request.data.get("address", {}))
    serializer.is_valid(raise_exception=True)
    key = str(serializers.UUIDField().run_validation(request.data.get("idempotency_key")))
    cart = get_cart(request)
    release_expired_orders()
    with transaction.atomic():
        Cart.objects.select_for_update().get(pk=cart.pk)
        existing = Order.objects.filter(idempotency_key=key).first()
        if existing:
            if existing.cart_id != cart.pk:
                raise ValidationError("Invalid checkout request key.")
            if existing.email != email or existing.address != serializer.validated_data:
                raise ValidationError("This request key was already used for a different checkout.")
            if existing.status != "pending" or existing.inventory_released:
                raise ValidationError("This checkout is already completed or expired.")
            return Response(payment_payload(existing))
        # Stable ordering locks each variant once, preventing conflicting stock writes.
        lines = list(cart.items.select_related("variant__product").order_by("variant_id", "id"))
        locked = {v.pk: v for v in ProductVariant.objects.select_for_update().select_related("product").filter(pk__in=[i.variant_id for i in lines]).order_by("id")}
        payload = cart_payload(cart)
        if not lines or not all(i["available"] for i in payload["items"]):
            raise ValidationError("Your bag is empty or contains unavailable objects.")
        requested = {}
        for item in lines:
            requested[item.variant_id] = requested.get(item.variant_id, 0) + item.quantity
        for pk, quantity in requested.items():
            if quantity > locked[pk].stock:
                raise ValidationError("Demonstration stock changed. Please update your bag.")
        order = Order.objects.create(user=request.user if request.user.is_authenticated else None, cart=cart, email=email, address=serializer.validated_data, subtotal=Decimal(payload["subtotal"]), shipping=Decimal(payload["shipping"]), total=Decimal(payload["total"]), idempotency_key=key, reserved_until=timezone.now() + timedelta(minutes=20))
        for item in lines:
            variant = locked[item.variant_id]
            price, config = configuration_price(variant, item.configuration)
            OrderItem.objects.create(order=order, variant=variant, quantity=item.quantity, unit_price=price, snapshot={"name": variant.product.name, "slug": variant.product.slug, "sku": variant.sku, "variant": variant.name, "configuration": config, "currency": "INR", "is_demo": True})
        for pk, quantity in requested.items():
            if not ProductVariant.objects.filter(pk=pk, stock__gte=quantity).update(stock=F("stock") - quantity):
                raise ValidationError("Stock changed. Please retry checkout.")
        remote = provider.create_order(order)
        Payment.objects.create(order=order, provider_order_id=remote["id"])
    return Response(payment_payload(order), status=201)


def payment_payload(order):
    return {"order_id": str(order.pk), "razorpay_order_id": order.payment.provider_order_id, "key_id": settings.RAZORPAY_KEY_ID, "amount": int(order.total * 100), "currency": "INR", "is_demo": True}


def validate_captured(payment, entity):
    if entity.get("order_id") != payment.provider_order_id or entity.get("amount") != int(payment.order.total * 100) or entity.get("currency") != payment.order.currency:
        raise ValidationError("Payment amount, currency or order does not match.")
    if entity.get("status") != "captured":
        raise ValidationError("Payment is not captured yet. Your order remains awaiting payment.")


@api_view(["POST"])
def payment_verify(request):
    provider = RazorpayProvider()
    order_id = serializers.UUIDField().run_validation(request.data.get("order_id"))
    cart = get_cart(request)
    payment = get_object_or_404(Payment.objects.select_related("order"), order_id=order_id, order__cart=cart)
    payment_id = serializers.RegexField(r"^pay_[A-Za-z0-9]+$").run_validation(request.data.get("razorpay_payment_id"))
    signature = serializers.RegexField(r"^[a-fA-F0-9]{64}$").run_validation(request.data.get("razorpay_signature"))
    entity = provider.verify(payment.provider_order_id, payment_id, signature)
    validate_captured(payment, entity)
    order = confirm_payment(payment, payment_id)
    return Response(OrderSerializer(order).data)


@api_view(["GET"])
def guest_order(request, order_id):
    return Response(OrderSerializer(get_object_or_404(Order.objects.prefetch_related("items"), pk=order_id, cart=get_cart(request))).data)


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def payment_webhook(request):
    if not settings.PAYMENTS_ENABLED or not settings.RAZORPAY_WEBHOOK_SECRET:
        raise PaymentUnavailable()
    signature = request.headers.get("X-Razorpay-Signature", "")
    expected = hmac.new(settings.RAZORPAY_WEBHOOK_SECRET.encode(), request.body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature, expected):
        raise ValidationError("Invalid webhook signature.")
    event_id = request.headers.get("X-Razorpay-Event-Id", "")
    if not event_id or len(event_id) > 100:
        raise ValidationError("A valid webhook event ID is required.")
    try:
        event = json.loads(request.body)
        kind = event["event"]
        entity = event.get("payload", {}).get("payment", {}).get("entity", {})
    except (ValueError, KeyError, TypeError):
        raise ValidationError("Malformed webhook.")
    with transaction.atomic():
        _, created = PaymentEvent.objects.get_or_create(provider_event_id=event_id, defaults={"kind": kind})
        if not created:
            return Response({"received": True, "duplicate": True})
        if kind == "payment.captured":
            payment = get_object_or_404(Payment.objects.select_for_update().select_related("order"), provider_order_id=entity.get("order_id"))
            validate_captured(payment, entity)
            confirm_payment(payment, entity["id"])
        # A failed attempt may be retried: it never marks an order paid or releases stock early.
    return Response({"received": True})


class ContentView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "content"

    def post(self, request, kind):
        email = serializers.EmailField().run_validation(request.data.get("email"))
        if kind == "newsletter":
            if request.data.get("consent") is not True:
                raise ValidationError({"consent": "Please explicitly agree to receive studio news."})
            NewsletterSubscription.objects.get_or_create(email=email.lower(), defaults={"consent": True})
            return Response({"message": "You're on the list. Your consent has been saved."}, status=201)
        name = serializers.CharField(max_length=100).run_validation(request.data.get("name"))
        message = serializers.CharField(max_length=3000, min_length=10).run_validation(request.data.get("message"))
        ContactMessage.objects.create(email=email, name=name, message=message)
        return Response({"message": "Your message has been saved for the studio team."}, status=201)
