const ENQUIRY_EMAIL = 'louise@lulworthmanagement.co.uk';
const FORMSPREE_ENDPOINT = '';

document.addEventListener('DOMContentLoaded', () => {
  // Mobile nav toggle
  const b = document.querySelector('.burger');
  const m = document.querySelector('.menu');
  if (b && m) {
    b.addEventListener('click', () => {
      const o = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!o));
      m.classList.toggle('open', !o);
    });
    m.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      b.setAttribute('aria-expanded', 'false');
      m.classList.remove('open');
    }));
  }

  // Reveal on scroll
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.08 });
    els.forEach(e => io.observe(e));
  } else {
    els.forEach(e => e.classList.add('in'));
  }

  // Accordion FAQs
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const panel = item.querySelector('.faq-a');
      const isOpen = item.classList.contains('open');
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = !isOpen ? panel.scrollHeight + 'px' : '0px';
    });
  });

  // Hero quick-start bar -> redirects to requirements.html with query params
  const qf = document.getElementById('quick-start-form');
  if (qf) {
    const today = new Date().toISOString().split('T')[0];
    const qIn = qf.querySelector('[name=checkin]');
    const qOut = qf.querySelector('[name=checkout]');
    if (qIn) qIn.min = today;
    if (qOut) qOut.min = today;
    if (qIn && qOut) {
      qIn.addEventListener('change', () => { if (qIn.value) qOut.min = qIn.value; });
    }
    qf.addEventListener('submit', ev => {
      ev.preventDefault();
      const params = new URLSearchParams();
      ['location', 'checkin', 'checkout', 'adults'].forEach(k => {
        const el = qf.querySelector('[name=' + k + ']');
        if (el && el.value.trim()) params.set(k, el.value.trim());
      });
      window.location.href = 'requirements.html' + (params.toString() ? '?' + params.toString() : '');
    });
  }

  // Multi-step Guest Requirements Form
  const gf = document.getElementById('req-form');
  if (gf) {
    const el = n => gf.querySelector('[name="' + n + '"]');
    const today = new Date().toISOString().split('T')[0];
    if (el('checkin')) el('checkin').min = today;
    if (el('checkout')) el('checkout').min = today;
    if (el('checkin') && el('checkout')) {
      el('checkin').addEventListener('change', () => {
        if (el('checkin').value) el('checkout').min = el('checkin').value;
      });
    }

    // Pre-fill from URL query params (from hero quick-start bar)
    const qp = new URLSearchParams(window.location.search);
    ['location', 'checkin', 'checkout', 'adults'].forEach(k => {
      if (qp.get(k) && el(k)) el(k).value = qp.get(k);
    });
    if (el('checkin') && el('checkin').value && el('checkout')) {
      el('checkout').min = el('checkin').value;
    }

    const rules = {
      location: v => v.trim() ? '' : 'Please enter your preferred town, city, or area.',
      checkin: v => v ? '' : 'Please choose a check-in date.',
      checkout: v => !v ? 'Please choose a check-out date.' : (v <= el('checkin').value ? 'Check-out must be after check-in.' : ''),
      adults: v => Number(v) >= 1 ? '' : 'Please enter at least 1 adult.',
      purpose: v => v ? '' : 'Please select the purpose of your stay.',
      pmax: v => Number(v) > 0 ? (el('pmin').value && Number(v) < Number(el('pmin').value) ? 'Maximum budget must be at least the minimum.' : '') : 'Please enter an approximate nightly maximum.',
      description: v => v.trim().length >= 10 ? '' : 'Please share a brief note about the stay you need.',
      fullname: v => v.trim().length >= 2 ? '' : 'Please enter your name.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.',
      phone: v => /^[+\d][\d\s()-]{6,}$/.test(v) ? '' : 'Please enter a valid phone number.',
      consent: (v, e) => e.checked ? '' : 'Please confirm you are happy for us to contact you.'
    };

    const stepFields = [
      ['location', 'checkin', 'checkout', 'adults', 'purpose'],
      ['pmax', 'description'],
      ['fullname', 'email', 'phone', 'consent']
    ];

    const check = n => {
      const e = el(n);
      if (!e || !rules[n]) return true;
      const msg = rules[n](e.value, e);
      const box = gf.querySelector('[data-err="' + n + '"]');
      if (box) box.textContent = msg;
      e.classList.toggle('invalid', !!msg);
      e.setAttribute('aria-invalid', String(!!msg));
      return !msg;
    };

    Object.keys(rules).forEach(n => {
      const e = el(n);
      if (e) e.addEventListener('blur', () => check(n));
    });

    let step = 0;
    const panels = [...gf.querySelectorAll('.step-panel')];
    const pills = [...gf.parentNode.querySelectorAll('.step-pill')];

    const showStep = idx => {
      step = idx;
      panels.forEach((p, i) => p.classList.toggle('active', i === step));
      pills.forEach((p, i) => {
        p.classList.toggle('active', i === step);
        p.classList.toggle('done', i < step);
      });
    };

    gf.querySelectorAll('[data-next]').forEach(btn => btn.addEventListener('click', () => {
      const bad = stepFields[step].filter(n => !check(n));
      if (bad.length) { el(bad[0]).focus(); return; }
      showStep(Math.min(step + 1, panels.length - 1));
      gf.closest('.form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));

    gf.querySelectorAll('[data-prev]').forEach(btn => btn.addEventListener('click', () => {
      showStep(Math.max(step - 1, 0));
      gf.closest('.form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));

    gf.addEventListener('submit', async ev => {
      ev.preventDefault();
      const bad = stepFields[step].filter(n => !check(n));
      if (bad.length) { el(bad[0]).focus(); return; }

      const needs = [...gf.querySelectorAll('[name=needs]:checked')].map(c => c.value);
      const v = n => el(n) ? el(n).value.trim() : '';
      const body = [
        'NEW ACCOMMODATION ENQUIRY',
        '',
        '-- Stay details --',
        'Location: ' + v('location'),
        'Check-in: ' + v('checkin'),
        'Check-out: ' + v('checkout'),
        'Adults: ' + v('adults'),
        'Children: ' + (v('children') || '0'),
        'Purpose: ' + v('purpose'),
        '',
        '-- Preferences & budget --',
        'Property type: ' + (v('proptype') || 'No preference'),
        'Budget per night: GBP ' + (v('pmin') || '0') + ' to GBP ' + v('pmax'),
        'Must-haves: ' + (needs.join(', ') || 'None selected'),
        'Requirements: ' + v('description'),
        v('needsText') ? 'Additional notes: ' + v('needsText') : '',
        '',
        '-- Contact --',
        'Name: ' + v('fullname'),
        v('company') ? 'Company: ' + v('company') : '',
        'Email: ' + v('email'),
        'Phone: ' + v('phone')
      ].filter(Boolean).join('\n');

      const subject = 'Accommodation enquiry: ' + v('location') + ' (' + v('checkin') + ' to ' + v('checkout') + ')';
      const mailtoUrl = 'mailto:' + ENQUIRY_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      if (FORMSPREE_ENDPOINT) {
        try { await fetch(FORMSPREE_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(gf) }); } catch (e) {}
      } else {
        window.location.href = mailtoUrl;
      }

      const card = gf.closest('.form-card');
      const s = card.querySelector('.success');
      const bar = card.querySelector('.step-bar');
      if (bar) bar.hidden = true;
      gf.hidden = true;
      s.querySelector('.s-name').textContent = v('fullname').split(' ')[0];
      s.querySelector('.summary-box').textContent = body;
      const ml = s.querySelector('.s-mailto');
      if (ml) ml.href = mailtoUrl;
      const cp = s.querySelector('.s-copy');
      if (cp) {
        cp.onclick = () => {
          navigator.clipboard?.writeText(body).then(() => { cp.textContent = 'Copied to clipboard'; });
        };
      }
      s.classList.add('show');
      s.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // Property Owner Assessment Form (on services.html)
  const of = document.getElementById('owner-form');
  if (of) {
    const el = n => of.querySelector('[name="' + n + '"]');
    const rules = {
      propLocation: v => v.trim() ? '' : 'Please enter the property location or postcode area.',
      bedrooms: v => v ? '' : 'Please select the number of bedrooms.',
      status: v => v ? '' : 'Please select the current status of the property.',
      ownerName: v => v.trim().length >= 2 ? '' : 'Please enter your name.',
      ownerContact: v => v.trim().length >= 5 ? '' : 'Please enter your email address or phone number.',
      ownerConsent: (v, e) => e.checked ? '' : 'Please confirm you are happy for us to contact you.'
    };
    const check = n => {
      const e = el(n);
      if (!e || !rules[n]) return true;
      const msg = rules[n](e.value, e);
      const box = of.querySelector('[data-err="' + n + '"]');
      if (box) box.textContent = msg;
      e.classList.toggle('invalid', !!msg);
      return !msg;
    };
    Object.keys(rules).forEach(n => {
      const e = el(n);
      if (e) e.addEventListener('blur', () => check(n));
    });
    of.addEventListener('submit', ev => {
      ev.preventDefault();
      const bad = Object.keys(rules).filter(n => !check(n));
      if (bad.length) { el(bad[0]).focus(); return; }
      const v = n => el(n) ? el(n).value.trim() : '';
      const body = [
        'PROPERTY OWNER ASSESSMENT REQUEST',
        '',
        'Location / postcode area: ' + v('propLocation'),
        'Bedrooms: ' + v('bedrooms'),
        'Current status: ' + v('status'),
        'Owner name: ' + v('ownerName'),
        'Contact (email or phone): ' + v('ownerContact'),
        v('ownerNotes') ? 'Notes: ' + v('ownerNotes') : ''
      ].filter(Boolean).join('\n');
      const subject = 'Property assessment request: ' + v('propLocation');
      const mailtoUrl = 'mailto:' + ENQUIRY_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      window.location.href = mailtoUrl;

      const card = of.closest('.form-card');
      const s = card.querySelector('.success');
      of.hidden = true;
      s.querySelector('.s-name').textContent = v('ownerName').split(' ')[0];
      s.querySelector('.summary-box').textContent = body;
      const ml = s.querySelector('.s-mailto');
      if (ml) ml.href = mailtoUrl;
      const cp = s.querySelector('.s-copy');
      if (cp) {
        cp.onclick = () => {
          navigator.clipboard?.writeText(body).then(() => { cp.textContent = 'Copied to clipboard'; });
        };
      }
      s.classList.add('show');
      s.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
});
