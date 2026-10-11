import uuid
from django.conf import settings
from django.core.validators import MinValueValidator, FileExtensionValidator
from django.db import models
from django.db.models import Q
from django.core.exceptions import ValidationError


class Timestamped(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    description = models.CharField(max_length=300, blank=True)

    def __str__(self):
        return self.name


class Collection(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name


class Product(Timestamped):
    name = models.CharField(max_length=160)
    slug = models.SlugField(unique=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    collections = models.ManyToManyField(Collection, related_name="products", blank=True)
    short_description = models.CharField(max_length=300)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    currency = models.CharField(max_length=3, default="INR")
    specifications = models.JSONField(default=dict)
    features = models.JSONField(default=list)
    configurable = models.BooleanField(default=False)
    featured = models.BooleanField(default=False)
    active = models.BooleanField(default=True, db_index=True)
    is_demo = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "name"]
        constraints = [models.CheckConstraint(condition=Q(price__gte=0), name="positive_product_price")]

    def __str__(self):
        return self.name


def validate_image_size(value):
    if value.size > 5 * 1024 * 1024:
        raise ValidationError("Images must be smaller than 5 MB.")


class ProductImage(models.Model):
    product = models.ForeignKey(Product, related_name="images", on_delete=models.CASCADE)
    file = models.ImageField(upload_to="products/", blank=True, validators=[validate_image_size, FileExtensionValidator(["jpg", "jpeg", "png", "webp", "avif"])])
    url = models.CharField(max_length=500, blank=True, help_text="Local /images/ path or approved HTTPS media URL")
    alt = models.CharField(max_length=250)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def clean(self):
        if self.url and not (self.url.startswith("/images/") or self.url.startswith("https://")):
            raise ValidationError({"url": "Use a local /images/ path or HTTPS media URL."})
        if not self.file and not self.url:
            raise ValidationError("Provide an image file or URL.")


class ProductVariant(Timestamped):
    product = models.ForeignKey(Product, related_name="variants", on_delete=models.CASCADE)
    sku = models.CharField(max_length=80, unique=True)
    name = models.CharField(max_length=100)
    color = models.CharField(max_length=20)
    image = models.CharField(max_length=500, blank=True)
    price_delta = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    stock = models.PositiveIntegerField(default=0)
    active = models.BooleanField(default=True)

    class Meta:
        ordering = ["created_at"]
        constraints = [models.CheckConstraint(condition=Q(stock__gte=0), name="nonnegative_stock")]

    def __str__(self):
        return f"{self.product.name} / {self.name}"


class CustomizationOption(models.Model):
    product = models.ForeignKey(Product, related_name="options", on_delete=models.CASCADE)
    key = models.SlugField()
    label = models.CharField(max_length=80)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]
        constraints = [models.UniqueConstraint(fields=["product", "key"], name="unique_product_option")]


class CustomizationValue(models.Model):
    option = models.ForeignKey(CustomizationOption, related_name="values", on_delete=models.CASCADE)
    key = models.SlugField()
    label = models.CharField(max_length=80)
    price_delta = models.DecimalField(max_digits=10, decimal_places=2, default=0, validators=[MinValueValidator(0)])
    preview = models.CharField(max_length=100, blank=True)
    available = models.BooleanField(default=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["option", "key"], name="unique_option_value")]


class Cart(Timestamped):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, null=True, blank=True, related_name="cart", on_delete=models.CASCADE)
    session_key = models.CharField(max_length=64, unique=True, null=True, blank=True)


class CartItem(Timestamped):
    cart = models.ForeignKey(Cart, related_name="items", on_delete=models.CASCADE)
    variant = models.ForeignKey(ProductVariant, on_delete=models.PROTECT)
    quantity = models.PositiveSmallIntegerField(default=1)
    configuration = models.JSONField(default=dict)
    configuration_hash = models.CharField(max_length=64)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["cart", "variant", "configuration_hash"], name="unique_cart_configuration"), models.CheckConstraint(condition=Q(quantity__gte=1, quantity__lte=10), name="cart_quantity_limit")]


class SavedConfiguration(Timestamped):
    cart = models.ForeignKey(Cart, related_name="configurations", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    variant = models.ForeignKey(ProductVariant, on_delete=models.CASCADE)
    configuration = models.JSONField(default=dict)
    name = models.CharField(max_length=80, default="My desk organizer")


class WishlistItem(Timestamped):
    cart = models.ForeignKey(Cart, related_name="wishlist_items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["cart", "product"], name="unique_wishlist_product")]


class Address(Timestamped):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="addresses", on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    line1 = models.CharField(max_length=200)
    line2 = models.CharField(max_length=200, blank=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=6)
    country = models.CharField(max_length=2, default="IN")


class Order(Timestamped):
    STATUS = [("pending", "Awaiting payment"), ("paid", "Paid"), ("processing", "Processing"), ("shipped", "Shipped"), ("delivered", "Delivered"), ("failed", "Payment failed"), ("cancelled", "Cancelled")]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, related_name="orders", on_delete=models.SET_NULL)
    cart = models.ForeignKey(Cart, null=True, on_delete=models.SET_NULL)
    email = models.EmailField()
    address = models.JSONField()
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    shipping = models.DecimalField(max_digits=10, decimal_places=2)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="INR")
    status = models.CharField(max_length=20, choices=STATUS, default="pending", db_index=True)
    idempotency_key = models.CharField(max_length=80, unique=True)
    reserved_until = models.DateTimeField(null=True)
    inventory_released = models.BooleanField(default=False)
    is_demo = models.BooleanField(default=True)

    class Meta:
        ordering = ["-created_at"]


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    variant = models.ForeignKey(ProductVariant, null=True, on_delete=models.SET_NULL)
    snapshot = models.JSONField()
    quantity = models.PositiveSmallIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)


class Payment(Timestamped):
    order = models.OneToOneField(Order, related_name="payment", on_delete=models.PROTECT)
    provider = models.CharField(max_length=20, default="razorpay")
    provider_order_id = models.CharField(max_length=100, unique=True)
    provider_payment_id = models.CharField(max_length=100, unique=True, null=True, blank=True)
    status = models.CharField(max_length=20, default="created")


class PaymentEvent(models.Model):
    provider_event_id = models.CharField(max_length=100, unique=True)
    kind = models.CharField(max_length=60)
    created_at = models.DateTimeField(auto_now_add=True)


class NewsletterSubscription(Timestamped):
    email = models.EmailField(unique=True)
    consent = models.BooleanField(default=False)
    consent_version = models.CharField(max_length=30, default="newsletter-v1")


class ContactMessage(Timestamped):
    name = models.CharField(max_length=100)
    email = models.EmailField()
    message = models.TextField(max_length=3000)
