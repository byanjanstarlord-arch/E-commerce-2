from django.contrib import admin
from django.core.exceptions import ValidationError
from .models import Product, ProductImage, ProductVariant, Category, Collection, CustomizationOption, CustomizationValue, Cart, CartItem, Order, OrderItem, Payment, PaymentEvent, NewsletterSubscription, ContactMessage, Address, SavedConfiguration, WishlistItem


class ImageInline(admin.TabularInline):
    model = ProductImage
    extra = 0


class VariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 0


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "price", "category", "active", "featured", "is_demo"]
    list_filter = ["category", "active", "configurable", "is_demo"]
    search_fields = ["name", "slug"]
    prepopulated_fields = {"slug": ["name"]}
    inlines = [ImageInline, VariantInline]
    filter_horizontal = ["collections"]


class ValueInline(admin.TabularInline):
    model = CustomizationValue
    extra = 0


@admin.register(CustomizationOption)
class OptionAdmin(admin.ModelAdmin):
    list_display = ["product", "key", "label"]
    inlines = [ValueInline]


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    readonly_fields = ["variant", "snapshot", "quantity", "unit_price"]

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "email", "total", "status", "created_at", "is_demo"]
    list_filter = ["status", "is_demo"]
    search_fields = ["email", "id"]
    readonly_fields = [f.name for f in Order._meta.fields if f.name != "status"]
    inlines = [OrderItemInline]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        if obj and "status" in form.base_fields:
            transitions = {"pending": ["pending"], "paid": ["paid", "processing"], "processing": ["processing", "shipped"], "shipped": ["shipped", "delivered"], "delivered": ["delivered"], "failed": ["failed"], "cancelled": ["cancelled"]}
            allowed = transitions.get(obj.status, [obj.status])
            form.base_fields["status"].choices = [(key, label) for key, label in Order.STATUS if key in allowed]
        return form


@admin.register(Payment, PaymentEvent)
class PaymentAdmin(admin.ModelAdmin):
    def get_readonly_fields(self, request, obj=None):
        return [f.name for f in self.model._meta.fields]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


admin.site.register([Category, Collection, ProductVariant, NewsletterSubscription, ContactMessage, Address, SavedConfiguration, WishlistItem])
admin.site.site_header = "OBJECTORY STUDIO administration"
admin.site.site_title = "OBJECTORY admin"
