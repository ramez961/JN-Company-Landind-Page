const loader = document.querySelector('.loader');

if (loader) {
  const hideLoader = () => loader.classList.add('is-hidden');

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
