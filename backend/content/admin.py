from django import forms
from django.contrib import admin
from django.core.exceptions import PermissionDenied
from django.http import Http404
from django.shortcuts import redirect
from django.urls import path
from django.utils.decorators import method_decorator
from django.views.decorators.http import require_POST

from .models import (
    New,
    NewsImage,
    Product,
    ProductPDF,
    IndustryTag,
    ObjectTag,
    AboutIndex,
    Certificate,
    AboutCompany,
    CompanyPDF,
    LogoImage,
    Colleague,
    Region,
    Map,
    Project,
    ProjectProduct,
)


class NewsImageInline(admin.TabularInline):
    model = NewsImage
    extra = 1


@admin.register(New)
class NewAdmin(admin.ModelAdmin):
    list_display = ("name", "pub_date")
    inlines = [NewsImageInline]


class ProductPDFInline(admin.TabularInline):
    model = ProductPDF
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "short_description")
    inlines = [ProductPDFInline]
    filter_horizontal = ("applying_objects", "industries")


@admin.register(IndustryTag)
class IndustryTagAdmin(admin.ModelAdmin):
    search_fields = ("name",)
    list_display = ("name", "slug")


@admin.register(ObjectTag)
class ObjectTagAdmin(admin.ModelAdmin):
    search_fields = ("name",)
    list_display = ("name", "slug")


class CertificateInline(admin.TabularInline):
    model = Certificate
    extra = 1


@admin.register(AboutIndex)
class AboutAdmin(admin.ModelAdmin):
    inlines = [CertificateInline]
    exclude = ("maintenance_mode",)

    def get_urls(self):
        return [
            path(
                "maintenance-mode/",
                self.admin_site.admin_view(self.set_maintenance_mode),
                name="content_aboutindex_maintenance_mode",
            ),
        ] + super().get_urls()

    @method_decorator(require_POST)
    def set_maintenance_mode(self, request):
        if not self.has_change_permission(request):
            raise PermissionDenied

        about_index = self.get_queryset(request).first()
        if about_index is None:
            raise Http404

        about_index.maintenance_mode = request.POST.get("maintenance_mode") == "on"
        about_index.save(update_fields=["maintenance_mode"])
        self.message_user(request, "Настройка режима технических работ сохранена.")
        return redirect("admin:index")


class CompanyPDFInline(admin.TabularInline):
    model = CompanyPDF
    extra = 1


class LogoImageInline(admin.TabularInline):
    model = LogoImage
    extra = 1


@admin.register(AboutCompany)
class AboutCompanyAdmin(admin.ModelAdmin):
    inlines = [CompanyPDFInline, LogoImageInline]


@admin.register(Colleague)
class ColleagueAdmin(admin.ModelAdmin):
    list_display = ("name", "position")


class ProjectProductInline(admin.TabularInline):
    model = ProjectProduct
    extra = 1


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("name",)
    inlines = [ProjectProductInline]
    filter_horizontal = ("tag_object", "tag_sphere")


class RegionAdminForm(forms.ModelForm):
    class Meta:
        model = Region
        fields = ("name", "is_active", "coord_x", "coord_y")
        labels = {"coord_x": "Положение по X (%)", "coord_y": "Положение по Y (%)"}


@admin.register(Region)
class RegionAdmin(admin.ModelAdmin):
    form = RegionAdminForm
    change_form_template = "admin/content/region/change_form.html"
    list_display = ("name", "is_active")
    list_editable = ("is_active",)
    fieldsets = (
        (None, {"fields": ("name", "is_active")}),
        ("Ручной ввод координат", {"fields": ("coord_x", "coord_y"), "classes": ("collapse",)}),
    )


@admin.register(Map)
class MapAdmin(admin.ModelAdmin):
    list_display = ("name",)
