from django.db import migrations


def create_indexes(apps, schema_editor):
    if schema_editor.connection.vendor != "postgresql":
        return
    schema_editor.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")
    schema_editor.execute("CREATE INDEX IF NOT EXISTS product_name_search_idx ON commerce_product USING gin (UPPER(name) gin_trgm_ops)")
    schema_editor.execute("CREATE INDEX IF NOT EXISTS product_description_search_idx ON commerce_product USING gin (UPPER(description) gin_trgm_ops)")
    schema_editor.execute("CREATE INDEX IF NOT EXISTS product_price_idx ON commerce_product (price) WHERE active")


def drop_indexes(apps, schema_editor):
    if schema_editor.connection.vendor != "postgresql":
        return
    for index in ["product_name_search_idx", "product_description_search_idx", "product_price_idx"]:
        schema_editor.execute(f"DROP INDEX IF EXISTS {index}")


class Migration(migrations.Migration):
    dependencies = [("commerce", "0001_initial")]
    operations = [migrations.RunPython(create_indexes, drop_indexes)]
