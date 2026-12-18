from django.contrib import admin
from leaders.models import (
    BatchAttendance,
    CompletionPhoto,
    LeaderAssignment,
    TrekLeaderProfile,
    TrekReport,
)

admin.site.register(TrekLeaderProfile)
admin.site.register(LeaderAssignment)
admin.site.register(BatchAttendance)
admin.site.register(TrekReport)
admin.site.register(CompletionPhoto)
