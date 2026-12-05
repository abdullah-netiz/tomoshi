// The status line. It reports the section you are in as the device's state,
// the panel contrast, and power, and it sets each section's ground as a hard
// cut, the way a register write changes a screen: no interpolation.
import { setPixelText } from './pixel.js';
import { onMood } from './mood.js';

const CONTRAST = { awake: '0xcf', sleep: '0x4c' };

export function initStatus() {
  const links = [...document.querySelectorAll('.status__states a[data-state]')];
  const contrast = document.querySelector('[data-reg="contrast"]');
  const power = document.querySelector('[data-reg="power"]');
  const sections = [...document.querySelectorAll('main > section[data-state-name]')];

  const setSection = (sec) => {
    const name = sec.dataset.stateName;
    document.body.style.backgroundColor = sec.dataset.ground || '';
    links.forEach((a) => {
      if (a.dataset.state === name) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };

  // The section that holds the middle of the viewport is the current state.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) setSection(e.target); });
  }, { rootMargin: '-50% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));
  setSection(sections[0]);

  onMood((m) => {
    if (contrast) setPixelText(contrast, `contrast ${m === 'sleep' ? CONTRAST.sleep : CONTRAST.awake}`);
    if (power) setPixelText(power, m === 'sleep' ? 'zz' : m === 'shake' ? 'whoa' : 'usb');
    if (m === 'settle' && power) setPixelText(power, 'usb');
  });
}
