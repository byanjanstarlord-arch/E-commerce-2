from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Product, ProductImage, ProductVariant, Category, Collection, CustomizationOption, CustomizationValue, Address, Order, OrderItem
from .constants import INDIAN_STATES


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["name", "slug", "description"]


class CollectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Collection
        fields = ["name", "slug", "description"]


class ImageSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    def get_url(self, obj):
        return obj.file.url if obj.file else obj.url

    class Meta:
        model = ProductImage
        fields = ["url", "alt"]


class VariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ["id", "sku", "name", "color", "image", "price_delta", "stock", "active"]


class ValueSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomizationValue
        fields = ["key", "label", "price_delta", "preview", "available"]


class OptionSerializer(serializers.ModelSerializer):
    values = ValueSerializer(many=True)

    class Meta:
        model = CustomizationOption
        fields = ["key", "label", "values"]


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer()
    collections = CollectionSerializer(many=True)
    images = ImageSerializer(many=True)
    variants = VariantSerializer(many=True)
    options = OptionSerializer(many=True)

    class Meta:
        model = Product
        fields = ["id", "name", "slug", "category", "collections", "short_description", "description", "price", "currency", "specifications", "features", "configurable", "featured", "is_demo", "images", "variants", "options", "created_at"]


class CartInputSerializer(serializers.Serializer):
    variant_id = serializers.UUIDField()
    quantity = serializers.IntegerField(min_value=1, max_value=10, default=1)
    configuration = serializers.DictField(child=serializers.CharField(max_length=80), default=dict)


class AddressInputSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=100)
    phone = serializers.RegexField(r"^[6-9]\d{9}$", error_messages={"invalid": "Enter a valid 10-digit Indian mobile number."})
    line1 = serializers.CharField(max_length=200)
    line2 = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    city = serializers.CharField(max_length=100)
    state = serializers.ChoiceField(choices=INDIAN_STATES)
    pincode = serializers.RegexField(r"^[1-9]\d{5}$", error_messages={"invalid": "Enter a valid 6-digit PIN code."})
    country = serializers.ChoiceField(choices=["IN"], default="IN")


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ["id", "name", "phone", "line1", "line2", "city", "state", "pincode", "country"]


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "first_name", "email"]
        read_only_fields = ["id", "email"]


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["snapshot", "quantity", "unit_price"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)

    class Meta:
        model = Order
        fields = ["id", "created_at", "status", "address", "subtotal", "shipping", "total", "currency", "is_demo", "items"]
