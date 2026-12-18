from django.contrib import admin
from finance.models import Expense, Payment

admin.site.register(Payment)
admin.site.register(Expense)
