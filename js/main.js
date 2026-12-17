(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ---------- Smooth scrolling (Lenis) ----------
  var lenis = null;
  if (!reduce && typeof window.Lenis === 'function') {
    lenis = new Lenis({
      duration: 1.15,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true
    });
    (function raf(t) {
      lenis.raf(t);
      requestAnimationFrame(raf);
    })(0);
  } else {
    root.classList.add('no-lenis');
  }

  function scrollToTarget(hash) {
    var isTop = hash === '#top' || hash === '#main';
    var el = hash === '#top' ? 0 : document.querySelector(hash);
    if (el === null) return;

    if (lenis) {
      lenis.scrollTo(el, { offset: isTop ? 0 : -88 });
    } else if (el === 0) {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    } else {
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var hash = a.getAttribute('href');
      if (!hash || hash.length < 2) return;
      e.preventDefault();
      scrollToTarget(hash);
      if (hash === '#main') {
        var mainEl = document.getElementById('main');
        if (mainEl) mainEl.focus({ preventScroll: true });
      }
    });
  });

  // ---------- DOM references ----------
  var navBar = document.getElementById('navBar');
  var progress = document.getElementById('progress');
  var floatCta = document.getElementById('floatCta');
  var toTop = document.getElementById('toTop');
  var hero = document.getElementById('top');
  var contact = document.getElementById('contact');
  var bgWord = document.getElementById('bgWord');
  var ctaWord = document.getElementById('ctaWord');
  var steps = document.getElementById('steps');
  var stepFill = document.getElementById('stepLineFill');
  var stepItems = document.querySelectorAll('.step');
  var stepNow = document.getElementById('stepNow');
  var stepLabel = document.getElementById('stepLabel');
  var stepBars = document.querySelectorAll('.step-bar');
  var sections = ['benefits', 'how-it-works', 'solution', 'faq']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var navLinks = document.querySelectorAll('.nav-link');

  // ---------- Hero entrance ----------
  requestAnimationFrame(function () {
    setTimeout(function () {
      document.querySelectorAll('.hero-in').forEach(function (el) {
        el.classList.add('is-visible');
      });
    }, 80);
  });

  // ---------- Floating CTA visibility helper ----------
  function setFloatingVisible(el, visible, hideTranslateClass) {
    if (!el) return;
    el.classList.toggle(hideTranslateClass, !visible);
    el.classList.toggle('opacity-0', !visible);
    el.classList.toggle('pointer-events-none', !visible);
    el.setAttribute('aria-hidden', visible ? 'false' : 'true');
    if (visible) {
      el.removeAttribute('tabindex');
    } else {
      el.setAttribute('tabindex', '-1');
    }
  }

  // ---------- Scroll-driven effects ----------
  function update() {
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = root.scrollHeight - vh;

    if (progress) {
      progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    }

    if (navBar) {
      navBar.classList.toggle('shadow-soft', y > 30);
    }

    var pastHero = hero ? y > hero.offsetHeight - 120 : y > 400;
    var contactInView = false;
    if (contact) {
      var r = contact.getBoundingClientRect();
      contactInView = r.top < vh && r.bottom > 0;
    }

    setFloatingVisible(floatCta, pastHero && !contactInView, 'translate-y-24');
    setFloatingVisible(toTop, pastHero, 'translate-y-6');

    if (!reduce) {
      if (bgWord && bgWord.parentElement && bgWord.parentElement.parentElement) {
        var br = bgWord.parentElement.parentElement.getBoundingClientRect();
        bgWord.style.transform = 'translateX(' + ((br.top - vh) * 0.25) + 'px)';
      }
      if (ctaWord && ctaWord.parentElement) {
        var cr = ctaWord.parentElement.getBoundingClientRect();
        ctaWord.style.transform = 'translateX(' + ((cr.top - vh / 2) * 0.3) + 'px)';
      }
    }

    if (steps && stepFill) {
      var sr = steps.getBoundingClientRect();
      var p = sr.height > 0 ? Math.min(Math.max((vh * 0.6 - sr.top) / sr.height, 0), 1) : 0;
      stepFill.style.transform = 'scaleY(' + p + ')';
      var lastActive = 0;
      stepItems.forEach(function (s, i) {
        var on = s.getBoundingClientRect().top < vh * 0.6;
        s.classList.toggle('active', on);
        if (on) lastActive = i;
      });

      // Live step tracker
      if (stepNow && stepLabel && stepItems[lastActive]) {
        var title = stepItems[lastActive].querySelector('h3');
        stepNow.textContent = '0' + (lastActive + 1);
        if (title) stepLabel.textContent = title.textContent;
        stepBars.forEach(function (b, i) {
          b.classList.toggle('is-on', i <= lastActive);
        });
      }
    }

    var current = -1;
    sections.forEach(function (s, i) {
      if (s.getBoundingClientRect().top < vh * 0.4) current = i;
    });
    navLinks.forEach(function (l, i) {
      l.classList.toggle('active', i === current);
    });
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () {
        update();
        ticking = false;
      });
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  // ---------- Reveal on scroll ----------
  var els = document.querySelectorAll('.reveal:not(.hero-in), .reveal-left, .reveal-right, .reveal-zoom');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    els.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) {
        return c.classList.contains('reveal');
      });
      var idx = sibs.indexOf(el);
      if (idx > 0) el.style.transitionDelay = Math.min(idx, 5) * 90 + 'ms';
      io.observe(el);
    });
  } else {
    els.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // ---------- Mobile menu ----------
  var menuBtn = document.getElementById('menuBtn');
  var menu = document.getElementById('mobileMenu');
  var iconOpen = document.getElementById('menuIconOpen');
  var iconClose = document.getElementById('menuIconClose');

  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle('hidden', !open);
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (navBar) navBar.classList.toggle('bg-white', open);
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      setMenu(menu.classList.contains('hidden'));
    });

    document.querySelectorAll('.mobile-link').forEach(function (a) {
      a.addEventListener('click', function () {
        setMenu(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.classList.contains('hidden')) {
        setMenu(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) setMenu(false);
    });
  }

  // ---------- FAQ ----------
  document.querySelectorAll('.faq-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (!item) return;
      var wasOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item').forEach(function (i) {
        i.classList.remove('open');
        var b = i.querySelector('.faq-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      });

      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }

      if (lenis) {
        setTimeout(function () {
          lenis.resize();
        }, 460);
      }
    });
  });

  // ---------- Auto-changing Hero Slideshow ----------
  var slides = document.querySelectorAll('.hero-slide');
  var slideDots = document.querySelectorAll('.slide-dot');
  if (slides.length > 1) {
    var activeSlide = 0;
    function showSlide(idx) {
      activeSlide = (idx + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('is-active', i === activeSlide);
      });
      slideDots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === activeSlide);
      });
    }
    slideDots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        showSlide(i);
      });
    });
    if (!reduce) {
      setInterval(function () {
        showSlide(activeSlide + 1);
      }, 3500);
    }
  }
})();
