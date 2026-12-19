import os

from django.core.paginator import Paginator, EmptyPage, PageNotAnInteger
from django.shortcuts import render,get_object_or_404
from blog.models import Category, Article, Tag
from django.views.generic import TemplateView
from django.shortcuts import redirect
from .forms import ContactForm
from django.http import HttpResponse
from django.conf import settings
from django.core.mail import BadHeaderError, send_mail

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import pandas as pd
from datetime import datetime

def paginate_queryset(request, queryset, count):
  paginator = Paginator(queryset, count)
  page = request.GET.get('page')
  try:
      page_obj = paginator.page(page)
  except PageNotAnInteger:
      page_obj = paginator.page(1)
  except EmptyPage:
      page_obj = paginator.page(paginator.num_pages)
  return page_obj

def index(request):
  # The latest article is the large card on page 1, so the grid starts from the second one
  articles = Article.objects.order_by('-id').select_related('category')
  page_obj = paginate_queryset(request, articles[1:], 6)
  page_articles = list(page_obj.object_list)
  return render(request, 'blog/index.html', {
      'featured': articles.first() if page_obj.number == 1 else None,
      'articles': page_articles,
      'page_obj': page_obj,
      'page_categories': [c.name for c in sorted({a.category for a in page_articles}, key=lambda c: c.id)],
  })

def category(request, category):
  category = Category.objects.get(name=category)
  articles = Article.objects.order_by('-id').select_related('category').filter(category=category)
  page_obj = paginate_queryset(request, articles, 6)
  return render(request, 'blog/list.html',{'category': category, 'articles': page_obj.object_list,'page_obj': page_obj })

def tag(request, tag):
  tag = Tag.objects.get(name=tag)
  articles = Article.objects.order_by('-id').select_related('category').filter(tag=tag)
  page_obj = paginate_queryset(request, articles, 6)
  return render(request, 'blog/list.html', {'tag': tag, 'articles': page_obj.object_list,'page_obj': page_obj })



def detail(request, slug):
	article = get_object_or_404(Article, slug=slug)

	excel_file_path = settings.BASE_DIR / 'static' / 'excel' / 'weight.xlsx'
	workbook = pd.ExcelFile(excel_file_path)
	worksheet = workbook.parse('weight')

	col_values = worksheet.iloc[:, 0].dropna().values

	pngDate = str(col_values[-1])
	weight_png_date = pd.to_datetime(pngDate).date()

	article_updated_at = article.updated_at


	current_year = datetime.now().year
	formatted_date = f"{current_year}/{weight_png_date.month}/{weight_png_date.day}"
	weight_png_date = datetime.strptime(formatted_date, '%Y/%m/%d').date()


	with plt.style.context('Solarize_Light2'):
		plt.rcParams["figure.figsize"] = (12, 6)
		plt.ylim(66, 84)

		plt.plot(worksheet['date'], worksheet['weight'], marker='o', color='#4e3b2f')
		plt.title('Weight Graph')
		plt.xlabel('Date')
		plt.ylabel('Weight')

		plt.xticks(worksheet['date'], rotation=45, ha='right')

		plt.grid(True)
		plt.tight_layout()
		os.makedirs(settings.MEDIA_ROOT, exist_ok=True)
		plt.savefig(os.path.join(settings.MEDIA_ROOT, 'weight.png'))

	if article.slug == "fitness":
		if article_updated_at > weight_png_date:
			latest_date = article_updated_at
		else:
			latest_date = weight_png_date
	else:
		latest_date = article_updated_at

	params = {
		'article': article,
		'older': Article.objects.filter(id__lt=article.id).order_by('-id').first(),
		'newer': Article.objects.filter(id__gt=article.id).order_by('id').first(),
		'share_url': request.build_absolute_uri(request.path),
		'pngDate': pngDate,
		'latest_date': latest_date,
	}

	return render(request,'blog/detail.html', params)


def complete(request):
    return render(request, 'blog/complete.html')

def contact_form(request):
    if request.method == 'POST':
        form = ContactForm(request.POST)
        if form.is_valid():
            subject = form.cleaned_data['subject']
            message = form.cleaned_data['message']
            sender = form.cleaned_data['sender']
            myself = form.cleaned_data['myself']
            recipients = [settings.EMAIL_HOST_USER]
            if myself:
                recipients.append(sender)
            try:
                send_mail(subject, message, sender, recipients)
            except BadHeaderError:
                return HttpResponse('Invalid header found')
            return redirect('blog:complete')
    else:
        form = ContactForm()
    return render(request, 'blog/contact.html', {'form': form})


class GoogleSearchConsoleView(TemplateView):
    template_name = 'google7c9189554922312e.html'