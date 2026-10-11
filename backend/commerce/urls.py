from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health), path("csrf/", views.csrf),
    path("products/", views.products), path("products/<slug:slug>/", views.product_detail), path("products/<slug:slug>/configurator/", views.configurator),
    path("categories/", views.categories), path("collections/", views.collections), path("collections/<slug:slug>/", views.collections),
    path("configurations/validate/", views.validate_configuration), path("configurations/", views.saved_configurations), path("configurations/<uuid:config_id>/", views.saved_configurations),
    path("cart/", views.cart), path("cart/items/", views.cart_item), path("cart/items/<uuid:item_id>/", views.cart_item),
    path("wishlist/", views.wishlist), path("wishlist/items/", views.wishlist), path("wishlist/items/<uuid:product_id>/", views.wishlist),
    path("auth/password-reset/confirm/", views.ResetConfirmView.as_view()), path("auth/<slug:action>/", views.AuthView.as_view()),
    path("account/profile/", views.profile), path("account/addresses/", views.addresses), path("account/addresses/<uuid:address_id>/", views.addresses), path("account/orders/", views.account_orders), path("account/orders/<uuid:order_id>/", views.account_orders),
    path("orders/<uuid:order_id>/", views.guest_order), path("checkout/preview/", views.checkout_preview), path("checkout/create/", views.checkout_create), path("payments/verify/", views.payment_verify), path("payments/webhook/", views.payment_webhook),
    path("newsletter/subscribe/", views.ContentView.as_view(), {"kind": "newsletter"}), path("contact/", views.ContentView.as_view(), {"kind": "contact"}),
]
