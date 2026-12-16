from content.models import AboutIndex


def about_index_processor(request):
    if not hasattr(request, "about_index"):
        request.about_index = AboutIndex.objects.first()
    return {"about_index": request.about_index}
