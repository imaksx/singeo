from django.conf import settings
from django.shortcuts import render
from django.utils.cache import add_never_cache_headers

from content.models import AboutIndex


def maintenance_mode(get_response):
    def middleware(request):
        path = request.path_info
        if path == "/admin" or path.startswith(
            ("/admin/", settings.STATIC_URL, settings.MEDIA_URL)
        ):
            return get_response(request)

        request.about_index = AboutIndex.objects.first()
        if request.about_index and request.about_index.maintenance_mode:
            response = render(
                None,
                "main/maintenance.html",
                {"about_index": request.about_index},
                status=503,
            )
            add_never_cache_headers(response)
            return response

        return get_response(request)

    return middleware
