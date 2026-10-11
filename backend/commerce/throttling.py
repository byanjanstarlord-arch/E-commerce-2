from rest_framework.throttling import SimpleRateThrottle


class CatalogRateThrottle(SimpleRateThrottle):
    """Public catalog reads have their own budget, including server rendering."""
    scope = "catalog"

    def get_cache_key(self, request, view):
        return self.cache_format % {"scope": self.scope, "ident": self.get_ident(request)}
