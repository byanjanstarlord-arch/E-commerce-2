from django.db import migrations


def add_gallery(apps, schema_editor):
    Product = apps.get_model("commerce", "Product")
    ProductImage = apps.get_model("commerce", "ProductImage")
    product = Product.objects.filter(slug="modular-desk-organizer", is_demo=True).first()
    if product:
        ProductImage.objects.get_or_create(product=product, url="/images/organizer-detail.webp", defaults={"alt": "Modular desk organizer, alternate overhead development concept photograph", "sort_order": 1})


class Migration(migrations.Migration):
    dependencies = [("commerce", "0002_postgres_search_indexes")]
    operations = [migrations.RunPython(add_gallery, migrations.RunPython.noop)]
