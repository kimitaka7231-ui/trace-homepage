(function () {
  'use strict';

  var TRACE_LINE_URL = 'https://lin.ee/Y4Hz0uT';
  var TRACE_INSTAGRAM_URL = 'https://www.instagram.com/trace_saga?igsh=OHkyYmZuZ2JwMmVj&utm_source=qr';

  var header = document.getElementById('header');
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  var navLinks = document.querySelectorAll('.nav__link[data-nav]');
  var revealElements = document.querySelectorAll('.reveal');
  var lineLinks = document.querySelectorAll('.js-line-reserve');
  var instagramLinks = document.querySelectorAll('.js-instagram');

  var scrollThreshold = 20;
  var lastScrollY = 0;
  var isMenuOpen = false;
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobileView = window.matchMedia('(max-width: 767px)');
  var scrollPending = false;

  function handleScroll() {
    var currentScrollY = window.scrollY;

    if (header) {
      header.classList.toggle('is-scrolled', currentScrollY > scrollThreshold);

      if (!mobileView.matches && !isMenuOpen && currentScrollY > 400) {
        header.classList.toggle('is-hidden', currentScrollY > lastScrollY && currentScrollY > 500);
      } else {
        header.classList.remove('is-hidden');
      }
    }

    lastScrollY = currentScrollY;
  }

  function queueScroll() {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(function () {
      scrollPending = false;
      handleScroll();
    });
  }

  function initMobileBooking() {
    var bar = document.querySelector('.trace-mobile-booking');
    var hero = document.querySelector('.hero');
    var final = document.querySelector('.cta');
    if (!bar || !hero || !final || !('IntersectionObserver' in window)) return;
    function update() {
      bar.hidden = !mobileView.matches || hero.getBoundingClientRect().bottom > 0 ||
        final.getBoundingClientRect().top < window.innerHeight;
    }
    var observer = new IntersectionObserver(update);
    observer.observe(hero);
    observer.observe(final);
    var access = document.getElementById('access');
    var footer = document.querySelector('.footer');
    if (access) observer.observe(access);
    if (footer) observer.observe(footer);
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('hashchange', update);
    window.addEventListener('popstate', update);
    update();
  }

  function initMap() {
    var button = document.querySelector('.access__map-load');
    var map = document.querySelector('.access__map[data-src]');
    if (!button || !map) return;
    button.hidden = false;
    button.addEventListener('click', function () {
      map.src = map.dataset.src;
      map.hidden = false;
      button.hidden = true;
      map.focus();
    }, { once: true });
  }

  function openMenu() {
    isMenuOpen = true;
    menuBtn.classList.add('is-active');
    nav.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'メニューを閉じる');
    document.body.style.overflow = 'hidden';
    header.classList.remove('is-hidden');
  }

  function closeMenu() {
    isMenuOpen = false;
    menuBtn.classList.remove('is-active');
    nav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'メニューを開く');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    if (isMenuOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  function initMenu() {
    if (!menuBtn || !nav) return;

    menuBtn.addEventListener('click', toggleMenu);

    navLinks.forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && isMenuOpen) {
        closeMenu();
      }
    });
  }

  function initExternalLinks() {
    lineLinks.forEach(function (link) {
      link.setAttribute('href', TRACE_LINE_URL);
    });

    instagramLinks.forEach(function (link) {
      link.setAttribute('href', TRACE_INSTAGRAM_URL);
    });
  }

  function initScrollReveal() {
    if (!revealElements.length) return;

    if (mobileView.matches || prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            entry.target.style.willChange = 'auto';
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08
      }
    );

    revealElements.forEach(function (el) {
      if (!el.closest('.hero')) {
        observer.observe(el);
      }
    });
  }

  function initHeroReveal() {
    var heroReveals = document.querySelectorAll('.hero .reveal');

    if (mobileView.matches || prefersReducedMotion) {
      heroReveals.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    heroReveals.forEach(function (el, index) {
      if (!prefersReducedMotion) {
        el.style.willChange = 'transform, opacity';
      }
      setTimeout(function () {
        el.classList.add('is-visible');
        el.style.willChange = 'auto';
      }, 120 + index * 75);
    });
  }

  function initStaggerReveal() {
    if (mobileView.matches || prefersReducedMotion) return;
    var groups = document.querySelectorAll(
      '.feature__grid, .flow__steps, .program__grid, .result__grid, .equipment__grid, .price__grid, .voice__grid, .faq__list'
    );

    groups.forEach(function (group) {
      var items = group.querySelectorAll('.reveal');
      items.forEach(function (item, index) {
        item.style.transitionDelay = (index * 0.06) + 's';
      });
    });
  }

  function initActiveNav() {
    if (!('IntersectionObserver' in window) || !navLinks.length) return;

    var sections = [];

    navLinks.forEach(function (link) {
      var id = link.getAttribute('data-nav');
      var section = document.getElementById(id);
      if (section) sections.push({ id: id, el: section });
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (link) {
              link.classList.toggle('is-active', link.getAttribute('data-nav') === entry.target.id);
            });
          }
        });
      },
      {
        root: null,
        rootMargin: '-40% 0px -50% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section.el);
    });
  }

  function getHashTarget(hash) {
    if (!hash || hash === '#') return null;

    var id = hash.charAt(0) === '#' ? hash.slice(1) : hash;
    return document.getElementById(id);
  }

  function scrollToTarget(target) {
    if (!target) return;

    var headerOffset = header ? header.offsetHeight : 0;
    var targetPosition = target.getBoundingClientRect().top + window.scrollY - headerOffset;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: (mobileView.matches || prefersReducedMotion) ? 'auto' : 'smooth'
    });
  }

  function scrollToHash(hash, retries) {
    var target = getHashTarget(hash);
    if (!target) {
      if (retries > 0) {
        window.setTimeout(function () {
          scrollToHash(hash, retries - 1);
        }, 150);
      }
      return;
    }

    scrollToTarget(target);
  }

  function initSmoothAnchor() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (event) {
        var targetId = anchor.getAttribute('href');
        var target = getHashTarget(targetId);
        if (!target) return;

        event.preventDefault();
        if (targetId && targetId !== '#') {
          history.pushState(null, '', targetId);
        }
        scrollToTarget(target);
        closeMenu();
      });
    });
  }

  function initHashScroll() {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    if (!window.location.hash) return;

    window.scrollTo(0, 0);
    scrollToHash(window.location.hash, 8);
  }

  function initFaqPathScroll() {
    var path = window.location.pathname.replace(/\/$/, '');
    if (path !== '/faq') return;

    window.scrollTo(0, 0);
    scrollToHash('#faq', 10);

    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '/#faq');
    }
  }

  function initFaqAccordion() {
    var items = document.querySelectorAll('.faq-item');

    function setOpenState(item, isOpen) {
      var trigger = item.querySelector('.faq-item__trigger');
      var panel = item.querySelector('.faq-item__panel');
      if (!trigger || !panel) return;

      item.classList.toggle('is-open', isOpen);
      trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      panel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    }

    function closeAll() {
      items.forEach(function (item) {
        setOpenState(item, false);
      });
    }

    items.forEach(function (item) {
      var trigger = item.querySelector('.faq-item__trigger');
      if (!trigger) return;

      trigger.addEventListener('click', function () {
        var isOpen = item.classList.contains('is-open');
        closeAll();
        if (!isOpen) {
          setOpenState(item, true);
        }
      });
    });
  }

  function init() {
    initExternalLinks();
    handleScroll();
    window.addEventListener('scroll', queueScroll, { passive: true });
    initMobileBooking();
    initMap();
    initMenu();
    initStaggerReveal();
    initHeroReveal();
    initScrollReveal();
    initActiveNav();
    initSmoothAnchor();
    initHashScroll();
    initFaqPathScroll();
    initFaqAccordion();

    window.addEventListener('hashchange', function () {
      scrollToHash(window.location.hash, 3);
    });

  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
