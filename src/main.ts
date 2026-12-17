import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/hanken-grotesk/500.css';
import '@fontsource/hanken-grotesk/700.css';
import '@fontsource/hanken-grotesk/800.css';
import './style.css';

// Working name. Swap here for the workshop's real name.
const NAME = 'Pellarno';

document.documentElement.classList.add('js');
document.querySelectorAll('[data-name]').forEach((el) => { el.textContent = NAME; });

// Header turns solid once the hero has passed.
const nav = document.querySelector('.nav')!;
const hero = document.querySelector('.hero')!;
new IntersectionObserver(([e]) => nav.classList.toggle('is-solid', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe(hero);

// Photos and headings fade in once, the first time they come into view.
const fades = document.querySelectorAll('main section:not(.hero) figure, .sec-head, .step__text, .intro > *, .colours__head, .contatti__head, .make__list, .faq__list, .leathers');
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' });
fades.forEach((el) => { el.classList.add('fade'); io.observe(el); });

// The form posts to /api/enquiry, which emails the enquiry to the Pellarno inbox.
const MAIL = 'info@pellarno.it';
const form = document.querySelector<HTMLFormElement>('.form')!;
const status = form.querySelector<HTMLElement>('.form__status')!;
const send = form.querySelector<HTMLButtonElement>('[type=submit]')!;
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form));
  send.disabled = true;
  send.textContent = 'Sending';
  status.textContent = '';
  try {
    const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.ok) {
      form.reset();
      status.textContent = 'Thank you. Your enquiry has been sent, and we will reply personally.';
      send.textContent = 'Sent';
      return;
    }
    status.textContent = r.status === 400 && j.error ? j.error : `Your enquiry could not be sent just now. Please write to ${MAIL}.`;
  } catch {
    status.textContent = `Your enquiry could not be sent just now. Please write to ${MAIL}.`;
  }
  send.disabled = false;
  send.textContent = 'Send enquiry';
});
