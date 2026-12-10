const form = document.querySelector('#enquiry');
const status = document.querySelector('#form-status');
const emailLink = document.querySelector('.email-link');
const pageNotice = document.querySelector('.page-notice');
let noticeTimer;

document.querySelectorAll('[data-pending-page]').forEach((link) => {
  const showNotice = (event) => {
    event.preventDefault();
    pageNotice.textContent = `${link.textContent.trim()} page coming soon.`;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { pageNotice.textContent = ''; }, 6000);
  };
  link.addEventListener('click', showNotice);
  link.addEventListener('auxclick', (event) => {
    if (event.button === 1) showNotice(event);
  });
});

form.hidden = false;

document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    form.elements.service.value = link.dataset.service;
  });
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
