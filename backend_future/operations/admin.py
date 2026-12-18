from django.contrib import admin
from operations.models import Batch, Booking, Customer, Enquiry, FollowUp, Participant

admin.site.register(Batch)
admin.site.register(Customer)
admin.site.register(Booking)
admin.site.register(Participant)
admin.site.register(Enquiry)
admin.site.register(FollowUp)
