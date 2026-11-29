"""Django's standard admin site, reserved for UniTree superusers."""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import Group, User


def superuser_only_admin_access(request):
    """Staff manage academic data in React; only superusers manage accounts here."""
    return bool(request.user.is_active and request.user.is_superuser)


admin.site.has_permission = superuser_only_admin_access
admin.site.unregister(User)
admin.site.unregister(Group)
admin.site.register(User, UserAdmin)
admin.site.register(Group)
