from django.contrib import admin
from trips.models import FAQ, GalleryImage, Trip, TripCategory, TripImage, WebsiteContent

admin.site.register(TripCategory)
admin.site.register(Trip)
admin.site.register(TripImage)
admin.site.register(GalleryImage)
admin.site.register(FAQ)
admin.site.register(WebsiteContent)
