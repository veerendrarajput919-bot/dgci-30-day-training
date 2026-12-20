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


form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const name = document.getElementById('name');
  const phone = document.getElementById('phone');
  const open = document.getElementById('open');
  const consent = document.getElementById('consent');
  const when = document.getElementById('when');
  const digits = phone.value.replace(/\D/g, '').replace(/^91/, '');

  const checks = [
    [name, name.value.trim().length < 2],
    [phone, digits.length < 10 || digits.length > 15],
    [open, !open.value],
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

  const payload = {
    name: name.value.trim(),
    phone: phone.value.trim(),
    city: document.getElementById('city').value.trim(),
    breed: document.getElementById('breed').value.trim(),
    age: document.getElementById('age').value.trim(),
    help: document.getElementById('help').value.trim(),
    open: open.value,
    when: when.value,
    consent: consent.checked,
  };

  const submitButton = form.querySelector('button[type="submit"]');
  const originalButtonHTML = submitButton.innerHTML;

  submitButton.disabled = true;
  submitButton.textContent = 'Sending...';

  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Unable to submit enquiry.');
    }

    form.hidden = true;
    thanks.textContent = 'Thank you! Your enquiry has been submitted successfully. Our team will contact you soon.';
    thanks.hidden = false;

  } catch (error) {
    console.error('Form submission error:', error);

    thanks.textContent = error.message || 'Something went wrong. Please try again.';
    thanks.hidden = false;

    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonHTML;
  }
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
