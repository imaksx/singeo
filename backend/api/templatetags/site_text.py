from django import template


register = template.Library()


@register.filter
def paragraphs(value):
    """Return non-empty paragraphs from a plain-text description."""
    return [line.strip() for line in (value or "").splitlines() if line.strip()]
