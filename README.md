# Django Tech Blog

**English** | [日本語](README.ja.md)

**▶ Live: https://sohtani.pythonanywhere.com**

![Home page](docs/home.png)

A personal blog about web development and daily life, built with Python, Django and SQLite and hosted on PythonAnywhere.
Articles are written in the Django admin with a rich-text editor. The front end is plain CSS and JavaScript, with no build step.

## Screenshots

The articles shown are sample data.

| Article | Category list |
|---|---|
| ![Article page](docs/detail.png) | ![Category page](docs/list.png) |

| Home (mobile) | Menu (mobile) | Article (mobile) |
|---|---|---|
| ![Home page on mobile](docs/mobile-home.png) | ![Mobile menu](docs/mobile-menu.png) | ![Article page on mobile](docs/mobile-detail.png) |

<details>
<summary>Full home page</summary>

![Full home page](docs/home-full.png)

</details>

## Features

**Reading**

- Latest article as a large card, then a paginated grid that can be filtered by category
- Category and tag pages with article counts
- Search dialog over every article title, opened with <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd>
- Table of contents, reading progress bar, reading time and previous / next links on each article
- Copy button on code blocks
- BMI calculator in the fitness article

**Writing and running the site**

- Rich-text editing in the Django admin with Summernote
- Contact form that sends mail with Django's `send_mail`
- Weight graph drawn from an Excel sheet with pandas and Matplotlib
- `sitemap.xml`, `robots.txt`, Open Graph tags and JSON-LD
- Web app manifest and a service worker that caches fonts, images and libraries

**Design**

- Responsive layout with a full-screen menu on mobile
- GSAP and ScrollTrigger animations, turned off when the visitor prefers reduced motion
- Self-hosted fonts and libraries

## Tech stack

| | |
|---|---|
| Backend | Python / Django 4.1 / SQLite |
| Editor | django-summernote |
| Data and graphs | pandas / Matplotlib |
| Front end | Django templates / CSS / vanilla JavaScript / GSAP |
| Hosting | PythonAnywhere |

## Getting started

```bash
git clone https://github.com/shim369/Django-Sqlite-Blog.git
cd Django-Sqlite-Blog
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the project root:

```ini
SECRET_KEY=any-long-random-string
EMAIL_HOST_PASSWORD=password-of-the-mail-account
```

Then create the database and start the server:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver   # http://127.0.0.1:8000
```

Add categories, tags and articles at `/admin/`.

Article thumbnails need no image files: the page draws `thumbnail_image_name` as a title, so `django` becomes **DJANGO**. Only the preview image for social networks is loaded from `/media/<thumbnail_image_name>.jpg`.

The database and the `media/` folder are not in the repository. On PythonAnywhere the web server serves `media/`; the development server does not.

## Project structure

```text
blog/
  context.py            data shared by every page (categories, tags, search index)
  models.py             Article, Category, Tag
  views.py              home, category, tag, article and contact pages
  templates/blog/       base.html, one template per page, shared parts in include/
mysite/                 settings, URLs, sitemap
static/
  css/style.css         all styles
  js/site.js            menu, search, table of contents, animations
  js/vendor/            GSAP and ScrollTrigger
```
