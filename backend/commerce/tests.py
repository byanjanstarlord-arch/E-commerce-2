import hashlib
import hmac
import json
import uuid
from decimal import Decimal
from datetime import timedelta
from unittest.mock import patch
from urllib.parse import urlparse, parse_qs
from django.conf import settings
from django.core.cache import cache
from django.core import mail
from django.contrib.auth.models import User
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient
from .models import Product, ProductVariant, Cart, CartItem, Order, Payment, PaymentEvent, Address
from .services import configuration_price, configuration_hash, release_expired_orders
from .throttling import CatalogRateThrottle


@override_settings(REST_FRAMEWORK={**settings.REST_FRAMEWORK, "DEFAULT_THROTTLE_CLASSES": []})
class CommerceTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_catalog", verbosity=0)

    def setUp(self):
        self.client = APIClient()
        self.product = Product.objects.get(slug="modular-desk-organizer")
        self.variant = self.product.variants.first()
        self.config = {"material": "aluminum", "finish": "matte", "size": "standard", "arrangement": "balanced"}

    def add(self, client=None, config=None, quantity=1, variant=None):
        return (client or self.client).post("/api/v1/cart/items/", {"variant_id": str((variant or self.variant).pk), "quantity": quantity, "configuration": config or {}}, format="json")

    def test_catalog_filters_search_sort_and_malformed_parameters(self):
        response = self.client.get("/api/v1/products/?category=desk-essentials&sort=price")
        self.assertEqual(response.status_code, 200)
        prices = [Decimal(p["price"]) for p in response.data["results"]]
        self.assertEqual(prices, sorted(prices))
        self.assertEqual(self.client.get("/api/v1/products/?q=notebook").data["count"], 3)
        self.assertEqual(self.client.get("/api/v1/products/?min_price=NaN&max_price=garbage&page=nope").status_code, 200)

    def test_hidden_product_not_public(self):
        self.product.active = False
        self.product.save()
        self.assertEqual(self.client.get(f"/api/v1/products/{self.product.slug}/").status_code, 404)
        self.assertEqual(self.client.get("/api/v1/products/?q=modular").data["count"], 0)
        self.assertEqual(self.add().status_code, 400)

    def test_catalog_read_budget_is_separate_and_still_enforced(self):
        cache.clear()
        try:
            with patch.object(CatalogRateThrottle, "get_rate", return_value="2/min"):
                self.assertEqual(self.client.get("/api/v1/products/").status_code, 200)
                self.assertEqual(self.client.get("/api/v1/categories/").status_code, 200)
                self.assertEqual(self.client.get("/api/v1/products/").status_code, 429)
                self.assertEqual(self.client.get("/api/v1/csrf/").status_code, 200)
                self.assertEqual(self.add().status_code, 201)
        finally:
            cache.clear()

    def test_config_prices_decimal_and_hash_stability(self):
        config = {**self.config, "material": "walnut", "size": "extended"}
        price, normalized = configuration_price(self.variant, config)
        self.assertEqual(price, Decimal("4790.00"))
        self.assertEqual(configuration_hash(normalized), configuration_hash(dict(reversed(list(normalized.items())))))

    def test_reject_invalid_combination_and_unknown_option(self):
        for config in [{**self.config, "material": "walnut", "finish": "brushed"}, {**self.config, "engraving": "test"}, {"material": "aluminum"}]:
            self.assertEqual(self.add(config=config).status_code, 400)
        self.assertEqual(self.product.variants.count(), 3)

    def test_cart_prices_ignore_client_total_and_distinct_configurations(self):
        response = self.client.post("/api/v1/cart/items/", {"variant_id": str(self.variant.pk), "quantity": 2, "configuration": self.config, "unit_price": "1.00"}, format="json")
        self.assertEqual(response.data["subtotal"], "6980.00")
        self.assertEqual(response.data["shipping"], "0.00")
        self.add(config={**self.config, "size": "extended"})
        self.assertEqual(len(self.client.get("/api/v1/cart/").data["items"]), 2)

    def test_stock_enforced_across_configurations_and_quantity_limit(self):
        self.variant.stock = 3
        self.variant.save()
        self.assertEqual(self.add(config=self.config, quantity=2).status_code, 201)
        self.assertEqual(self.add(config={**self.config, "size": "extended"}, quantity=2).status_code, 400)
        self.assertEqual(self.add(quantity=11).status_code, 400)

    def test_cart_update_delete_and_owner_scope(self):
        response = self.add()
        item_id = response.data["items"][0]["id"]
        stranger = APIClient()
        self.assertEqual(stranger.patch(f"/api/v1/cart/items/{item_id}/", {"quantity": 2}, format="json").status_code, 404)
        updated = self.client.patch(f"/api/v1/cart/items/{item_id}/", {"quantity": 2}, format="json")
        self.assertEqual(updated.data["count"], 2)
        self.assertEqual(self.client.delete(f"/api/v1/cart/items/{item_id}/").data["count"], 0)

    def test_registration_login_merge_and_logout(self):
        self.add(quantity=2)
        response = self.client.post("/api/v1/auth/register/", {"name": "Aditi Rao", "email": "aditi@example.com", "password": "IntentionalObjects!82"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["cart"]["count"], 2)
        self.assertEqual(self.client.get("/api/v1/account/profile/").data["email"], "aditi@example.com")
        self.client.post("/api/v1/auth/logout/", {}, format="json")
        self.assertEqual(self.client.get("/api/v1/account/profile/").status_code, 403)
        self.add()
        response = self.client.post("/api/v1/auth/login/", {"email": "aditi@example.com", "password": "IntentionalObjects!82"}, format="json")
        self.assertEqual(response.data["cart"]["count"], 3)

    def test_weak_password_and_address_permissions(self):
        response = self.client.post("/api/v1/auth/register/", {"name": "Aditi", "email": "aditi@example.com", "password": "1234567890"}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.client.get("/api/v1/account/addresses/").status_code, 403)
        user = User.objects.create_user("owner@example.com", password="IntentionalObjects!82")
        other = User.objects.create_user("other@example.com", password="IntentionalObjects!82")
        address = Address.objects.create(user=user, **self.address())
        self.client.force_login(other)
        self.assertEqual(self.client.delete(f"/api/v1/account/addresses/{address.pk}/").status_code, 404)

    def test_wishlist_and_saved_design_owner_scope(self):
        self.client.post("/api/v1/wishlist/items/", {"product_id": str(self.product.pk)}, format="json")
        self.assertEqual(len(self.client.get("/api/v1/wishlist/").data), 1)
        self.assertEqual(len(APIClient().get("/api/v1/wishlist/").data), 0)
        self.assertEqual(self.client.post("/api/v1/configurations/", {"variant_id": str(self.variant.pk), "configuration": self.config}, format="json").status_code, 200)
        self.assertEqual(len(self.client.get("/api/v1/configurations/").data), 1)
        self.assertEqual(self.client.delete(f"/api/v1/wishlist/items/{self.product.pk}/").data, [])

    def test_guest_writes_and_login_require_csrf(self):
        client = APIClient(enforce_csrf_checks=True)
        self.assertEqual(self.add(client=client).status_code, 403)
        self.assertEqual(client.post("/api/v1/auth/login/", {"email": "a@example.com", "password": "test"}, format="json").status_code, 403)
        token = client.get("/api/v1/csrf/").data["csrfToken"]
        response = client.post("/api/v1/cart/items/", {"variant_id": str(self.variant.pk), "quantity": 1}, format="json", HTTP_X_CSRFTOKEN=token)
        self.assertEqual(response.status_code, 201)

    def test_newsletter_requires_consent_and_deduplicates(self):
        self.assertEqual(self.client.post("/api/v1/newsletter/subscribe/", {"email": "reader@example.com", "consent": False}, format="json").status_code, 400)
        for _ in range(2):
            self.assertEqual(self.client.post("/api/v1/newsletter/subscribe/", {"email": "reader@example.com", "consent": True}, format="json").status_code, 201)

    def test_disabled_payments_create_no_orders(self):
        self.add()
        self.assertEqual(self.client.post("/api/v1/checkout/create/", {}, format="json").status_code, 503)
        self.assertFalse(Order.objects.exists())

    def address(self):
        return {"name": "Aditi Rao", "phone": "9876543210", "line1": "12 Studio Road", "line2": "", "city": "Bengaluru", "state": "Karnataka", "pincode": "560001", "country": "IN"}

    def checkout(self, key=None):
        return self.client.post("/api/v1/checkout/create/", {"email": "aditi@example.com", "address": self.address(), "idempotency_key": key or str(uuid.uuid4()), "total": "1", "consent": True}, format="json")

    @override_settings(PAYMENTS_ENABLED=True, RAZORPAY_KEY_ID="rzp_test_objectory", RAZORPAY_KEY_SECRET="test-secret")
    @patch("commerce.payments.RazorpayProvider.create_order", return_value={"id": "order_test01"})
    def test_checkout_snapshot_server_totals_and_idempotency(self, provider):
        self.add(config=self.config, quantity=2)
        key = str(uuid.uuid4())
        response = self.checkout(key)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["amount"], 698000)
        self.assertEqual(self.checkout(key).status_code, 200)
        self.assertEqual(Order.objects.count(), 1)
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.stock, 18)
        self.assertEqual(Order.objects.first().items.first().snapshot["configuration"], self.config)
        self.product.name = "Edited afterward"
        self.product.save()
        self.assertEqual(Order.objects.first().items.first().snapshot["name"], "Modular Desk Organizer")
        self.assertEqual(APIClient().get(f"/api/v1/orders/{response.data['order_id']}/").status_code, 404)

    @override_settings(PAYMENTS_ENABLED=True, RAZORPAY_KEY_ID="rzp_test_objectory", RAZORPAY_KEY_SECRET="test-secret")
    @patch("commerce.payments.RazorpayProvider.create_order", side_effect=Exception("not used"))
    def test_invalid_address_rejected_before_provider(self, provider):
        self.add()
        data = {"email": "aditi@example.com", "address": {**self.address(), "pincode": "123"}, "idempotency_key": str(uuid.uuid4()), "consent": True}
        self.assertEqual(self.client.post("/api/v1/checkout/create/", data, format="json").status_code, 400)
        provider.assert_not_called()

    @override_settings(PAYMENTS_ENABLED=True, RAZORPAY_KEY_ID="rzp_test_objectory", RAZORPAY_KEY_SECRET="test-secret", RAZORPAY_WEBHOOK_SECRET="webhook-secret")
    @patch("commerce.payments.RazorpayProvider.create_order", return_value={"id": "order_test01"})
    def test_payment_signature_capture_and_webhook_replay(self, provider):
        self.add(config=self.config)
        response = self.checkout()
        order = Order.objects.get(pk=response.data["order_id"])
        invalid = self.client.post("/api/v1/payments/verify/", {"order_id": str(order.pk), "razorpay_payment_id": "pay_test01", "razorpay_signature": "a" * 64}, format="json")
        self.assertEqual(invalid.status_code, 400)
        entity = {"id": "pay_test01", "order_id": "order_test01", "amount": 349000, "currency": "INR", "status": "captured"}
        raw = json.dumps({"event": "payment.captured", "payload": {"payment": {"entity": entity}}})
        signature = hmac.new(b"webhook-secret", raw.encode(), hashlib.sha256).hexdigest()
        first = self.client.post("/api/v1/payments/webhook/", raw, content_type="application/json", HTTP_X_RAZORPAY_SIGNATURE=signature, HTTP_X_RAZORPAY_EVENT_ID="event_test01")
        self.assertEqual(first.status_code, 200)
        order.refresh_from_db()
        self.assertEqual(order.status, "paid")
        self.assertEqual(self.client.get("/api/v1/cart/").data["count"], 0)
        second = self.client.post("/api/v1/payments/webhook/", raw, content_type="application/json", HTTP_X_RAZORPAY_SIGNATURE=signature, HTTP_X_RAZORPAY_EVENT_ID="event_test01")
        self.assertTrue(second.data["duplicate"])
        self.assertEqual(PaymentEvent.objects.count(), 1)
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.stock, 19)

    @override_settings(PAYMENTS_ENABLED=True, RAZORPAY_KEY_ID="rzp_test_objectory", RAZORPAY_KEY_SECRET="test-secret")
    @patch("commerce.payments.RazorpayProvider.create_order", return_value={"id": "order_test01"})
    def test_failed_attempt_does_not_mark_paid_and_release_is_idempotent(self, provider):
        self.add()
        response = self.checkout()
        order = Order.objects.get(pk=response.data["order_id"])
        entity = {"id": "pay_test01", "order_id": "order_test01", "amount": 349000, "currency": "INR", "status": "failed"}
        signature = hmac.new(b"test-secret", b"order_test01|pay_test01", hashlib.sha256).hexdigest()
        with patch("commerce.payments.RazorpayProvider.request", return_value=entity):
            rejected = self.client.post("/api/v1/payments/verify/", {"order_id": str(order.pk), "razorpay_payment_id": "pay_test01", "razorpay_signature": signature}, format="json")
        self.assertEqual(rejected.status_code, 400)
        order.refresh_from_db()
        self.assertEqual(order.status, "pending")
        order.reserved_until = timezone.now() - timedelta(minutes=1)
        order.save()
        release_expired_orders()
        release_expired_orders()
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.stock, 20)

    @override_settings(PAYMENTS_ENABLED=True, RAZORPAY_KEY_ID="rzp_test_objectory", RAZORPAY_KEY_SECRET="test-secret")
    @patch("commerce.payments.RazorpayProvider.create_order", return_value={"id": "order_test01"})
    def test_stock_changed_before_checkout_is_rejected(self, provider):
        self.add(quantity=3)
        self.variant.stock = 1
        self.variant.save()
        self.assertEqual(self.checkout().status_code, 400)
        self.assertFalse(Order.objects.exists())
        provider.assert_not_called()

    @override_settings(PAYMENTS_ENABLED=True, RAZORPAY_KEY_ID="rzp_test_objectory", RAZORPAY_KEY_SECRET="test-secret")
    @patch("commerce.payments.RazorpayProvider.create_order")
    def test_provider_failure_rolls_back_order_and_stock(self, provider):
        from .payments import PaymentUnavailable
        provider.side_effect = PaymentUnavailable()
        self.add()
        self.assertEqual(self.checkout().status_code, 503)
        self.assertFalse(Order.objects.exists())
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.stock, 20)

    def test_staff_required_for_admin_and_status_choices(self):
        from .admin import OrderAdmin
        from django.contrib import admin
        from django.test import RequestFactory
        user = User.objects.create_user("customer@example.com", password="IntentionalObjects!82")
        self.client.force_login(user)
        self.assertEqual(self.client.get("/admin/commerce/product/").status_code, 302)
        order = Order.objects.create(email=user.username, address=self.address(), subtotal=0, shipping=0, total=0, idempotency_key=str(uuid.uuid4()), status="pending")
        request = RequestFactory().get("/admin/")
        request.user = User.objects.create_superuser("staff", "staff@example.com", "IntentionalObjects!82")
        form = OrderAdmin(Order, admin.site).get_form(request, order)
        self.assertEqual(list(form.base_fields["status"].choices), [("pending", "Awaiting payment")])

    @override_settings(PAYMENTS_ENABLED=True, RAZORPAY_KEY_ID="rzp_test_objectory", RAZORPAY_KEY_SECRET="test-secret")
    @patch("commerce.payments.RazorpayProvider.create_order", return_value={"id": "order_test01"})
    def test_captured_client_verification_is_idempotent(self, provider):
        self.add()
        checkout = self.checkout()
        signature = hmac.new(b"test-secret", b"order_test01|pay_test01", hashlib.sha256).hexdigest()
        body = {"order_id": checkout.data["order_id"], "razorpay_payment_id": "pay_test01", "razorpay_signature": signature}
        entity = {"id": "pay_test01", "order_id": "order_test01", "amount": 349000, "currency": "INR", "status": "captured"}
        with patch("commerce.payments.RazorpayProvider.request", return_value=entity):
            self.assertEqual(self.client.post("/api/v1/payments/verify/", body, format="json").status_code, 200)
            self.assertEqual(self.client.post("/api/v1/payments/verify/", body, format="json").status_code, 200)
        self.assertEqual(Order.objects.first().status, "paid")
        self.assertEqual(Payment.objects.first().provider_payment_id, "pay_test01")
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.stock, 19)

    @override_settings(PAYMENTS_ENABLED=True, RAZORPAY_KEY_ID="rzp_test_objectory", RAZORPAY_KEY_SECRET="test-secret")
    @patch("commerce.payments.RazorpayProvider.create_order", return_value={"id": "order_test01"})
    def test_signed_payment_with_wrong_amount_is_rejected(self, provider):
        self.add()
        checkout = self.checkout()
        signature = hmac.new(b"test-secret", b"order_test01|pay_test01", hashlib.sha256).hexdigest()
        body = {"order_id": checkout.data["order_id"], "razorpay_payment_id": "pay_test01", "razorpay_signature": signature}
        with patch("commerce.payments.RazorpayProvider.request", return_value={"id": "pay_test01", "order_id": "order_test01", "amount": 1, "currency": "INR", "status": "captured"}):
            self.assertEqual(self.client.post("/api/v1/payments/verify/", body, format="json").status_code, 400)
        self.assertEqual(Order.objects.first().status, "pending")

    @override_settings(PAYMENTS_ENABLED=True, RAZORPAY_KEY_ID="rzp_test_objectory", RAZORPAY_KEY_SECRET="test-secret")
    def test_checkout_requires_explicit_terms_consent(self):
        self.add()
        data = {"email": "aditi@example.com", "address": self.address(), "idempotency_key": str(uuid.uuid4()), "consent": False}
        self.assertEqual(self.client.post("/api/v1/checkout/create/", data, format="json").status_code, 400)
        self.assertFalse(Order.objects.exists())

    @override_settings(EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
    def test_password_recovery_is_non_enumerating_and_single_use(self):
        user = User.objects.create_user("recovery@example.com", email="recovery@example.com", password="IntentionalObjects!82")
        existing = self.client.post("/api/v1/auth/password-reset/", {"email": user.email}, format="json")
        missing = self.client.post("/api/v1/auth/password-reset/", {"email": "unknown@example.com"}, format="json")
        self.assertEqual(existing.status_code, 200)
        self.assertEqual(existing.data, missing.data)
        self.assertEqual(len(mail.outbox), 1)
        link = mail.outbox[0].body.split("Reset your password: ", 1)[1].strip()
        query = parse_qs(urlparse(link).query)
        payload = {"uid": query["uid"][0], "token": query["token"][0], "password": "ConsideredObjects!93"}
        self.assertEqual(self.client.post("/api/v1/auth/password-reset/confirm/", payload, format="json").status_code, 200)
        self.assertEqual(self.client.post("/api/v1/auth/password-reset/confirm/", payload, format="json").status_code, 400)
        user.refresh_from_db()
        self.assertTrue(user.check_password(payload["password"]))
