// Contact + newsletter forms, submitted to Wix Forms through the shipped form store (js/wix/).
// The page keeps its own markup; each page control is matched to a schema field by control kind, so the owner
// can rename or reorder fields in the Wix dashboard without a code change here.
import { createFormStore, FORM_ERROR } from './wix/form-store.js';

const CONTACT_FORM_ID = 'ea11eeba-67bc-4ac0-9775-524d15f1138d';

// The Wix form has name, phone, email and a message. The event details the page also asks for (type, date, headcount etc.) are
// written into the top of the message, so a proposal can be quoted from the enquiry alone; no change to the Wix form needed.
const composeMessage = (formEl) => {
  const v = (n) => (formEl.elements[n] ? formEl.elements[n].value.trim() : '');
  const lines = [['Type', v('event')], ['Service', v('service')], ['Date', v('date')], ['Headcount', v('guests')], ['Venue or postcode', v('venue')], ['Company', v('company')], ['Dietary needs', v('dietary')], ['Budget range', v('budget')], ['Consent to use details to answer this enquiry', formEl.elements.consent?.checked ? 'Yes' : '']].filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`);
  return [lines.join('\n'), v('message')].filter(Boolean).join('\n\n');
};

// Page control name -> how to find its schema field.
const CONTACT_MAP = { name: 'text', phone: 'phone', email: 'email', message: 'textarea' };

// A sent form is replaced by a thank-you that repeats what was asked for.
function thank(formEl, data) {
  const panel = document.getElementById('form-thanks');
  const date = data.date ? new Date(`${data.date}T12:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const name = (data.name || '').trim().split(/\s+/)[0];
  const values = { ...data, date, name: name ? `, ${name}` : '' };
  panel.querySelectorAll('[data-thanks]').forEach((el) => {
    const value = (values[el.dataset.thanks] || '').trim();
    el.textContent = value;
    if (el.tagName === 'DD') el.parentElement.hidden = !value;
  });
  // the heading and intro above the form go with it
  [...formEl.parentElement.children].forEach((el) => { el.hidden = el !== panel; });
  panel.querySelector('h2').focus({ preventScroll: true });
  formEl.parentElement.scrollIntoView({ block: 'start' });
}

function wire({ formEl, statusEl, formId, map, honeypot, compose = {} }) {
  if (!formEl) return;
  const store = createFormStore({ formId });
  store.start();

  const setStatus = (message, kind) => {
    statusEl.textContent = message;
    statusEl.className = 'form__status' + (kind ? ` is-${kind}` : '');
  };
  const clearErrors = () => {
    formEl.querySelectorAll('.field').forEach((f) => f.classList.remove('has-error'));
    formEl.querySelectorAll('.field__error').forEach((n) => n.remove());
  };
  const showFieldError = (pageName, message) => {
    const field = formEl.elements[pageName] && formEl.elements[pageName].closest('.field');
    if (!field) return;
    field.classList.add('has-error');
    field.closest('details')?.setAttribute('open', '');
    const err = document.createElement('span');
    err.className = 'field__error';
    err.textContent = message;
    field.append(err);
  };
  const waitForSchema = () => new Promise((resolve) => {
    if (!store.getState().loading) return resolve();
    const off = store.subscribe(() => { if (!store.getState().loading) { off(); resolve(); } });
  });

  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();
    setStatus('');
    // Honeypot: bots fill it, humans never see it. Pretend success and send nothing.
    if (honeypot && formEl.elements[honeypot] && formEl.elements[honeypot].value) {
      return thank(formEl, {});
    }
    const consent = formEl.elements.consent;
    if (consent && !consent.checked) {
      consent.focus();
      return setStatus('Please tick the consent box so we can answer your enquiry.', 'error');
    }
    const data = Object.fromEntries(new FormData(formEl));
    const button = formEl.querySelector('button[type="submit"]');
    button.disabled = true;
    setStatus('Sending…');
    try {
      await waitForSchema();
      const { form } = store.getState();
      if (!form) return setStatus('Sorry, this form is unavailable right now. Please try again later.', 'error');

      const pageByTarget = {};
      for (const [pageName, control] of Object.entries(map)) {
        const field = form.fields.find((f) => f.control === control && !pageByTarget[f.target]);
        const input = formEl.elements[pageName];
        if (!field || !input) continue;
        pageByTarget[field.target] = pageName;
        store.setValue(field.target, compose[pageName] ? compose[pageName](formEl) : input.type === 'checkbox' ? input.checked : input.value.trim());
      }

      const outcome = await store.submit({ currentTarget: formEl, preventDefault() {} });
      if (outcome) {
        formEl.reset();
        store.reset();
        setStatus('');
        return thank(formEl, data);
      }
      const errors = store.getState().errors;
      let shown = 0;
      for (const [key, message] of Object.entries(errors)) {
        const pageName = pageByTarget[key.split('/')[0]];
        if (pageName) { showFieldError(pageName, message); shown++; }
      }
      setStatus(errors[FORM_ERROR] || (shown ? 'Please check the highlighted fields.' : 'Something went wrong. Please try again.'), 'error');
    } catch (err) {
      setStatus((err && err.message) || 'Something went wrong. Please try again.', 'error');
    } finally {
      button.disabled = false;
    }
  });
}

wire({
  formEl: document.getElementById('contact-form'),
  statusEl: document.getElementById('form-status'),
  formId: CONTACT_FORM_ID,
  map: CONTACT_MAP,
  honeypot: 'website',
  compose: {
    message: composeMessage,
    // The Wix phone field wants the international form: turn a UK number typed as 020 … or 07… into +44 …
    phone: (f) => f.elements.phone.value.replace(/[\s()-]/g, '').replace(/^0(?!0)/, '+44'),
  },
});
