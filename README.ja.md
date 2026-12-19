# Django Tech Blog

[English](README.md) | **日本語**

**▶ サイト: https://sohtani.pythonanywhere.com**

![トップページ](docs/home.png)

Web 開発と日々のことを書いている個人ブログです。Python・Django・SQLite で作り、PythonAnywhere で公開しています。
記事は Django の管理画面からリッチテキストエディタで書きます。フロントエンドは素の CSS と JavaScript で、ビルドは不要です。

## 画面

掲載している記事はサンプルデータです。

| 記事 | カテゴリー一覧 |
|---|---|
| ![記事ページ](docs/detail.png) | ![カテゴリーページ](docs/list.png) |

| トップ(スマホ) | メニュー(スマホ) | 記事(スマホ) |
|---|---|---|
| ![スマホのトップページ](docs/mobile-home.png) | ![スマホのメニュー](docs/mobile-menu.png) | ![スマホの記事ページ](docs/mobile-detail.png) |

<details>
<summary>トップページ全体</summary>

![トップページ全体](docs/home-full.png)

</details>

## 機能

**読む**

- 最新記事の大きなカードと、カテゴリーで絞り込めるページ送り付きの一覧
- 記事数を表示するカテゴリー・タグのページ
- <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> で開く、全記事のタイトル検索
- 記事ページの目次、読了バー、読了時間、前後の記事へのリンク
- コードブロックのコピーボタン
- フィットネス記事の BMI 計算

**書く・運用する**

- 管理画面での Summernote によるリッチテキスト編集
- Django の `send_mail` でメールを送るお問い合わせフォーム
- Excel のシートから pandas と Matplotlib で描く体重のグラフ
- `sitemap.xml`、`robots.txt`、OGP タグ、JSON-LD
- Web アプリマニフェストと、フォント・画像・ライブラリをキャッシュする Service Worker

**デザイン**

- スマホでは全画面メニューになるレスポンシブ対応
- GSAP と ScrollTrigger のアニメーション(「視差効果を減らす」設定では停止)
- フォントとライブラリは自サイトから配信

## 技術構成

| | |
|---|---|
| バックエンド | Python / Django 4.1 / SQLite |
| エディタ | django-summernote |
| データ・グラフ | pandas / Matplotlib |
| フロントエンド | Django テンプレート / CSS / 素の JavaScript / GSAP |
| ホスティング | PythonAnywhere |

## 起動方法

```bash
git clone https://github.com/shim369/Django-Sqlite-Blog.git
cd Django-Sqlite-Blog
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

プロジェクト直下に `.env` を作ります。

```ini
SECRET_KEY=長いランダムな文字列
EMAIL_HOST_PASSWORD=メールアカウントのパスワード
```

データベースを作り、サーバーを起動します。

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver   # http://127.0.0.1:8000
```

カテゴリー・タグ・記事は `/admin/` から追加します。

記事のサムネイルに画像ファイルは不要です。`thumbnail_image_name` の文字をそのまま描くので、`django` なら **DJANGO** と表示されます。SNS 用のプレビュー画像だけは `/media/<thumbnail_image_name>.jpg` を使います。

データベースと `media/` フォルダはリポジトリに含まれていません。PythonAnywhere では Web サーバーが `media/` を配信しますが、開発サーバーは配信しません。

## ファイル構成

```text
blog/
  context.py            全ページ共通のデータ(カテゴリー・タグ・検索用の一覧)
  models.py             Article・Category・Tag
  views.py              トップ・カテゴリー・タグ・記事・お問い合わせ
  templates/blog/       base.html、各ページ、共通部品(include/)
mysite/                 設定・URL・サイトマップ
static/
  css/style.css         すべてのスタイル
  js/site.js            メニュー・検索・目次・アニメーション
  js/vendor/            GSAP と ScrollTrigger
```
