const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Scroll reveals: content fades and rises in as it enters the screen ----
const REVEAL_TARGETS = [
  '.hero-copy > *', '.hero-footer',
  '.section-heading > *', '.service', '.approach-layout > div', '.steps li', '.contact > div', '#enquiry',
  '.page-hero .shell > *', '.detail-layout > *', '.check-list li', '.cta-band .shell > *',
  '.related > .eyebrow', '.related > h2', '.related-grid a', '.card',
].join(',');
const revealEls = reduceMotion || !('IntersectionObserver' in window) ? [] : [...document.querySelectorAll(REVEAL_TARGETS)];
revealEls.forEach((el) => el.classList.add('reveal')); // hidden behind the loader, so nothing flickers

let revealsStarted = false;
const startReveals = () => {
  if (revealsStarted || !revealEls.length) return;
  revealsStarted = true;

  // Elements that appear together come in one after another.
  const reveal = (el, i) => {
    const delay = Math.min(i, 5) * 90;
    el.style.setProperty('--reveal-delay', `${delay}ms`);
    el.classList.add('is-visible');
    // Afterwards, hand the element back to its normal hover transitions.
    setTimeout(() => {
      el.classList.remove('reveal', 'is-visible');
      el.style.removeProperty('--reveal-delay');
    }, delay + 900);
  };

  // Everything already on screen when the page opens comes in straight away...
  const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0; };
  const [visibleNow, later] = [revealEls.filter(onScreen), revealEls.filter((el) => !onScreen(el))];
  visibleNow.forEach(reveal);

  // ...the rest as it scrolls into view.
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry, i) => {
      observer.unobserve(entry.target);
      reveal(entry.target, i);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  later.forEach((el) => observer.observe(el));
};

const pageReady = () => {
  root.classList.add('is-ready'); // starts the hero photo entrance
  startReveals();
};

// ---- Header gets a soft shadow once the page scrolls ----
const header = document.querySelector('.site-header');
if (header) {
  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
}

const loader = document.querySelector('.loader');
if (!loader) pageReady();

if (loader) {
  const hideLoader = () => {
    loader.classList.add('is-hidden');
    pageReady();
  };

  // Keep it brief: hide once the page's fonts are ready, and never later than 0.4s.
  // Images keep loading in the background. (The <head> has a backup in case this script fails.)
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((resolve) => { setTimeout(resolve, 400); })]).then(hideLoader);

  // Coming back with the browser's Back button restores the page from cache: hide it again.
  window.addEventListener('pageshow', (event) => { if (event.persisted) hideLoader(); });

  // Show the loader when leaving for another page on this site.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;

    let url;
    try { url = new URL(link.href, window.location.href); } catch { return; }
    if (url.protocol !== window.location.protocol || url.host !== window.location.host) return; // external, mailto:
    if (url.pathname === window.location.pathname && url.search === window.location.search) return; // same-page anchor

    event.preventDefault();
    loader.classList.remove('is-hidden');
    setTimeout(() => { window.location.href = url.href; }, 150);
  });
}

const form = document.querySelector('#enquiry');

if (form) {
  const status = document.querySelector('#form-status');
  const emailLink = document.querySelector('.email-link');
  const serviceField = form.elements.service;
  const selectService = (value) => {
    if ([...serviceField.options].some((option) => option.value === value)) serviceField.value = value;
  };

  form.hidden = false;

  // Service pages link here as index.html?service=...#contact
  const preset = new URLSearchParams(window.location.search).get('service');
  if (preset) selectService(preset);

  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => selectService(link.dataset.service));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const name = data.get('name').trim();
    const email = data.get('email').trim();
    const service = data.get('service');
    const message = data.get('message').trim();

    if (!name || !message) {
      status.textContent = 'Please enter your name and a short project description.';
      form.elements[name ? 'message' : 'name'].focus();
      return;
    }

    const subject = service ? `Project enquiry · ${service}` : 'Project enquiry';
    const body = [
      'Hi JN Company,',
      '',
      ...(service ? [`Interested in: ${service}`, ''] : []),
      message,
      '',
      name,
      email,
    ].join('\r\n');

    status.textContent = 'Send the draft from your email app. If it didn’t open, use the email address on this page.';
    window.location.href = `${emailLink.href}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
