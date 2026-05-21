/* ============================================================
   VOYAGE - Scripts Principales
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── NAVBAR: transparente → sólido al scrollear ─── */
  const navbar = document.querySelector('.navbar');
  const handleNavbarScroll = () => {
    if (window.scrollY > 60) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  };
  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  /* ─── MENÚ HAMBURGUESA ─── */
  const hamburger = document.querySelector('.hamburger');
  const navMenu   = document.querySelector('.nav-menu');
  const closeBtn  = document.querySelector('.close-menu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
    });
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        navMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    }
    // Cerrar al hacer clic en un link
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ─── MARCAR LINK ACTIVO ─── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href.includes(currentPage) || (currentPage === 'index.html' && href === 'index.html'))) {
      link.classList.add('active');
    }
  });

  /* ─── ANIMACIONES SCROLL (Intersection Observer) ─── */
  const animatedEls = document.querySelectorAll('.fade-in, .fade-up, .fade-left, .fade-right, .zoom-in');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // No des-observar para que siempre entre con animación al primer scroll
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  animatedEls.forEach(el => observer.observe(el));

  /* ─── CONTADOR ANIMADO ─── */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => counterObserver.observe(c));
  }

  function animateCounter(el) {
    const target  = parseInt(el.getAttribute('data-count'), 10);
    const suffix  = el.getAttribute('data-suffix') || '';
    const prefix  = el.getAttribute('data-prefix') || '';
    const duration = 1800;
    const step    = 16;
    const increment = target / (duration / step);
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = prefix + Math.floor(current).toLocaleString('es-AR') + suffix;
    }, step);
  }

  /* ─── SMOOTH SCROLL para anclas internas ─── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = navbar ? navbar.offsetHeight + 12 : 70;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ─── FORMULARIO DE BÚSQUEDA ─── */
  const searchForm = document.querySelector('.search-bar');
  if (searchForm) {
    const btnSearch = searchForm.querySelector('.btn-search');
    if (btnSearch) {
      btnSearch.addEventListener('click', () => {
        const dest = searchForm.querySelector('input[type="text"]')?.value.trim();
        if (!dest) {
          searchForm.querySelector('input[type="text"]')?.focus();
          searchForm.querySelector('.search-field')?.classList.add('error-shake');
          setTimeout(() => {
            searchForm.querySelector('.search-field')?.classList.remove('error-shake');
          }, 500);
          return;
        }
        // Redirigir a paquetes con query
        window.location.href = `paquetes.html?destino=${encodeURIComponent(dest)}`;
      });
      // Enter en input
      searchForm.querySelector('input[type="text"]')?.addEventListener('keydown', e => {
        if (e.key === 'Enter') btnSearch.click();
      });
    }
  }

  /* ─── FILTROS DE PAQUETES ─── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const packageCards = document.querySelectorAll('.package-card');

  if (filterBtns.length && packageCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        packageCards.forEach(card => {
          const category = card.dataset.category;
          if (filter === 'todos' || category === filter) {
            card.style.display = '';
            setTimeout(() => card.classList.add('visible'), 50);
          } else {
            card.classList.remove('visible');
            setTimeout(() => card.style.display = 'none', 300);
          }
        });
      });
    });
  }

  /* ─── ORDENAR PAQUETES ─── */
  const sortSelect = document.getElementById('sortSelect');
  const packagesGrid = document.querySelector('.packages-grid');
  if (sortSelect && packagesGrid) {
    sortSelect.addEventListener('change', () => {
      const cards = [...packagesGrid.querySelectorAll('.package-card')];
      const val = sortSelect.value;
      cards.sort((a, b) => {
        if (val === 'precio-asc') return parseFloat(a.dataset.price) - parseFloat(b.dataset.price);
        if (val === 'precio-desc') return parseFloat(b.dataset.price) - parseFloat(a.dataset.price);
        if (val === 'descuento') return parseFloat(b.dataset.discount) - parseFloat(a.dataset.discount);
        return 0;
      });
      cards.forEach(c => packagesGrid.appendChild(c));
    });
  }

  /* ─── PRESELECCIONAR DESTINO desde URL ─── */
  const params = new URLSearchParams(window.location.search);
  const destParam = params.get('destino');
  if (destParam) {
    const searchInput = document.querySelector('.packages-search input');
    if (searchInput) searchInput.value = destParam;
  }

  /* ─── VALIDACIÓN FORMULARIO NEWSLETTER ─── */
  const newsletterForms = document.querySelectorAll('.newsletter-form');
  newsletterForms.forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (!input?.value.includes('@')) {
        input?.focus();
        return;
      }
      const btn = form.querySelector('button');
      const original = btn.textContent;
      btn.textContent = '¡Listo!';
      btn.style.background = '#2ecc71';
      setTimeout(() => {
        btn.textContent = original;
        btn.style.background = '';
        if (input) input.value = '';
      }, 3000);
    });
  });

  /* ─── PARALLAX SUAVE en hero ─── */
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      heroBg.style.transform = `translateY(${scrolled * 0.25}px)`;
    }, { passive: true });
  }

  /* ─── SHAKE animation CSS ─── */
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-6px); }
      40%, 80% { transform: translateX(6px); }
    }
    .error-shake { animation: shake 0.4s ease; }
  `;
  document.head.appendChild(style);

});
