import hashlib
import hmac
import requests
from django.conf import settings
from rest_framework.exceptions import APIException, ValidationError


class PaymentUnavailable(APIException):
    status_code = 503
    default_detail = "Payments are disabled for this demonstration. Configure Razorpay test keys to enable sandbox checkout."
    default_code = "payment_unavailable"


class RazorpayProvider:
    def __init__(self):
        if not settings.PAYMENTS_ENABLED or not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
            raise PaymentUnavailable()
        if settings.RAZORPAY_KEY_ID.startswith("rzp_live_"):
            raise PaymentUnavailable("This application currently permits Razorpay test keys only.")
        self.auth = (settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)

    def request(self, method, path, **kwargs):
        try:
            result = requests.request(method, f"https://api.razorpay.com/v1/{path}", auth=self.auth, timeout=15, **kwargs)
            result.raise_for_status()
            return result.json()
        except (requests.RequestException, ValueError):
            raise PaymentUnavailable("The payment provider could not be reached. Please retry.")

    def create_order(self, order):
        return self.request("POST", "orders", json={"amount": int(order.total * 100), "currency": order.currency, "receipt": str(order.pk), "notes": {"objectory_order": str(order.pk)}})

    def verify(self, provider_order_id, payment_id, signature):
        expected = hmac.new(settings.RAZORPAY_KEY_SECRET.encode(), f"{provider_order_id}|{payment_id}".encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(expected, signature):
            raise ValidationError("Invalid payment signature.")
        return self.request("GET", f"payments/{payment_id}")
