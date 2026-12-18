from django.contrib import admin
from core.models import AuditLog, BusinessSetting, Notification, User

admin.site.register(User)
admin.site.register(BusinessSetting)
admin.site.register(Notification)
admin.site.register(AuditLog)
