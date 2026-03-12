from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from .api_views import (
    get_user,
    login_api,
    register_api,
    logout_api,
    dashboard_api,
    upload_room_api,
    result_detail_api,
    submit_feedback_api,
)
from dashboard.views import landing_view

urlpatterns = [
    # ── Admin ──
    path("admin/", admin.site.urls),

    # ── API Endpoints (consumed by React frontend) ──
    path("api/auth/user/", get_user, name="api-user"),
    path("api/auth/login/", login_api, name="api-login"),
    path("api/auth/register/", register_api, name="api-register"),
    path("api/auth/logout/", logout_api, name="api-logout"),
    path("api/dashboard/", dashboard_api, name="api-dashboard"),
    path("api/redesign/upload/", upload_room_api, name="api-upload"),
    path("api/redesign/result/<int:pk>/", result_detail_api, name="api-result-detail"),
    path("api/redesign/result/<int:pk>/feedback/", submit_feedback_api, name="api-result-feedback"),

    # ── Legacy Django template views (still work if needed) ──
    path("", landing_view, name="landing"),
    path("accounts/", include(("accounts.urls", "accounts"), namespace="accounts")),
    path("redesign/", include(("redesign.urls", "redesign"), namespace="redesign")),
    path("dashboard/", include(("dashboard.urls", "dashboard"), namespace="dashboard")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
