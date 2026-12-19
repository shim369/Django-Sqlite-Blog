(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const hasGsap = typeof gsap !== 'undefined';
  if (hasGsap && typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);
  if (hasGsap) gsap.config({ nullTargetWarn: false }); // not every page has every section

  /* ---------- header ---------- */
  const hd = $('.hd');
  const toTop = $('.to-top');
  const progress = $('.progress');
  const onScroll = () => {
    const y = scrollY;
    hd.classList.toggle('scrolled', y > 40);
    toTop && toTop.classList.toggle('show', y > 600);
    if (progress) {
      const art = $('.article');
      const start = art.offsetTop, end = start + art.offsetHeight - innerHeight;
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, (y - start + 200) / (end - start + 200)))})`;
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop && toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* sliding pill under nav / tabs */
  const pill = (wrap, sel) => {
    const p = $('.pill', wrap);
    if (!p) return () => {};
    const move = el => { p.style.width = el.offsetWidth + 'px'; p.style.transform = `translateX(${el.offsetLeft}px)`; };
    const reset = () => { const on = $(sel + '.on', wrap); if (on) move(on); };
    $$(sel, wrap).forEach(a => a.addEventListener('mouseenter', () => move(a)));
    wrap.addEventListener('mouseleave', reset);
    addEventListener('resize', reset);
    document.fonts.ready.then(reset); // widths change when the web font arrives
    reset();
    return reset;
  };
  const nav = $('.nav');
  nav && pill(nav, 'a');

  /* mobile menu */
  const menuBtn = $('.menu-btn');
  menuBtn && menuBtn.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  $$('.sp-menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  /* ---------- search modal ---------- */
  const modal = $('.modal');
  if (modal) {
    const input = $('input', modal), list = $('.results', modal);
    // every article, printed by include/search.html: { t: title, c: category, h: url }
    const data = $('#search-index');
    const items = data ? JSON.parse(data.textContent) : [];
    let sel = 0;
    const render = () => {
      const q = input.value.trim().toLowerCase();
      const hits = items.filter(i => !q || i.t.toLowerCase().includes(q) || i.c.toLowerCase().includes(q));
      sel = Math.min(sel, Math.max(0, hits.length - 1));
      list.innerHTML = hits.length
        ? hits.map((i, n) => `<a href="${esc(i.h)}" class="${n === sel ? 'sel' : ''}"><span>${esc(i.c)}</span>${esc(i.t)}</a>`).join('')
        : '<p class="empty">No articles found.</p>';
    };
    const open = () => { modal.classList.add('open'); input.value = ''; sel = 0; render(); setTimeout(() => input.focus(), 50); };
    const close = () => modal.classList.remove('open');
    $$('[data-search]').forEach(b => b.addEventListener('click', open));
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    input.addEventListener('input', () => { sel = 0; render(); });
    addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modal.classList.contains('open') ? close() : open(); }
      if (!modal.classList.contains('open')) return;
      const links = $$('a', list);
      if (e.key === 'Escape') close();
      if (links.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach((l, n) => l.classList.toggle('sel', n === sel));
      }
      if (e.key === 'Enter' && links[sel]) links[sel].click();
    });
  }

  /* ---------- hero code editor typing ---------- */
  const codeEl = $('.code');
  if (codeEl) {
    // each line = array of [text, class]
    const FILES = [
      { name: 'views.py', label: 'Django · views.py', lines: [
        [['# blog/views.py', 'c']],
        [['from', 'k'], [' django.views.generic '], ['import', 'k'], [' ListView']],
        [['from', 'k'], [' .models '], ['import', 'k'], [' Article']],
        [],
        [['class', 'k'], [' '], ['BlogView', 'f'], ['(ListView):']],
        [['    model = Article']],
        [['    paginate_by = '], ['6', 's']],
        [['    template_name = '], ['"blog/index.html"', 's']],
        [],
        [['    '], ['def', 'k'], [' '], ['get_queryset', 'f'], ['(self):']],
        [['        '], ['return', 'k'], [' Article.objects.order_by('], ['"-created_at"', 's'], [')']],
      ], term: [
        ['$ python manage.py runserver', 'p'],
        ['✓ System check identified no issues.', 'ok'],
        ['Starting development server at'],
        ['http://127.0.0.1:8000/', 'url'],
      ] },
      { name: 'models.py', label: 'Django · models.py', lines: [
        [['# blog/models.py', 'c']],
        [['from', 'k'], [' django.db '], ['import', 'k'], [' models']],
        [],
        [['class', 'k'], [' '], ['Article', 'f'], ['(models.Model):']],
        [['    title = models.CharField(max_length='], ['200', 's'], [')']],
        [['    content = models.TextField()']],
        [['    category = models.ForeignKey(']],
        [['        Category, on_delete=models.PROTECT)']],
        [['    tag = models.ManyToManyField(Tag)']],
        [['    created_at = models.DateField(auto_now_add='], ['True', 'k'], [')']],
      ], term: [
        ['$ python manage.py makemigrations blog', 'p'],
        ['Migrations for \'blog\':'],
        ['  + Add field thumbnail_image_name'],
        ['✓ Applied 0005_article_update.', 'ok'],
      ] },
      { name: 'urls.py', label: 'Django · urls.py', lines: [
        [['# blog/urls.py', 'c']],
        [['from', 'k'], [' django.urls '], ['import', 'k'], [' path']],
        [['from', 'k'], [' . '], ['import', 'k'], [' views']],
        [],
        [['app_name = '], ['"blog"', 's']],
        [],
        [['urlpatterns = [']],
        [['    path('], ['""', 's'], [', views.BlogView.as_view(), name='], ['"index"', 's'], ['),']],
        [['    path('], ['"<slug:slug>/"', 's'], [', views.detail, name='], ['"detail"', 's'], ['),']],
        [[']']],
      ], term: [
        ['$ python manage.py test blog', 'p'],
        ['Ran 12 tests in 0.184s'],
        ['✓ OK', 'ok'],
        [''],
      ] },
    ];
    const tabsEl = $$('.win .tab'), termEl = $('.term-body'), fileLabel = $('.file-label');
    const wait = ms => new Promise(r => setTimeout(r, ms));
    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(codeEl);

    // render line n with first `chars` characters
    const renderLine = (line, chars) => {
      let out = '', left = chars;
      for (const [txt, cls] of line) {
        if (left <= 0) break;
        const part = esc(txt.slice(0, left));
        out += cls ? `<span class="${cls}">${part}</span>` : part;
        left -= txt.length;
      }
      return out;
    };
    const lineLen = line => line.reduce((n, [t]) => n + t.length, 0);
    const paint = (file, upto, chars) => {
      codeEl.innerHTML = file.lines.slice(0, upto + 1).map((ln, i) => {
        const isCur = i === upto;
        const html = isCur ? renderLine(ln, chars) : renderLine(ln, Infinity);
        return `<span class="ln${isCur ? ' cur-line' : ''}" data-n="${i + 1}">${html}${isCur ? '<span class="cur"></span>' : ''}</span>`;
      }).join('');
    };
    const showAll = file => paint(file, file.lines.length - 1, Infinity);
    const showTerm = (file, n) => {
      termEl.innerHTML = file.term.slice(0, n).map(([t, c]) => `<div class="${c || ''}">${esc(t) || '&nbsp;'}</div>`).join('');
    };

    const run = async () => {
      let f = 0;
      while (true) {
        const file = FILES[f];
        tabsEl.forEach((t, i) => t.classList.toggle('on', i === f));
        if (fileLabel) fileLabel.textContent = file.label;
        termEl.innerHTML = '<div class="p">$ <span class="cur" style="height:14px;width:7px"></span></div>';
        if (reduce) { showAll(file); showTerm(file, file.term.length); return; }
        for (let i = 0; i < file.lines.length; i++) {
          const len = lineLen(file.lines[i]);
          for (let c = 0; c <= len; c++) {
            while (!visible || document.hidden) await wait(300);
            paint(file, i, c);
            await wait(c === 0 ? 120 : 22 + Math.random() * 38);
          }
          await wait(len ? 140 : 60);
        }
        await wait(500);
        // terminal: type the command, then print output lines
        const cmd = file.term[0][0];
        for (let c = 0; c <= cmd.length; c++) {
          termEl.innerHTML = `<div class="p">${esc(cmd.slice(0, c))}<span class="cur" style="height:14px;width:7px"></span></div>`;
          await wait(28);
        }
        for (let n = 1; n <= file.term.length; n++) { showTerm(file, n); await wait(n === 1 ? 500 : 280); }
        await wait(3800);
        f = (f + 1) % FILES.length;
      }
    };
    window.__startEditor = run;
  }

  /* editor tilt on mouse move */
  const win = $('.win'), heroEl = $('.hero');
  if (win && hasGsap && !reduce && matchMedia('(hover:hover) and (min-width:901px)').matches) {
    gsap.set(win, { rotateY: -10, rotateX: 4 });
    heroEl.addEventListener('mousemove', e => {
      const r = heroEl.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(win, { rotateY: -10 + x * 10, rotateX: 4 - y * 8, duration: .8, ease: 'power3.out' });
    });
    heroEl.addEventListener('mouseleave', () => gsap.to(win, { rotateY: -10, rotateX: 4, duration: 1, ease: 'power3.out' }));
  }

  /* ---------- category tabs filter ---------- */
  const tabs = $('.tabs');
  if (tabs) {
    const reset = pill(tabs, 'button');
    $$('button', tabs).forEach(b => b.addEventListener('click', () => {
      $$('button', tabs).forEach(x => x.classList.toggle('on', x === b));
      reset();
      const f = b.dataset.filter;
      const cards = $$('.cards .card');
      const apply = () => {
        cards.forEach(c => c.classList.toggle('hide', f !== 'ALL' && c.dataset.cat !== f));
        const vis = cards.filter(c => !c.classList.contains('hide'));
        if (hasGsap) gsap.fromTo(vis, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .07, ease: 'power3.out' });
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      };
      if (hasGsap) gsap.to(cards, { opacity: 0, y: 10, duration: .2, onComplete: apply });
      else apply();
    }));
  }

  /* ---------- article content: code blocks + contents list ---------- */
  const body = $('.article-body');
  if (body) {
    $$('pre', body).filter(p => !p.closest('.pre')).forEach(p => {
      const box = document.createElement('div');
      box.className = 'pre';
      box.innerHTML = '<div class="bar"><i></i><i></i><i></i><button type="button" class="copy">Copy</button></div>';
      p.replaceWith(box);
      box.append(p);
    });
    const toc = $('.toc');
    if (toc) {
      const withText = sel => $$(sel, body).filter(h => h.textContent.trim());
      const found = withText('h2');
      const heads = found.length ? found : withText('h3');
      heads.forEach((h, i) => {
        if (!h.id) h.id = `section-${i + 1}`;
        const li = document.createElement('li'), a = document.createElement('a');
        a.href = `#${h.id}`;
        a.textContent = h.textContent.trim();
        if (!i) a.className = 'on';
        li.append(a);
        $('ul', toc).append(li);
      });
      $('h6', toc).hidden = !heads.length;
    }
  }

  /* ---------- donation address ---------- */
  $$('.donate button').forEach(btn => btn.addEventListener('click', async () => {
    const label = btn.textContent;
    try { await navigator.clipboard.writeText($('.donate .addr').textContent.trim()); btn.textContent = 'Address copied!'; }
    catch (e) { btn.textContent = 'Please copy it manually'; }
    setTimeout(() => (btn.textContent = label), 2400);
  }));

  /* ---------- copy button ---------- */
  $$('.copy').forEach(btn => btn.addEventListener('click', async () => {
    const code = btn.closest('.pre').querySelector('pre').innerText;
    try { await navigator.clipboard.writeText(code); } catch (e) {
      const t = document.createElement('textarea'); t.value = code; document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
    }
    btn.textContent = 'Copied!'; btn.classList.add('done');
    setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('done'); }, 1600);
  }));

  /* ---------- table of contents ---------- */
  const tocLinks = $$('.toc li a');
  if (tocLinks.length) {
    const heads = tocLinks.map(a => document.getElementById(a.getAttribute('href').slice(1)));
    const io = new IntersectionObserver(() => {
      let idx = 0;
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) idx = i; });
      tocLinks.forEach((a, i) => a.classList.toggle('on', i === idx));
    }, { rootMargin: '0px 0px -60% 0px', threshold: [0, 1] });
    heads.forEach(h => io.observe(h));
    addEventListener('scroll', () => {
      let idx = 0;
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) idx = i; });
      tocLinks.forEach((a, i) => a.classList.toggle('on', i === idx));
    }, { passive: true });
  }

  /* ---------- count-up numbers ---------- */
  const countUp = () => $$('[data-count]').forEach(el => {
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (!hasGsap || reduce) { el.textContent = end + suf; return; }
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v) + suf) });
  });

  /* ---------- intro + scroll animations ---------- */
  const loader = $('.loader');
  const intro = () => {
    if (window.__startEditor) setTimeout(window.__startEditor, reduce || !hasGsap ? 0 : 1400);
    if (!hasGsap || reduce) { countUp(); return; }
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    if ($('.h1')) {
      tl.from('.hd', { y: -30, opacity: 0, duration: .8 })
        .from('.hero .chip', { y: 16, opacity: 0, duration: .7 }, '-=.5')
        .from('.h1 .ln > span', { yPercent: 110, duration: 1.1, stagger: .1 }, '-=.5')
        .from('.hero .lead, .hero .btns', { y: 24, opacity: 0, duration: .9, stagger: .1 }, '-=.8')
        .from('.stats > div', { y: 20, opacity: 0, duration: .8, stagger: .08, onStart: countUp }, '-=.7')
        .fromTo('.win', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3 }, '-=1.3')
        .from('.term', { y: 40, opacity: 0, duration: 1 }, '-=.9')
        .from('.float', { scale: .8, opacity: 0, duration: .8, stagger: .15, ease: 'back.out(1.8)' }, '-=.7')
        .from('.scroll-hint', { opacity: 0, duration: .6 }, '-=.4');
    } else {
      tl.from('.hd', { y: -30, opacity: 0, duration: .8 })
        .from('.crumb, .dt-hero .chip, .dt-title, .dt-meta', { y: 24, opacity: 0, duration: .9, stagger: .08 }, '-=.5');
    }
  };

  if (hasGsap && typeof ScrollTrigger !== 'undefined' && !reduce) {
    const reveal = (targets, vars = {}) => $$(targets).forEach(el => gsap.from(el, {
      y: 40, opacity: 0, duration: 1, ease: 'power3.out', ...vars,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    }));
    $$('.sec-h').forEach(h => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
      tl.from($('h2', h), { y: 50, opacity: 0, duration: .9, ease: 'power4.out' })
        .from($('.line', h), { scaleX: 0, duration: 1.1, ease: 'power3.inOut' }, '-=.6');
      if ($('.tabs', h)) tl.from($$('.tabs button', h), { y: 12, opacity: 0, stagger: .06, duration: .5 }, '-=.7');
    });
    reveal('.feat');
    ScrollTrigger.batch('.cards .card', {
      start: 'top 90%', once: true,
      onEnter: b => gsap.fromTo(b, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .1, ease: 'power3.out' })
    });
    gsap.set('.cards .card', { opacity: 0 });
    reveal('.panel', { y: 30 });
    reveal('.pager, .article, .pn, .au-card, .au-txt');
    gsap.to('.hero-bg', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.author-bg', { yPercent: 15, ease: 'none', scrollTrigger: { trigger: '.author', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* loader: draw logo, then reveal */
  const finish = () => {
    if (!loader) return intro();
    if (hasGsap && !reduce) {
      gsap.to(loader, { yPercent: -100, duration: .9, ease: 'power4.inOut', delay: .2, onComplete: () => { loader.remove(); document.body.classList.remove('is-loading'); } });
      setTimeout(intro, 600);
    } else { loader.remove(); document.body.classList.remove('is-loading'); intro(); }
  };
  if (reduce || !loader) finish(); else setTimeout(finish, 1400);
})();
