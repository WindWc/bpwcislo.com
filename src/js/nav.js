// ─── NAV ──────────────────────────────────────────────────
(function() {
  // Sticky nav scroll state + active link tracking
  const siteNav = document.querySelector('.site-nav');
  // Links are written "/#work" (so they also work from /blog and /uses), so match on the hash.
  const navLinks = document.querySelectorAll('.nav-links a[href*="#"]');

  // Mobile hamburger menu
  const hamburger = document.getElementById('navHamburger');
  const navList = document.getElementById('navLinks');
  if (hamburger && navList) {
    hamburger.addEventListener('click', function() {
      var isOpen = navList.classList.toggle('mobile-open');
      hamburger.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', isOpen);
    });
    navLinks.forEach(function(link) {
      link.addEventListener('click', function() {
        navList.classList.remove('mobile-open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && navList.classList.contains('mobile-open')) {
        navList.classList.remove('mobile-open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
    function closeMobileMenu() {
      navList.classList.remove('mobile-open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
    document.addEventListener('click', function(e) {
      if (!navList.classList.contains('mobile-open')) return;
      if (navList.contains(e.target) || hamburger.contains(e.target)) return;
      closeMobileMenu();
    });
    // Close on user-initiated scroll gestures only — touchmove (mobile
    // drag) and wheel (desktop). Plain scroll events also fire from iOS
    // momentum scrolling and from anchor-link navigation, which would
    // close the menu unexpectedly.
    function onScrollGesture() {
      if (!navList.classList.contains('mobile-open')) return;
      closeMobileMenu();
    }
    window.addEventListener('touchmove', onScrollGesture, { passive: true });
    window.addEventListener('wheel', onScrollGesture, { passive: true });
  }

  const navSections = Array.from(navLinks).map(link =>
    document.getElementById(link.hash.slice(1))
  ).filter(Boolean);

  function updateNav() {
    siteNav.classList.toggle('scrolled', window.scrollY > 20);

    let currentId = '';
    for (const section of navSections) {
      if (section.getBoundingClientRect().top <= 100) {
        currentId = section.id;
      }
    }
    // At the very bottom, the last section (Contact) may never reach the top — select it anyway.
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom && navSections.length) currentId = navSections[navSections.length - 1].id;
    navLinks.forEach(link => {
      const isActive = currentId !== '' && link.hash === `#${currentId}`;
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();
})();
