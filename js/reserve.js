// Act 6, reserve: the page powers down around the form, the last lit thing.
// The form never claims success it did not get: no endpoint, no "thanks".
import { RESERVE_ENDPOINT } from './config.js';
import { addScreen } from './screens.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initReserve() {
  const section = document.querySelector('.reserve');
  const lit = section.querySelector('.reserve__lit');
  const form = section.querySelector('.reserve__form');
  const input = form.querySelector('input[type="email"]');
  const button = form.querySelector('button');
  const msg = form.querySelector('.reserve__msg');
  const screen = addScreen(lit.querySelector('canvas'), { state: 'idle', opts: { quiet: true } });

  // Shutdown: once the form holds the middle of the screen, everything else
  // in the act dims, and Tomoshi boots once to say it's still on.
  let booted = false;
  new IntersectionObserver(([e]) => {
    section.classList.toggle('is-down', e.isIntersecting);
    if (e.isIntersecting && !booted) { booted = true; screen.set('boot'); }
  }, { rootMargin: '-35% 0px -35% 0px' }).observe(lit);

  const say = (text, tone = '') => { msg.textContent = text; msg.dataset.tone = tone; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = input.value.trim();
    if (!EMAIL.test(email)) {
      say("That email doesn't look right. Could you check it?", 'err');
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');

    if (!RESERVE_ENDPOINT) {
      say("Reservations aren't open yet, so nothing was sent. Check back soon.", 'err');
      return;
    }

    button.disabled = true;
    say('Sending...');
    try {
      const res = await fetch(RESERVE_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      if (!res.ok) {
        // Formspree answers { errors: [{ field, message }] } on a rejected submission
        const data = await res.json().catch(() => null);
        const first = data && Array.isArray(data.errors) && data.errors[0];
        const err = new Error(String(res.status));
        if (first && first.message) err.detail = first.message;
        throw err;
      }
      form.reset();
      say("You're on the list. We'll write once, when it's ready.", 'ok');
      screen.set('full');
    } catch (err) {
      say(err && err.detail ? `That didn't go through: ${err.detail}` : "That didn't go through. Please try again in a moment.", 'err');
    } finally {
      button.disabled = false;
    }
  });
}
