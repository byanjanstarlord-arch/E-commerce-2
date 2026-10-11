from django.core.management.base import BaseCommand
from commerce.services import release_expired_orders


class Command(BaseCommand):
    help = "Release demonstration stock held by expired unpaid checkouts. Schedule every minute."

    def handle(self, *args, **options):
        release_expired_orders()
        self.stdout.write(self.style.SUCCESS("Expired reservations released."))
