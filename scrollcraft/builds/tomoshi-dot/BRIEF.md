# Tomoshi Dot: brief

**Partly interviewed.** The owner answered four questions directly (checkout, price, look, 3D
structure, recorded verbatim below). Everything else is authored from the character bible the owner
approved earlier ("you have all the character and design from before") and is marked *authored*.

## The product, in one breath

Tomoshi Dot is an OLED keychain: an ESP32-C3 board and a 128×64 1-bit screen inside a small
mochi-shaped shell. The screen is home to Tomoshi, "the pixel that stayed on": a soft blob with
slit eyes and one detached pixel above its head (the Spark). It blinks, glances, falls asleep,
hides in pockets, gets dizzy when shaken, purrs while charging. Tagline: **still on.**

## Interview

1. **Vibe** *(authored)*: night pocket, quiet, warm-hearted, a little dramatic about small things.
   References: the glow of a phone under a duvet; Studio Ghibli's soot sprites; a single lit window
   in a dark apartment block.
2. **Journey** *(owner: "introduce the product story with 3d story telling and show product
   specifications and buy them there")*: story first, then what it does, then the specs, then buy.
3. **Energy** *(authored)*: calm open, a full blackout, the loudest moment is a single pixel,
   brighter and warmer through the middle, still and quiet at the end.
4. **Feeling and the one moment** *(authored)*: see the curve and the peak below.
5. **The thing no other site does** *(authored)*: the page runs the same state machine as the
   keychain. Stop scrolling and the whole site falls asleep and dims with Tomoshi; move and it
   wakes with a hop. Scroll hard and it gets dizzy.
6. **Range** *(owner chose "Night pocket")*: photographic low-key, not premium-minimal charcoal for
   its own sake: the dark is the subject, the OLED glow is the light source.
7. **One world or scenes** *(owner: "Distinct scenes")*: a real 3D keychain whose live screen runs
   Tomoshi, appearing across separate chapters.
8. **Assets** *(authored)*: none photographic. The character, sprites, behaviour and dialogue exist
   in code (the firmware renderer). Photography is generated with kie.ai.

**Checkout** *(owner: "Pre-order waitlist")*. **Price** *(owner: "Show no price yet")*.
No invented figures anywhere: no counters, no reviews, no ship dates, no battery-life claims.

## Journey

| Beat | What changes for the visitor |
|---|---|
| Recognition | A small light on a key ring in a dark room. Something is awake. |
| Silence | The page switches off. Every screen goes dark eventually. |
| Origin (peak) | One pixel stays lit, grows a body, and turns out to be the keychain's screen. |
| Character | It has moods: sleep, pockets, charging, dizzy, milestones. |
| Belonging | It lives on your keys, in your pocket, by your bed. |
| Substance | What is actually inside, part by part. |
| Commitment | Reserve one. The page powers down around the form, which stays lit. |

## Feeling curve

| Act | Feeling | Caused by |
|---|---|---|
| 1 Hero | Curiosity | A lit keychain hanging in a dark room, swaying with your pointer, its screen alive |
| 2 Lights out → boot | Hush, then awe | The whole page goes black (authored silence), one pixel holds, grows into Tomoshi at viewport scale, then pulls back into the 3D device |
| 3 Moods | Delight | A sideways drawer of live states, each screen running for real |
| 4 Pocket | Intimacy | A wipe from the screen to a photograph of keys on a bedside table at night |
| 5 Inside | Confidence | The 3D keychain comes apart layer by layer, every part labelled with fact |
| 6 Reserve | Resolve | The page dims to the one thing still lit: the form, and Tomoshi saying "...still on." |

## The peak

> "the whole site switched off, one pixel stayed lit, and it grew into the little guy on the keychain"

Lives in act 2. It gets the most scroll room on the page, the only full blackout before it, and the
3D pull-back as its payoff.

**Authored silence:** act 2 opens on an intentionally black viewport with one line of copy, then a
single lit pixel. That darkness is meant; it is not dead scroll.

## Tell someone

**It's the site where** the screen goes black, one pixel refuses to turn off and becomes a little
creature on a keychain, and when you stop scrolling the whole page falls asleep with it.

## One action

**Reserve yours.** One label, everywhere.

---

## Structure

### Grammar: State machine *(new)*

The page is structured as the device's own state machine. Each section *is* a firmware state, and
the page's ground and brightness are set by that state (hard cuts, like a register write), not
interpolated.

- **Fits:** a product whose behaviour is its personality.
- **Nav:** a firmware status line, not a marketing bar. It reads `state · contrast · battery` in the
  device's 5×7 pixel font, updates as states pass, and each state name jumps to its section. The only
  button-like thing in it is the reserve link, set as a state (`reserve`), not as an island.
- **Hero:** the product already powered on, mid-idle.
- **Close:** `shutdown` inverted: everything powers down around the reserve form, which is the last
  lit thing on the page.
- **Bans:** scrub video; counters (no real figures exist); a CTA button in the nav; eyebrows above
  more than one in three headings; `drift` interpolation between grounds; spotlight; any kinetic
  heading after the hero.

Why not the eight defined grammars: filmic one-shot hides seams, but this product is literally a set
of discrete states; chaptered editorial is long-form substance, this page is short and playful;
live surface fits closest, but it bans photography and marketing copy, and the owner asked for a
photographic night world and a story; continuous world was declined by the owner (distinct scenes);
typographic poster wastes the 3D object; gallery fits the moods act only; split stage has no two
sides; cutlist is too loud for night.

### Signature move

**The page sleeps with Tomoshi.** One shared state machine drives the 3D keychain's live screen, the
status line and the whole page. Stop scrolling for 12 s and the page dims to the sleep contrast
(`0x4c`) with Tomoshi's eyes going flat; any input wakes it with a hop. Scroll fast and the shake
detector fires: Tomoshi gets spiral eyes on every screen on the page at once.

### Fingerprint gate

Registry empty: first build, nothing to clear.

### Score

| Act | Beat | Device | Span (vh) | Why |
|---|---|---|---|---|
| 1 Hero | Recognition | Layered planes + three.js device, pointer + scroll depth | natural ≈1.4 | Depth from a real object between photographic planes |
| 2 Origin | Silence → peak | `pin` with bespoke canvas scale driven by `--sc-p` | 4.0 | The peak: largest span; blackout, pixel, boot, pull-back |
| 3 Moods | Character | `pan` rail of live OLED screens | 2.8 | Lateral = a range of moods |
| 4 Pocket | Belonging | `reveal` (wipe) full-bleed photograph | flow ≈1.3 | A change of state: screen becomes room |
| 5 Inside | Substance | `pin` + 3D exploded view driven by `--sc-p` | 2.2 | Parts separate under the hand |
| 6 Reserve | Commitment | flow + bespoke shutdown dim | flow ≈1.2 | Ends lit and still |

Families: layered/pointer, pin, pan, reveal, pin, flow (five families, no repeats adjacent).
Total ≈ 12.9vh across 6 acts (deliberately outside the 13.6 to 13.8 band).
