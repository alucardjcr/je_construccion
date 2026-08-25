// JE Construcción — comportamiento del sitio

document.addEventListener('DOMContentLoaded', function () {

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Entrada de página ----------
  requestAnimationFrame(function () {
    document.body.classList.add('is-loaded');
  });

  // ---------- Barra de progreso de scroll ----------
  var scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    if (!scrollProgress) return;
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  }

  // ---------- Navbar: fondo al hacer scroll + link activo ----------
  var navbarEl = document.querySelector('.je-navbar');
  function updateNavbarState() {
    if (!navbarEl) return;
    if ((window.scrollY || document.documentElement.scrollTop) > 40) {
      navbarEl.classList.add('is-scrolled');
    } else {
      navbarEl.classList.remove('is-scrolled');
    }
  }

  var sectionIds = ['inicio', 'servicios', 'proceso', 'galeria', 'clientes', 'contacto'];
  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var navLinksByHash = {};
  document.querySelectorAll('.je-navbar .nav-link[href^="#"]').forEach(function (link) {
    navLinksByHash[link.getAttribute('href')] = link;
  });

  if (sections.length && 'IntersectionObserver' in window) {
    var navSpy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var link = navLinksByHash['#' + entry.target.id];
        if (!link) return;
        Object.keys(navLinksByHash).forEach(function (hash) {
          navLinksByHash[hash].classList.remove('is-active');
        });
        link.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (section) { navSpy.observe(section); });
  }

  // ---------- Botón volver arriba ----------
  var backToTop = document.getElementById('backToTop');
  function updateBackToTop() {
    if (!backToTop) return;
    if ((window.scrollY || document.documentElement.scrollTop) > 560) {
      backToTop.classList.add('is-visible');
    } else {
      backToTop.classList.remove('is-visible');
    }
  }
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  var scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      updateScrollProgress();
      updateNavbarState();
      updateBackToTop();
      scrollTicking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Foco que sigue al cursor en el hero ----------
  var heroEl = document.querySelector('.je-hero');
  if (heroEl && !prefersReducedMotion) {
    heroEl.addEventListener('mouseenter', function () {
      heroEl.classList.add('has-pointer');
    });
    heroEl.addEventListener('mouseleave', function () {
      heroEl.classList.remove('has-pointer');
    });
    heroEl.addEventListener('mousemove', function (e) {
      var rect = heroEl.getBoundingClientRect();
      var mx = ((e.clientX - rect.left) / rect.width) * 100;
      var my = ((e.clientY - rect.top) / rect.height) * 100;
      heroEl.style.setProperty('--mx', mx + '%');
      heroEl.style.setProperty('--my', my + '%');
    });
  }

  // ---------- Revelado de elementos al hacer scroll ----------
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function staggerDelay(el) {
    var siblings = Array.prototype.filter.call(el.parentElement ? el.parentElement.children : [], function (c) {
      return c.classList && c.classList.contains('reveal');
    });
    if (siblings.length > 1) {
      return siblings.indexOf(el) * 90;
    }
    var row = el.closest('.row');
    if (row) {
      var col = el;
      while (col.parentElement && col.parentElement !== row) col = col.parentElement;
      var idx = Array.prototype.indexOf.call(row.children, col);
      return Math.max(idx, 0) * 90;
    }
    return 0;
  }

  if (revealEls.length) {
    revealEls.forEach(function (el) {
      el.style.transitionDelay = staggerDelay(el) + 'ms';
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    }
  }

  // ---------- Carrusel del hero ----------
  var heroCarouselEl = document.getElementById('heroCarousel');
  if (heroCarouselEl) {
    new bootstrap.Carousel(heroCarouselEl, {
      interval: 4200,
      ride: 'carousel',
      pause: 'hover',
      touch: true,
      wrap: true
    });
  }

  // ---------- Cierra el menú móvil al hacer clic en un link ----------
  var navLinks = document.querySelectorAll('#navMain .nav-link');
  var navMainEl = document.getElementById('navMain');
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (navMainEl.classList.contains('show')) {
        var collapse = bootstrap.Collapse.getOrCreateInstance(navMainEl);
        collapse.hide();
      }
    });
  });

  // ---------- Contadores animados (números del hero) ----------
  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count-to'), 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';

    if (prefersReducedMotion || isNaN(target)) {
      el.textContent = prefix + target + suffix;
      return;
    }

    var duration = 1500;
    var startTime = null;

    function step(timestamp) {
      if (startTime === null) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = easeOutExpo(progress);
      var current = Math.round(eased * target);
      el.textContent = prefix + current + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = prefix + target + suffix;
      }
    }
    window.requestAnimationFrame(step);
  }

  var statsContainer = document.getElementById('heroStats');
  if (statsContainer) {
    var counterEls = statsContainer.querySelectorAll('[data-count-to]');
    var hasAnimated = false;

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !hasAnimated) {
            hasAnimated = true;
            counterEls.forEach(animateCounter);
            observer.disconnect();
          }
        });
      }, { threshold: 0.4 });
      observer.observe(statsContainer);
    } else {
      // Sin soporte de IntersectionObserver: anima directo
      counterEls.forEach(animateCounter);
    }
  }

  // ---------- Contador de caracteres (Cuéntanos tu proyecto) ----------
  var msgTextarea = document.getElementById('msgTextarea');
  var msgCounter = document.getElementById('msgCounter');
  if (msgTextarea && msgCounter) {
    var maxChars = parseInt(msgTextarea.getAttribute('maxlength'), 10) || 1000;

    var updateCounter = function () {
      var length = msgTextarea.value.length;
      msgCounter.textContent = length + ' / ' + maxChars;
      msgCounter.classList.remove('is-near-limit', 'is-at-limit');
      if (length >= maxChars) {
        msgCounter.classList.add('is-at-limit');
      } else if (length >= maxChars * 0.9) {
        msgCounter.classList.add('is-near-limit');
      }
    };

    msgTextarea.addEventListener('input', updateCounter);
    updateCounter();
  }

  // ---------- Select personalizado (Tipo de proyecto) ----------
  var customSelect = document.getElementById('projectTypeSelect');
  if (customSelect) {
    var toggleBtn = customSelect.querySelector('.custom-select-toggle');
    var valueLabel = customSelect.querySelector('.custom-select-value');
    var menu = customSelect.querySelector('.custom-select-menu');
    var hiddenInput = document.getElementById('projectTypeInput');
    var options = Array.prototype.slice.call(menu.querySelectorAll('li'));

    function closeMenu() {
      customSelect.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    function openMenu() {
      customSelect.classList.add('is-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
    }

    toggleBtn.addEventListener('click', function () {
      if (customSelect.classList.contains('is-open')) {
        closeMenu();
      } else {
        openMenu();
        var active = menu.querySelector('.is-active') || options[0];
        if (active) active.focus();
      }
    });

    options.forEach(function (option) {
      option.addEventListener('click', function () {
        options.forEach(function (o) { o.classList.remove('is-active'); });
        option.classList.add('is-active');
        valueLabel.textContent = option.textContent;
        valueLabel.classList.remove('is-placeholder');
        if (hiddenInput) hiddenInput.value = option.textContent;
        closeMenu();
        toggleBtn.focus();
      });
      option.addEventListener('keydown', function (e) {
        var idx = options.indexOf(option);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          var next = options[idx + 1] || options[0];
          next.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          var prev = options[idx - 1] || options[options.length - 1];
          prev.focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          option.click();
        } else if (e.key === 'Escape') {
          closeMenu();
          toggleBtn.focus();
        }
      });
    });

    document.addEventListener('click', function (e) {
      if (!customSelect.contains(e.target)) {
        closeMenu();
      }
    });

    toggleBtn.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

});
