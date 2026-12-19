from django.db.models import Count
from django.urls import reverse

from .models import Article, Category, Tag


def search_index():
    """Every article in the short form the search dialog reads (static/js/site.js)."""
    rows = Article.objects.exclude(slug='').order_by('-id').values_list('title', 'category__name', 'slug')
    return [
        {'t': title or '', 'c': category, 'h': reverse('blog:detail', args=[slug])}
        for title, category, slug in rows
    ]


def related(request):
    # Querysets and callables are only evaluated by templates that use them,
    # so the admin does not pay for these queries.
    return {
        'category_list': Category.objects.annotate(article_count=Count('article')).order_by('id'),
        'tag_list': Tag.objects.order_by('id'),
        'latest_articles': Article.objects.order_by('-id').select_related('category')[:4],
        'article_total': Article.objects.count,
        'search_index': search_index,
    }
