/* ==========================================================================
   MAX FUN – Planeta Zabawy Interactive Homepage Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. ATTRACTIONS CAROUSEL (All 6 Real MaxFun Zones + Real Photos)
     ------------------------------------------------------------------------ */
  const attractions = [
    {
      title: 'Strefa Automatów i VR',
      desc: 'Automaty na żetony w cenie biletu oraz futurystyczne stanowiska VR, Drop VR i Motor VR 360°.',
      badge: 'Automaty w cenie',
      img: 'assets/photos/strefa-vr.webp'
    },
    {
      title: 'Strefa Bawialni',
      desc: 'Kolorowe neonowe zjeżdżalnie, wielopoziomowe labirynty, małpi gaj i baseny z piłeczkami.',
      badge: 'Bilet całodzienny',
      img: 'assets/photos/strefa-bawialni.webp'
    },
    {
      title: 'Strefa Trampolin',
      desc: 'Skoki bez końca, strefa Meltdown, kosze do wsadów i aktywna zabawa dla małych i dużych.',
      badge: 'Dla małych i dużych',
      img: 'assets/photos/strefa-trampolin-atrakcje.webp'
    },
    {
      title: 'Strefa Gokartów',
      desc: 'Nowoczesne elektryczne gokarty na oświetlonym neonami torze pełnym zakrętów.',
      badge: '6 zł / 5 min',
      img: 'assets/photos/tor-dla-gokartow.webp'
    },
    {
      title: 'Max Fun Cafe',
      desc: 'Przytulna kawiarnia z kolorowymi fotelami, aromatyczną kawą i przekąskami dla całej rodziny.',
      badge: 'Relaks dla rodziców',
      img: 'assets/photos/max-fun-cafe-1.webp'
    },
    {
      title: 'Strefa Bilard & Dart',
      desc: 'Nowoczesne stoły bilardowe i elektroniczne tarcze do darta — idealne dla starszaków i rodziców.',
      badge: 'Dla starszaków',
      img: 'assets/photos/strefa-bilarddart-1.webp'
    }
  ];

  // Start with index 1 highlighted in the 2nd visible slot (matching KidCamp's iconic asymmetric highlight!)
  let activeAttrIdx = 1;
  const trackEl = document.getElementById('activitiesTrack');
  const dotsEl = document.getElementById('activitiesDots');
  const prevActBtn = document.getElementById('actPrevBtn');
  const nextActBtn = document.getElementById('actNextBtn');

  function getVisibleCount() {
    if (window.innerWidth <= 580) return 1;
    if (window.innerWidth <= 960) return 2;
    return 4;
  }

  function renderActivities() {
    if (!trackEl || !dotsEl) return;
    const count = getVisibleCount();
    const total = attractions.length;

    // On 4-card desktop, put active card in slot 1 (2nd card from left) just like the KidCamp reference!
    const offset = count === 4 ? -1 : 0;
    const indices = [];
    for (let i = 0; i < count; i++) {
      indices.push((activeAttrIdx + offset + i + total) % total);
    }

    trackEl.innerHTML = indices
      .map((idx) => {
        const item = attractions[idx];
        const isActive = idx === activeAttrIdx;
        return `
          <article class="activity-card ${isActive ? 'is-active' : ''}" data-idx="${idx}" tabindex="0" role="button" aria-pressed="${isActive}">
            <div class="activity-thumb">
              <img src="${item.img}" alt="${item.title}" loading="lazy" />
            </div>
            <h3 class="activity-title">${item.title}</h3>
            <p class="activity-desc">${item.desc}</p>
          </article>
        `;
      })
      .join('');

    dotsEl.innerHTML = attractions
      .map(
        (item, idx) =>
          `<button type="button" class="carousel-dot ${idx === activeAttrIdx ? 'is-active' : ''}" data-idx="${idx}" aria-label="${item.title}"></button>`
      )
      .join('');

    trackEl.querySelectorAll('.activity-card').forEach((card) => {
      card.addEventListener('click', () => {
        activeAttrIdx = Number(card.dataset.idx);
        renderActivities();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activeAttrIdx = Number(card.dataset.idx);
          renderActivities();
        }
      });
    });

    dotsEl.querySelectorAll('.carousel-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        activeAttrIdx = Number(dot.dataset.idx);
        renderActivities();
      });
    });
  }

  prevActBtn?.addEventListener('click', () => {
    activeAttrIdx = (activeAttrIdx - 1 + attractions.length) % attractions.length;
    renderActivities();
  });

  nextActBtn?.addEventListener('click', () => {
    activeAttrIdx = (activeAttrIdx + 1) % attractions.length;
    renderActivities();
  });

  window.addEventListener('resize', renderActivities);
  renderActivities();

  /* ------------------------------------------------------------------------
     2. UNIVERSAL LIGHTBOX ZOOM (Clickable Galleries & Event Posters)
     ------------------------------------------------------------------------ */
  const lbTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  if (lbTriggers.length > 0) {
    const lbEl = document.createElement('div');
    lbEl.id = 'mfLightbox';
    lbEl.className = 'mf-lightbox';
    lbEl.setAttribute('hidden', '');
    lbEl.setAttribute('role', 'dialog');
    lbEl.setAttribute('aria-modal', 'true');
    lbEl.setAttribute('aria-label', 'Powiększone zdjęcie');
    lbEl.innerHTML = `
      <div class="mf-lightbox-backdrop" data-lb-close></div>
      <div class="mf-lightbox-dialog">
        <button type="button" class="mf-lightbox-close" data-lb-close aria-label="Zamknij podgląd">&times;</button>
        <button type="button" class="mf-lightbox-nav mf-lightbox-prev" aria-label="Poprzednie zdjęcie">&lsaquo;</button>
        <figure class="mf-lightbox-figure">
          <img id="mfLightboxImg" src="" alt="" />
          <figcaption id="mfLightboxCaption"></figcaption>
        </figure>
        <button type="button" class="mf-lightbox-nav mf-lightbox-next" aria-label="Następne zdjęcie">&rsaquo;</button>
      </div>
    `;
    document.body.appendChild(lbEl);

    const lbImg = document.getElementById('mfLightboxImg');
    const lbCap = document.getElementById('mfLightboxCaption');
    const lbPrev = lbEl.querySelector('.mf-lightbox-prev');
    const lbNext = lbEl.querySelector('.mf-lightbox-next');
    let activeGroup = [];
    let activeIdx = 0;

    function renderLightboxFrame() {
      const item = activeGroup[activeIdx];
      if (!item) return;
      const src = item.dataset.lightboxSrc;
      const caption = item.dataset.lightboxCaption || item.querySelector('img')?.alt || '';
      lbImg.src = src;
      lbImg.alt = caption;
      lbCap.textContent = caption;
      lbCap.hidden = !caption;
      const showNav = activeGroup.length > 1;
      lbPrev.hidden = !showNav;
      lbNext.hidden = !showNav;
    }

    function closeLightbox() {
      lbEl.setAttribute('hidden', '');
      document.body.classList.remove('lightbox-open');
    }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-lightbox-src]');
      if (!trigger) return;
      e.preventDefault();
      const groupName = trigger.dataset.lightboxGroup;
      activeGroup = groupName
        ? Array.from(document.querySelectorAll(`[data-lightbox-src][data-lightbox-group="${groupName}"]`))
        : [trigger];
      activeIdx = Math.max(0, activeGroup.indexOf(trigger));
      renderLightboxFrame();
      lbEl.removeAttribute('hidden');
      document.body.classList.add('lightbox-open');
    });

    lbEl.querySelectorAll('[data-lb-close]').forEach((btn) => {
      btn.addEventListener('click', closeLightbox);
    });
    lbPrev?.addEventListener('click', () => {
      if (activeGroup.length <= 1) return;
      activeIdx = (activeIdx - 1 + activeGroup.length) % activeGroup.length;
      renderLightboxFrame();
    });
    lbNext?.addEventListener('click', () => {
      if (activeGroup.length <= 1) return;
      activeIdx = (activeIdx + 1) % activeGroup.length;
      renderLightboxFrame();
    });
    document.addEventListener('keydown', (e) => {
      if (lbEl.hasAttribute('hidden')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') lbPrev?.click();
      else if (e.key === 'ArrowRight') lbNext?.click();
    });
  }

  /* ------------------------------------------------------------------------
     3. COLLAPSIBLE PANELS (Clean Compact Mobile & Expandable Lists)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-fold-toggle]').forEach((btn) => {
    const targetSel = btn.dataset.foldToggle;
    const panel = targetSel ? document.querySelector(targetSel) : null;
    if (!panel) return;

    const labelClosed = btn.dataset.labelClosed || btn.textContent.trim();
    const labelOpen = btn.dataset.labelOpen || 'Zwiń sekcję';

    btn.addEventListener('click', () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !isExpanded;
      btn.setAttribute('aria-expanded', String(nextExpanded));
      btn.classList.toggle('is-open', nextExpanded);
      panel.classList.toggle('is-open', nextExpanded);
      panel.classList.toggle('is-collapsed', !nextExpanded);
      btn.textContent = nextExpanded ? labelOpen : labelClosed;
    });
  });

  /* ------------------------------------------------------------------------
     4. CLOUD TESTIMONIALS (Pair Carousel Matching KidCamp Clouds)
     ------------------------------------------------------------------------ */
  const testimonialPairs = [
    [
      {
        name: 'KAROLINA M.',
        initials: 'KM',
        color: 'linear-gradient(135deg, #ed1a85, #8e188c)',
        text: '„Najnowocześniejsza sala zabaw w Olsztynie! Córka zachwycona trampolinami i gokartami, a my mogliśmy spokojnie napić się kawy w Max Fun Cafe. Super, że 2 opiekunów wchodzi za darmo!”'
      },
      {
        name: 'TOMASZ K.',
        initials: 'TK',
        color: 'linear-gradient(135deg, #279be9, #2f3f8c)',
        text: '„Organizowaliśmy tu urodziny syna i wszystko było dopięte na ostatni guzik. Automaty w cenie biletu robią ogromną różnicę, a strefa VR i bilard sprawiły, że starsze dzieci też się nie nudziły.”'
      }
    ],
    [
      {
        name: 'ANNA W.',
        initials: 'AW',
        color: 'linear-gradient(135deg, #f5a800, #ed1a85)',
        text: '„Świetny klimat, bardzo czysto i bezpiecznie! Zjeżdżalnie z neonami wyglądają kosmicznie, a obsługa zawsze pomocna i uśmiechnięta. Zniżka z Kartą Dużej Rodziny to dodatkowy plus.”'
      },
      {
        name: 'MICHAŁ P.',
        initials: 'MP',
        color: 'linear-gradient(135deg, #31cdcf, #2568c7)',
        text: '„Bilet całodzienny za 45 zł w tygodniu to rewelacyjna oferta. Dzieciaki spędziły tu ponad 4 godziny i jeszcze nie chciały wracać do domu. Na pewno wrócimy na Warsztaty Mikołajkowe!”'
      }
    ]
  ];

  let testPage = 0;
  const testGrid = document.getElementById('testimonialsGrid');
  const testDots = document.getElementById('testimonialDots');

  const sunSvg = `
    <svg class="cloud-sun-rays" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="14" fill="none" stroke="#ffe566" stroke-width="3.5"/>
      <g stroke="#ffe566" stroke-width="3.2" stroke-linecap="round">
        <line x1="32" y1="6" x2="32" y2="13"/>
        <line x1="32" y1="51" x2="32" y2="58"/>
        <line x1="6" y1="32" x2="13" y2="32"/>
        <line x1="51" y1="32" x2="58" y2="32"/>
        <line x1="13.6" y1="13.6" x2="18.5" y2="18.5"/>
        <line x1="45.5" y1="45.5" x2="50.4" y2="50.4"/>
        <line x1="50.4" y1="13.6" x2="45.5" y2="18.5"/>
        <line x1="18.5" y1="45.5" x2="13.6" y2="50.4"/>
      </g>
    </svg>
  `;

  function renderTestimonials() {
    if (!testGrid || !testDots) return;
    const pair = testimonialPairs[testPage];
    testGrid.innerHTML = pair
      .map(
        (item, idx) => `
          <article class="cloud-card">
            <span class="cloud-top-puff" aria-hidden="true"></span>
            <div class="cloud-avatar-wrap">
              ${idx === 0 ? sunSvg : ''}
              <div class="cloud-avatar" style="background: ${item.color}">${item.initials}</div>
            </div>
            <span class="cloud-quote-mark" aria-hidden="true">&ldquo;</span>
            <h3 class="cloud-author">${item.name}</h3>
            <div class="cloud-stars" aria-label="Ocena 5 na 5 gwiazdek">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
            <p class="cloud-text">${item.text}</p>
          </article>
        `
      )
      .join('');

    testDots.innerHTML = testimonialPairs
      .map(
        (_, i) =>
          `<button type="button" class="t-dot ${i === testPage ? 'is-active' : ''}" data-page="${i}" aria-label="Strona opinii ${i + 1}"></button>`
      )
      .join('');

    testDots.querySelectorAll('.t-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        testPage = Number(dot.dataset.page);
        renderTestimonials();
      });
    });
  }

  renderTestimonials();

  /* ------------------------------------------------------------------------
     5. HEADER NAV & FULL-SCREEN MOBILE MENU
     ------------------------------------------------------------------------ */
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');
  const navLinks = document.querySelectorAll('.nav-link');

  function setMobileMenu(open) {
    if (!mainNav || !mobileBtn) return;
    mainNav.classList.toggle('is-open', open);
    mobileBtn.classList.toggle('is-open', open);
    mobileBtn.setAttribute('aria-expanded', String(open));
    mobileBtn.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    document.body.classList.toggle('menu-open', open);
  }

  mobileBtn?.addEventListener('click', () => {
    setMobileMenu(!mainNav?.classList.contains('is-open'));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });

  document.querySelectorAll('.nav-dropdown-menu a').forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainNav?.classList.contains('is-open')) {
      setMobileMenu(false);
    }
  });

  // Mobile & click toggle for Oferta dropdown
  const dropdownTrigger = document.querySelector('.nav-dropdown-trigger');
  const dropdownParent = document.querySelector('.nav-dropdown');
  dropdownTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = dropdownParent.classList.toggle('is-open');
    dropdownTrigger.setAttribute('aria-expanded', String(isOpen));
  });
  document.addEventListener('click', () => {
    dropdownParent?.classList.remove('is-open');
    dropdownTrigger?.setAttribute('aria-expanded', 'false');
  });

  // Active nav highlight on scroll (only on homepage where sections exist)
  const isHomePage = window.location.pathname.endsWith('/') || window.location.pathname.endsWith('index.html');
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  if (isHomePage && sections.length > 0) {
    window.addEventListener(
      'scroll',
      () => {
        const scrollY = window.scrollY + 130;
        let current = 'start';
        sections.forEach((sec) => {
          if (scrollY >= sec.offsetTop) current = sec.id;
        });
        navLinks.forEach((link) => {
          const href = link.getAttribute('href');
          if (href && href.startsWith('#')) {
            link.classList.toggle('active', href === `#${current}`);
          }
        });
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     5. CONTACT FORM INTERACTION
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('cfName').value.trim();
    const email = document.getElementById('cfEmail').value.trim();
    const msg = document.getElementById('cfMessage').value.trim();

    if (!name || !email || !msg) {
      formStatus.textContent = 'Uzupełnij proszę wszystkie pola formularza.';
      return;
    }

    formStatus.textContent = `Dziękujemy, ${name}! Twoja wiadomość do Max Fun Olsztyn została przygotowana.`;
    contactForm.reset();
  });
});
