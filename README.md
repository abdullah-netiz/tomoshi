# Tomoshi Dot

The launch site for **Tomoshi Dot**, an OLED keychain with a small creature living in its screen.
It tells the product's story in six acts, shows what is inside, and takes pre-order reservations.

The page runs the same state machine as the keychain. Stop scrolling for a while and the whole site
falls asleep with Tomoshi; move and it wakes with a hop; scroll hard and every screen gets dizzy.

## The six acts

| Act | State | What happens |
|---|---|---|
| 1 | `idle` | The keychain hangs in a dark entryway, swinging toward your pointer. Its screen is live. |
| 2 | `boot` | The page goes black. One pixel stays on and grows into Tomoshi, then pulls back into the 3D device. |
| 3 | `moods` | A sideways drawer of live screens: sleep, wake, covered, shake, charging, low battery, milestone. |
| 4 | `pocket` | A wipe from the screen to the keys on a bedside table at night. |
| 5 | `inside` | The keychain comes apart layer by layer: shell, screen, board, battery, back. |
| 6 | `reserve` | The specs, then the page powers down around the reservation form. |

Every screen on the page is drawn by `js/oled.js`, a port of the firmware's own renderer, so the
frames you see are the frames the device shows.

## Run it locally

It is a static site with no build step, but it must be served over HTTP (ES modules do not load
from `file://`):

```sh
npx serve .
```

or any other static server, then open the printed address.

## Reservations

The waitlist posts to a Formspree form (`https://formspree.io/f/xzegbgka`), set in `js/config.js`
and as the form's `action`.

- With JavaScript, `js/reserve.js` sends the email with `fetch` and shows the result in place,
  including Formspree's own error message if a submission is rejected.
- Without JavaScript, the form posts straight to Formspree, which shows its own thank-you page.
- The hidden `_gotcha` field is Formspree's spam trap.

To move to another form, change the URL in both places. Emptying `RESERVE_ENDPOINT` makes the form
say reservations aren't open and send nothing. No payment details are ever collected on this page.

## Deploy

The site is published with GitHub Pages from `main` (root) at
https://abdullah-netiz.github.io/tomoshi/. Every push to `main` redeploys it. `.nojekyll` keeps Pages
from running Jekyll. If the address changes (a custom domain, say), update `og:image` and `og:url`
in `index.html`, which must be absolute for link previews.

## Layout

```
index.html            the page: six acts of semantic markup
css/scrollcraft.css   scroll engine styles (vendored, unmodified)
css/site.css          the page's own theme and layout
js/scrollcraft.js     scroll engine (vendored, unmodified)
js/oled.js            Tomoshi's 128x64 renderer, shared with the firmware
js/keychain3d.js      the three.js keychain model and lighting
js/screens.js         one clock for every screen on the page
js/mood.js            the sleep / wake / shake state machine
js/status.js          the status-line nav
js/pixel.js           labels drawn in the device's 5x7 font
js/hero.js            act 1      js/origin.js   act 2
js/inside.js          act 5      js/reserve.js  act 6
js/config.js          the reservation endpoint
assets/img/           generated night photography (kie.ai) and the social card
scrollcraft/          the creative brief and the build registry
```

three.js is loaded from jsDelivr, pinned to 0.170.0. If it cannot load, or the browser has no
WebGL, the hero falls back to a flat live panel and the boot sequence still plays in full.

## Honesty rules

Pre-launch, so: no price, no ship date, no battery-life figure, no reviews and no counters. The
specs list only what the hardware actually is.
