/* ============================================================
   ZITOUN — Premium Moroccan Restaurant
   assets/main.js  |  Shopify Liquid version
   Configuration is read from data-* attributes set by Liquid
   in sections/booking.liquid — no hardcoded secrets here.
   ============================================================ */

/* ================================================================
   1. NAVBAR — shrink on scroll + active link highlighting
   ================================================================ */
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);

    let current = '';
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 120) current = section.id;
    });
    navLinks.forEach(link => {
      link.style.color = link.dataset.section === current ? 'var(--gold)' : '';
    });
  }, { passive: true });
})();

/* ================================================================
   2. MOBILE NAV DRAWER
   ================================================================ */
(function initMobileNav() {
  const toggle  = document.getElementById('menu-toggle');
  const nav     = document.getElementById('mobile-nav');
  const overlay = document.getElementById('mobile-overlay');
  if (!toggle || !nav || !overlay) return;

  const openNav  = () => { toggle.classList.add('open'); nav.classList.add('open'); overlay.classList.add('open'); document.body.style.overflow = 'hidden'; toggle.setAttribute('aria-expanded', 'true'); nav.setAttribute('aria-hidden', 'false'); };
  const closeNav = () => { toggle.classList.remove('open'); nav.classList.remove('open'); overlay.classList.remove('open'); document.body.style.overflow = ''; toggle.setAttribute('aria-expanded', 'false'); nav.setAttribute('aria-hidden', 'true'); };

  toggle.addEventListener('click', () => nav.classList.contains('open') ? closeNav() : openNav());
  overlay.addEventListener('click', closeNav);
  document.querySelectorAll('#mobile-nav a').forEach(a => a.addEventListener('click', closeNav));

  // Close on Escape key
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) closeNav(); });
})();

/* ================================================================
   3. HERO BACKGROUND — entrance animation + subtle parallax
   ================================================================ */
(function initHero() {
  const bg = document.getElementById('hero-bg');
  if (!bg) return;
  window.addEventListener('load', () => bg.classList.add('loaded'));
  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight) {
      bg.style.transform = `scale(1) translateY(${window.scrollY * 0.25}px)`;
    }
  }, { passive: true });
})();

/* ================================================================
   4. MENU TABS — category switcher
   ================================================================ */
(function initMenuTabs() {
  const tabs       = document.querySelectorAll('.menu-tab');
  const categories = document.querySelectorAll('.menu-category');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      categories.forEach(c => c.classList.remove('active'));

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const activeCategory = document.getElementById(`menu-${target}`);
      if (activeCategory) {
        activeCategory.classList.add('active');
        activeCategory.querySelectorAll('.reveal').forEach(el => {
          el.classList.remove('visible');
          requestAnimationFrame(() => el.classList.add('visible'));
        });
      }
    });
  });
})();

/* ================================================================
   5. REVEAL ON SCROLL — IntersectionObserver
   ================================================================ */
(function initReveal() {
  const observer = new IntersectionObserver(
    entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }),
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

/* ================================================================
   6. RESERVATION FORM — WhatsApp redirect + EmailJS confirmation
   ================================================================ */
(function initReservationForm() {
  const form   = document.getElementById('reservation-form');
  const status = document.getElementById('booking-status');
  if (!form || !status) return;

  /* ── Read config from data attributes (set by Liquid in booking.liquid) ─ */
  const WHATSAPP_NUMBER    = form.dataset.whatsapp        || '212616226157';
  const EMAILJS_SERVICE_ID  = form.dataset.emailjsService  || '';
  const EMAILJS_TEMPLATE_ID = form.dataset.emailjsTemplate || '';
  const EMAILJS_PUBLIC_KEY  = form.dataset.emailjsKey      || '';

  /* ── Initialise EmailJS if credentials are present ───────────────────── */
  if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY) {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    /* Collect form data */
    const data = {
      name:   form.querySelector('#f-name').value.trim(),
      email:  form.querySelector('#f-email').value.trim(),
      phone:  form.querySelector('#f-phone').value.trim(),
      date:   form.querySelector('#f-date').value,
      time:   form.querySelector('#f-time').value,
      guests: form.querySelector('#f-guests').value,
    };

    /* Basic validation */
    if (!data.name || !data.email || !data.phone || !data.date || !data.time || !data.guests) {
      showStatus('error', 'Please fill in all required fields.');
      return;
    }

    /* Human-readable date */
    const prettyDate = new Date(data.date).toLocaleDateString('en-GB', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    /* ── ACTION 1 : WhatsApp redirect ──────────────────────────────────── */
    const waMessage = encodeURIComponent(
      `🌿 *New Reservation — Zitoun Restaurant*\n\n` +
      `👤 *Name:*   ${data.name}\n` +
      `📧 *Email:*  ${data.email}\n` +
      `📞 *Phone:*  ${data.phone}\n` +
      `📅 *Date:*   ${prettyDate}\n` +
      `🕐 *Time:*   ${data.time}\n` +
      `👥 *Guests:* ${data.guests}\n\n` +
      `_Sent via Zitoun online booking form_`
    );

    window.open(`https://wa.me/${WHATSAPP_NUMBER}/?text=${waMessage}`, '_blank', 'noopener,noreferrer');

    /* ── ACTION 2 : EmailJS — confirmation to client ───────────────────── */
    /*
      EmailJS template variables:
        {{to_name}}   → guest's full name
        {{to_email}}  → guest's email  (set as "To Email" in your template)
        {{date}}      → human-readable reservation date
        {{time}}      → reservation time
        {{guests}}    → number of guests
        {{phone}}     → guest's phone number
    */
    if (typeof emailjs !== 'undefined' && EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID) {
      try {
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
          to_name:  data.name,
          to_email: data.email,
          date:     prettyDate,
          time:     data.time,
          guests:   data.guests,
          phone:    data.phone,
        });
        showStatus('success',
          `Thank you, ${data.name}! Your reservation for ${prettyDate} at ${data.time} ` +
          `is confirmed. A confirmation email has been sent to ${data.email}.`
        );
      } catch (err) {
        console.error('EmailJS error:', err);
        showStatus('success',
          `Thank you, ${data.name}! Your WhatsApp reservation has been sent. ` +
          `(Email confirmation unavailable right now.)`
        );
      }
    } else {
      showStatus('success',
        `Thank you, ${data.name}! Your reservation for ${prettyDate} at ${data.time} ` +
        `has been sent via WhatsApp. We will confirm shortly!`
      );
    }

    form.reset();
  });

  function showStatus(type, message) {
    status.className = type;
    status.textContent = message;
    status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => { status.className = ''; status.textContent = ''; }, 9000);
  }
})();

/* ================================================================
   7. SMOOTH SCROLL — anchor links
   ================================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ================================================================
   8. DATE PICKER — set minimum date to today
   ================================================================ */
(function setMinDate() {
  const datePicker = document.getElementById('f-date');
  if (datePicker) datePicker.setAttribute('min', new Date().toISOString().split('T')[0]);
})();

/* ================================================================
   9. COUNTER ANIMATION — About section stats
   ================================================================ */
(function initCounters() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el       = entry.target;
      const target   = parseInt(el.dataset.count, 10);
      const suffix   = el.dataset.suffix || '';
      const duration = 1600;
      const step     = Math.ceil(target / (duration / 16));
      let   current  = 0;
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = current.toLocaleString() + suffix;
        if (current >= target) clearInterval(timer);
      }, 16);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-count]').forEach(el => observer.observe(el));
})();
