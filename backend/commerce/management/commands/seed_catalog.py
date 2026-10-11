from django.core.management.base import BaseCommand
from django.db import transaction
from commerce.models import Category, Collection, Product, ProductImage, ProductVariant, CustomizationOption, CustomizationValue


PRODUCTS = [
    ("modular-desk-organizer", "Modular Desk Organizer", "desk-essentials", "3490.00", "organizer", "A little order. A lot of possibility.", "A modular home for the things you reach for every day. Move the cup, tray and phone rest to find an arrangement that works for you.", ["Moveable modules", "Soft protective feet", "Three configurable arrangements"]),
    ("minimalist-notebook", "The Everyday Notebook", "desk-essentials", "790.00", "notebook", "For ideas worth keeping.", "A cloth-bound notebook with a simple lay-flat design, dotted pages and a fabric bookmark. A welcoming space for notes, sketches and plans.", ["Dotted pages", "Cloth cover", "Fabric bookmark"]),
    ("aluminum-laptop-stand", "Aluminum Laptop Stand", "desk-essentials", "2490.00", "stand", "A better point of view.", "A considered aluminum form that brings your screen up and frees the surface below. Pair with an external keyboard for a more flexible workspace.", ["Brushed aluminum", "Open base", "Protective contact pads"]),
    ("magnetic-cable-organizer", "Magnetic Cable Organizer", "desk-essentials", "590.00", "cables", "Keep the little things in line.", "Five magnetic cable clips give everyday cables a designated place. Simple, small and designed to stay out of your way.", ["Set of five clips", "Magnetic mounting", "Flexible cable slots"]),
    ("everyday-carry-organizer", "Everyday Carry Organizer", "everyday-carry", "1290.00", "carry", "A place for your daily essentials.", "A compact felt pouch with thoughtful internal pockets. Organize your notebook, cables and pens before you head out.", ["Internal pockets", "Zip closure", "Compact silhouette"]),
    ("desk-nameplate", "Personalized Desk Nameplate", "personalized-objects", "1490.00", "nameplate", "Your own small corner of the world.", "A restrained metal plate on a walnut base. This demonstration shows the unengraved design; bespoke engraving requests can be discussed with the studio through the contact form.", ["Brushed metal plate", "Walnut base", "Engraving by request only"]),
    ("minimalist-desk-mat", "Minimalist Desk Mat", "desk-essentials", "1890.00", "mat", "Room to think.", "A generous felt surface that brings your workspace together. Soft under your hands with an understated sand tone.", ["Felt surface", "Non-slip backing", "Generous workspace area"]),
    ("workspace-accessory-bundle", "The Workspace Set", "curated-sets", "6490.00", "bundle", "A considered beginning.", "Our demonstration set brings together an organizer, notebook, stand and cable clips in one harmonious collection. Included products are represented by concept imagery.", ["Four workspace essentials", "Coordinated palette", "Single demonstration SKU"]),
]


class Command(BaseCommand):
    help = "Create the editable, clearly labeled demonstration catalog. Re-running preserves existing inventory and edits."

    @transaction.atomic
    def handle(self, *args, **options):
        categories = {}
        for slug, name in [("desk-essentials", "Desk Essentials"), ("everyday-carry", "Everyday Carry"), ("personalized-objects", "Personalized Objects"), ("curated-sets", "Curated Sets")]:
            categories[slug], _ = Category.objects.get_or_create(slug=slug, defaults={"name": name, "description": f"Thoughtful {name.lower()} for everyday life."})
        collection, _ = Collection.objects.get_or_create(slug="the-workspace-edit", defaults={"name": "The Workspace Edit", "description": "A considered collection for a clearer workspace."})
        for index, (slug, name, category, price, image, short, description, features) in enumerate(PRODUCTS):
            product, created = Product.objects.get_or_create(slug=slug, defaults={"name": name, "category": categories[category], "price": price, "short_description": short, "description": description, "features": features, "specifications": {"Collection": "The Workspace Edit", "Currency": "INR", "Inventory": "Demonstration only"}, "configurable": index == 0, "featured": index in (0, 1, 2, 6), "sort_order": index, "is_demo": True})
            if not created:
                continue
            product.collections.add(collection)
            ProductImage.objects.create(product=product, url=f"/images/{image}.webp", alt=f"{name}, original development concept photography")
            if index == 0:
                ProductImage.objects.create(product=product, url="/images/organizer-detail.webp", alt="Modular desk organizer, alternate overhead development concept photograph", sort_order=1)
            colors = [("Olive", "#73785C"), ("Sand", "#D7CCBC"), ("Graphite", "#444640")] if index == 0 else [("Original", "#73785C")]
            for j, (color_name, color) in enumerate(colors):
                ProductVariant.objects.create(product=product, sku=f"OBJ-{index+1:03}-{j+1:02}", name=color_name, color=color, image=f"/images/{image}.webp", stock=20, price_delta=0)
            if index == 0:
                choices = {
                    "material": ("Module material", [("aluminum", "Aluminum", "0", "metal"), ("walnut", "Walnut", "700", "wood")]),
                    "finish": ("Surface finish", [("matte", "Matte", "0", "matte"), ("brushed", "Brushed", "300", "brushed")]),
                    "size": ("Size", [("standard", "Standard", "0", "1"), ("extended", "Extended", "600", "1.2")]),
                    "arrangement": ("Module arrangement", [("balanced", "Balanced", "0", "balanced"), ("left", "Left aligned", "0", "left"), ("right", "Right aligned", "0", "right")]),
                }
                for i, (key, (label, values)) in enumerate(choices.items()):
                    option = CustomizationOption.objects.create(product=product, key=key, label=label, sort_order=i)
                    for value_key, value_label, delta, preview in values:
                        CustomizationValue.objects.create(option=option, key=value_key, label=value_label, price_delta=delta, preview=preview)
        self.stdout.write(self.style.SUCCESS(f"Catalog ready: {Product.objects.count()} demonstration products. Existing data preserved."))
