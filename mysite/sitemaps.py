from django.contrib.sitemaps import Sitemap
from django.urls import reverse
from blog.models import Article

class BlogPostSitemap(Sitemap):
    changefreq = "Always"
    priority = 1

    def items(self):
        return Article.objects.all()

    def location(self, obj):
        return reverse('blog:detail', args=[obj.slug])

    def lastmod(self, obj):
        return obj.updated_at

class StaticViewSitemap(Sitemap):
    changefreq = 'Always'
    priority = 1

    def items(self):
        return ['blog:index']

    def location(self, item):
        return reverse(item)