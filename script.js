const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets = document.querySelectorAll(
  '.intro, .need, .method-photo, .method-copy, .stage, .handover, .proof article, .faq details, .form'
);

revealTargets.forEach((element) => element.classList.add('reveal'));

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('reveal-ready');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px',
  });

  revealTargets.forEach((element) => revealObserver.observe(element));
}

const faqItems = document.querySelectorAll('.faq details');
faqItems.forEach((item) => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    }
  });
});

const form = document.getElementById('dogEnquiryForm');
const thanks = document.getElementById('thanks');

const setBad = (element, bad) => {
  element.classList.toggle('invalid', bad);
  const field = element.closest('.field');
  if (field) field.classList.toggle('bad', bad);
};

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = document.getElementById('name');
  const mobile = document.getElementById('mobile');
  const residential = document.getElementById('residential');
  const consent = document.getElementById('consent');
  const digits = mobile.value.replace(/\D/g, '').replace(/^91/, '');

  const checks = [
    [name, name.value.trim().length < 2],
    [mobile, digits.length < 10 || digits.length > 15],
    [residential, !residential.value],
  ];

  let valid = true;
  checks.forEach(([element, bad]) => {
    setBad(element, bad);
    if (bad) valid = false;
  });

  if (!valid) {
    form.querySelector('.invalid')?.focus();
    return;
  }

  if (!consent.checked) {
    consent.focus();
    return;
  }

  const getValue = (id) => document.getElementById(id)?.value.trim() || 'Not provided';
  const message = [
    'NEW DOG TRAINING ENQUIRY',
    '',
    `Name: ${getValue('name')}`,
    `Customer Mobile: ${getValue('mobile')}`,
    `City: ${getValue('city')}`,
    '',
    'Dog Details:',
    `Breed: ${getValue('breed')}`,
    `Age: ${getValue('age')}`,
    '',
    'Training Requirements:',
    getValue('concerns'),
    '',
    `Residential Training: ${getValue('residential')}`,
    `Training Timeline: ${getValue('timeline')}`,
    '',
    'Contact Consent: Yes',
    'Source: Dog Guru Website',
  ].join('\n');

  const whatsappNumber = '918871182688';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  form.hidden = true;
  thanks.hidden = false;
});

form.querySelectorAll('input, select, textarea').forEach((element) => {
  element.addEventListener('input', () => setBad(element, false));
});

const sticky = document.getElementById('sticky');
const contact = document.getElementById('contact');
if ('IntersectionObserver' in window && sticky) {
  const observer = new IntersectionObserver(([entry]) => {
    sticky.classList.toggle('hidden', entry.isIntersecting);
  }, { threshold: 0.02 });
  observer.observe(contact);
}
