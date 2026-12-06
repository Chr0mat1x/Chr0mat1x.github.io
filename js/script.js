// ================================================================
// Chr0mat1x — интерактив и анимации (vanilla JS)
// Каждая фича изолирована: сбой одной не ломает остальные.
// Всё уважает prefers-reduced-motion.
// ================================================================
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const rAF = cb => requestAnimationFrame(cb);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const guard = fn => { try { fn(); } catch (e) {} };
  const IS_EN = document.documentElement.lang === 'en';

  // ---------- ПРЕЛОАДЕР ----------
  const preloader = $('#preloader');
  const hidePreloader = () => preloader && preloader.classList.add('preloader--hidden');
  document.addEventListener('DOMContentLoaded', () => setTimeout(hidePreloader, 1600));
  setTimeout(hidePreloader, 2200); // страховка, если load задержится

  // ---------- ПРЕЛОАДЕР: разбивка текста на буквы ----------
  guard(() => {
    const pl = $('.preloader__text');
    if (!pl || reduced) return;
    const chars = Array.from(pl.textContent);
    pl.textContent = '';
    chars.forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'pl';
      s.style.setProperty('--i', i);
      s.textContent = ch;
      pl.appendChild(s);
    });
    rAF(() => rAF(() => pl.classList.add('preloader__text--in')));
  });

  // ---------- ПЛАВНЫЙ СКРОЛЛ (Lenis, если подключён) ----------
  guard(() => {
    if (!window.Lenis || reduced) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    const raf = t => { lenis.raf(t); rAF(raf); };
    rAF(raf);
    window.__lenis = lenis;
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const el = $(id);
        if (!el) return;
        e.preventDefault();
        toggleMenu(false);
        lenis.scrollTo(el, { offset: -80 });
      });
    });
  });

  // ---------- HEADER: фон после скролла ----------
  const header = $('#header');
  const onHeaderScroll = () => header && header.classList.toggle('header--scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onHeaderScroll, { passive: true });
  onHeaderScroll();

  // ---------- ПРОГРЕСС СКРОЛЛА ----------
  guard(() => {
    const bar = document.createElement('div');
    bar.className = 'progress';
    document.body.appendChild(bar);
    const upd = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      bar.style.transform = `scaleX(${p})`;
    };
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd, { passive: true });
    upd();
  });

  // ---------- БУРГЕР / МОБИЛЬНОЕ МЕНЮ ----------
  const burger = $('#burger');
  const nav = $('#nav');
  const toggleMenu = open => {
    if (!burger || !nav) return;
    burger.classList.toggle('burger--open', open);
    nav.classList.toggle('nav--open', open);
    document.body.classList.toggle('menu-locked', open);
  };
  if (burger && nav) {
    burger.addEventListener('click', () => toggleMenu(!nav.classList.contains('nav--open')));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
  }

  // ---------- КАСТОМНЫЙ КУРСОР ----------
  guard(() => {
    if (!fine || reduced) return;
    const cursor = $('#cursor');
    if (!cursor) return;
    document.addEventListener('mousemove', e => {
      cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    }, { passive: true });
    $$('a, button, summary, input, textarea').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('cursor--big'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('cursor--big'));
    });
  });

  // ---------- СГЛАЖЕННАЯ ТОЧКА-ХВОСТ ЗА КУРСОРОМ ----------
  guard(() => {
    if (!fine || reduced) return;
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(dot);
    let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    let cx = tx, cy = ty;
    document.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const loop = () => {
      cx += (tx - cx) * .2; cy += (ty - cy) * .2;
      dot.style.transform = `translate(${cx - 2.5}px, ${cy - 2.5}px)`;
      rAF(loop);
    };
    loop();
  });

  // ---------- HERO: маска-появление заголовка ----------
  guard(() => {
    if (reduced) return;
    const title = $('#heroTitle');
    if (!title) return;
    title.querySelectorAll('.hero__line-in').forEach((el, i) => el.style.setProperty('--i', i));
    const go = () => title.classList.add('hero__title--in');
    const start = () => setTimeout(go, 1500);
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start);
    setTimeout(go, 2600); // страховка
  });

  // ---------- HERO: каскадный вход содержимого после прелоадера ----------
  guard(() => {
    const heroReveals = $$('.hero .container > .reveal');
    if (!heroReveals.length) return;
    const go = () => heroReveals.forEach((el, i) => {
      setTimeout(() => el.classList.add('reveal--visible'), 80 + i * 110);
    });
    if (reduced) { go(); return; }
    setTimeout(go, 1600);
  });

  // ---------- ПАРАЛЛАКС В HERO ----------
  guard(() => {
    if (reduced) return;
    const hero = $('#hero');
    if (!hero) return;
    const grid = hero.querySelector('.hero__grid');
    const kumo = hero.querySelector('.hero__kumo');
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (grid) grid.style.transform = `translateY(${y * .12}px)`;
      if (kumo) kumo.style.transform = `translateY(calc(-50% + ${y * .18}px))`;
    }, { passive: true });
  });

  // ---------- БЕГУЩАЯ СТРОКА ПОД HERO ----------
  guard(() => {
    const words = IS_EN ? ['Black', 'White', 'Code'] : ['Чёрное', 'Белое', 'Код'];
    const hero = $('#hero');
    const services = $('#services');
    if (!hero) return;
    const strip = document.createElement('div');
    strip.className = 'marquee';
    strip.setAttribute('aria-hidden', 'true');
    const track = document.createElement('div');
    track.className = 'marquee__track';
    const build = () => words.forEach(w => {
      const item = document.createElement('span');
      item.className = 'marquee__item';
      const b = document.createElement('span');
      b.textContent = w;
      item.appendChild(b);
      track.appendChild(item);
    });
    for (let k = 0; k < 4; k++) build();
    build(); // дубль для бесшовного цикла (translateX(-50%))
    strip.appendChild(track);
    if (services) hero.parentNode.insertBefore(strip, services);
    else hero.parentNode.appendChild(strip);
  });

  // ---------- ЗАГОЛОВКИ СЕКЦИЙ: разбивка на буквы + вход ----------
  guard(() => {
    $$('.section__title').forEach(t => {
      if (t.querySelector('.l')) return;
      const chars = Array.from(t.textContent);
      t.textContent = '';
      let cur = document.createElement('span');
      cur.style.whiteSpace = 'nowrap';
      t.appendChild(cur);
      chars.forEach((ch, i) => {
        if (ch === ' ' || ch === '\u00A0') {
          t.appendChild(document.createTextNode(' '));
          cur = document.createElement('span');
          cur.style.whiteSpace = 'nowrap';
          t.appendChild(cur);
        } else {
          const s = document.createElement('span');
          s.className = 'l';
          s.style.setProperty('--i', i);
          s.textContent = ch;
          cur.appendChild(s);
        }
      });
    });
    const titles = $$('.section__title');
    const run = t => t.classList.add('title--in');
    if (!('IntersectionObserver' in window)) { titles.forEach(run); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    titles.forEach(t => io.observe(t));
  });

  // ---------- REVEAL ON SCROLL ----------
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    // Содержимое hero выводит отдельный таймер после прелоадера
    revealEls.filter(el => !el.closest('.hero')).forEach(el => io.observe(el));
  } else {
    document.documentElement.classList.add('reveal-fallback');
  }
  // Страховка: если за 3.2с что-то осталось скрытым — показываем всё
  setTimeout(() => document.documentElement.classList.add('reveal-fallback'), 3200);

  // ---------- СЧЁТЧИКИ СТАТИСТИКИ ----------
  guard(() => {
    const runCounter = el => {
      const m = el.textContent.match(/^(\d+)(.*)$/);
      if (!m) return;
      const target = +m[1], suffix = m[2];
      const dur = 1300, t0 = performance.now();
      const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(ease(p) * target) + suffix;
        if (p < 1) rAF(tick);
      };
      rAF(tick);
    };
    const nums = $$('.stat__num');
    if (!('IntersectionObserver' in window)) { nums.forEach(runCounter); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { runCounter(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    nums.forEach(n => io.observe(n));
  });

  // ---------- МАГНИТНЫЕ ССЫЛКИ ----------
  guard(() => {
    if (!fine || reduced) return;
    $$('.nav__link, .contact__link, .logo, .lang-switch').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) / r.width * 12;
        const dy = (e.clientY - r.top - r.height / 2) / r.height * 8;
        el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  });

  // ---------- FAQ: индекс для каскада ----------
  guard(() => {
    $$('.faq .faq__item').forEach((it, i) => it.style.setProperty('--i', i));
  });

  // ---------- KUMO — МАСКОТ ----------
  guard(() => {
    const figure = $('#kumoFigure');
    const bubble = $('#kumoBubble');
    const text = $('#kumoText');
    if (!figure || !bubble || !text) return;
    const art = figure.querySelector('.kumo__art');

    // Кумо слегка наклоняется вслед за курсором
    if (art && fine) {
      let raf = 0;
      document.addEventListener('mousemove', e => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = figure.getBoundingClientRect();
          if (!r.width) return;
          const dx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
          const dy = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2);
          const rx = Math.max(-8, Math.min(8, dy * 8));
          const ry = Math.max(-8, Math.min(8, dx * 8));
          art.style.transform = `perspective(300px) rotateX(${-rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        });
      });
    }

    figure.style.opacity = '0';

    const lines = IS_EN ? [
      'Meow. I am Kumo, the studio snow leopard. I keep an eye on things here.',
      'We build websites, web apps and Telegram bots. A landing page from 5 days.',
      'Not sure what you need? Tap again and I will take you to the form.'
    ] : [
      'Мяу. Я Кумо, снежный барс студии. Слежу тут за порядком.',
      'Делаем сайты, веб-приложения и Telegram-ботов. Лендинг — от 5 дней.',
      'Не знаешь, что выбрать? Жми ещё раз — отведу к форме.'
    ];
    let step = 0;

    const show = () => bubble.classList.add('kumo__bubble--visible');
    const hide = () => bubble.classList.remove('kumo__bubble--visible');

    const speak = () => {
      if (step < lines.length) { text.textContent = lines[step]; step += 1; }
      else {
        const c = $('#contact');
        if (c) {
          if (window.__lenis) window.__lenis.scrollTo(c, { offset: -80 });
          else c.scrollIntoView({ behavior: 'smooth' });
        }
        text.textContent = IS_EN
          ? 'Here is the form. Describe the task and we will reply within a day.'
          : 'Вот форма. Опиши задачу — ответим в течение дня.';
      }
      show();
    };

    // Кумо чёрный на светлом и белый на тёмном — по секции под ним
    const darkSections = $$('.section--dark, .footer');
    const syncInvert = () => {
      const r = figure.getBoundingClientRect();
      const px = r.left + r.width / 2, py = r.top + r.height / 2;
      let inv = false;
      darkSections.forEach(sec => {
        const s = sec.getBoundingClientRect();
        if (py >= s.top && py <= s.bottom && px >= s.left && px <= s.right) inv = true;
      });
      figure.classList.toggle('kumo--invert', inv);
    };

    const appear = () => {
      figure.style.transition = 'opacity .6s ease';
      figure.style.opacity = '1';
      setTimeout(show, 900);
      setTimeout(hide, 10000);
      syncInvert();
    };

    figure.addEventListener('click', speak);
    bubble.addEventListener('click', speak);
    figure.addEventListener('mouseenter', show);
    window.addEventListener('scroll', syncInvert, { passive: true });
    window.addEventListener('resize', syncInvert);

    if (document.readyState === 'complete') setTimeout(appear, 1750);
    else window.addEventListener('load', () => setTimeout(appear, 1750));
  });

  // ---------- КОНТАКТНАЯ ФОРМА ----------
  guard(() => {
    const form = $('#form');
    const formStatus = $('#formStatus');
    const submitBtn = $('#submitBtn');
    if (!form || !formStatus || !submitBtn) return;

    const MSG = IS_EN ? {
      fill: 'Fill in your name and contact — otherwise we can\'t reach you.',
      sending: 'Sending...',
      sent: 'Request sent! We\'ll get back to you within a day.',
      errorNote: 'Open your mail app — the message is pre-filled, just hit send.',
      button: 'Send request'
    } : {
      fill: 'Заполните имя и контакт — без них не свяжемся.',
      sending: 'Отправляем...',
      sent: 'Заявка отправлена! Ответим в течение дня.',
      errorNote: 'Открываем почту — отправьте письмо оттуда.',
      button: 'Отправить заявку'
    };

    const fieldName = form.querySelector('input[name="name"]');
    const fieldContact = form.querySelector('input[name="contact"]');
    const fieldMessage = form.querySelector('textarea[name="message"]');

    form.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;
      [fieldName, fieldContact].forEach(field => {
        if (!field.value.trim()) { field.classList.add('invalid'); valid = false; }
        else field.classList.remove('invalid');
      });
      if (!valid) {
        formStatus.textContent = MSG.fill;
        formStatus.className = 'form__status form__status--err';
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = MSG.sending;
      const finish = () => {
        submitBtn.disabled = false;
        submitBtn.textContent = MSG.button;
      };
      fetch('https://formspree.io/f/xrpgkdze', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      })
        .then(res => {
          if (res.ok) {
            formStatus.textContent = MSG.sent;
            formStatus.className = 'form__status form__status--ok';
            form.reset();
          } else {
            throw new Error('bad status');
          }
        })
        .catch(() => {
          const subject = encodeURIComponent(IS_EN ? 'Request from Chr0mat1x website' : 'Заявка с сайта Chr0mat1x');
          const body = encodeURIComponent(
            `${IS_EN ? 'Name' : 'Имя'}: ${fieldName.value.trim()}\n${IS_EN ? 'Contact' : 'Контакт'}: ${fieldContact.value.trim()}\n${IS_EN ? 'Project' : 'О проекте'}: ${fieldMessage.value.trim() || '—'}`
          );
          window.location.href = `mailto:sumarokovart@gmail.com?subject=${subject}&body=${body}`;
          formStatus.textContent = MSG.errorNote;
          formStatus.className = 'form__status form__status--ok';
        })
        .finally(finish);
    });

    [fieldName, fieldContact].forEach(field => {
      field.addEventListener('input', () => field.classList.remove('invalid'));
    });
  });
})();