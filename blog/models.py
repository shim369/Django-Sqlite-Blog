import math
import re

from django.db import models
from django.template.defaultfilters import slugify
from django.urls import reverse
from django.utils.html import strip_tags

class Category(models.Model):
  name = models.CharField('category', max_length=50)
  slug = models.SlugField('slug', unique=True, null=True)

  def __str__(self):
      return self.name

class Tag(models.Model):
  name = models.CharField('tag', max_length=50)
  slug = models.SlugField('slug', unique=True, null=True)

  def __str__(self):
      return self.name

class Article(models.Model):
  title = models.CharField('title', max_length=200, null=True)
  description = models.CharField('description', max_length=500, null=True)
  content = models.TextField('text', blank=True, null=True)
  article_body = models.CharField('plain text', max_length=3000, null=True)
  created_at = models.DateField('created_at', auto_now_add=True)
  updated_at = models.DateField('updated_at', auto_now=True)
  slug = models.SlugField('slug',blank=True, unique=False, max_length=255)
  category = models.ForeignKey(
                Category, verbose_name='category',
                on_delete=models.PROTECT
              )
  tag = models.ManyToManyField(Tag, verbose_name='tag')
  thumbnail_image_name = models.CharField('thumbnail_image_name', max_length=200, null=True)

  class Meta:
        verbose_name = 'article'
        verbose_name_plural = 'article'

  def __str__(self):
    return self.title

  def get_absolute_url(self):
    return reverse('detail', args=[self.slug])

  @property
  def read_minutes(self):
    # 200 words a minute for English, 500 characters a minute for Japanese
    text = strip_tags(self.content or '')
    japanese = len(re.findall(r'[\u3040-\u30ff\u4e00-\u9fff]', text))
    words = len(re.findall(r'[A-Za-z0-9]+', text))
    return max(1, math.ceil(words / 200 + japanese / 500))

  def save(self, *args, **kwargs):
    if not self.slug:
        self.slug = slugify(self.title)
    super(Article, self).save(*args, **kwargs)