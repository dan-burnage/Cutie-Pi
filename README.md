# Cutie-Pi

A build-your-own baby picture frame: a Raspberry Pi Zero 2 W, a colour e-ink screen, and an IKEA frame. When it is finished, photos are sent from a phone on the same home Wi-Fi, and the picture stays on the screen with the power unplugged.

The illustrated guide is in [`docs/`](docs/index.html). It is written for someone who has not coded before. Each chapter is its own sheet, commands have a copy button, and an interactive model shows the assembly for the current step. Drag to rotate it, zoom with + and −, or use Flip to inspect the other side. Reset restores the view for that step. Scroll slowly in either direction to follow the parts between steps. The guide respects the reduced motion setting on your device.

After this repo is pushed and GitHub Pages is enabled, the guide is published at:

**https://dan-burnage.github.io/Cutie-Pi/**

The workflow in `.github/workflows/pages.yml` uploads the `docs` folder. In the repo settings, set Pages to deploy from GitHub Actions.

To read it on your own machine before then:

```bash
python3 -m http.server -d docs
```

Then open `http://127.0.0.1:8000`.

## Parts

Prices are what was paid in December 2026. Pimoroni’s shelf prices are shown without VAT. The “paid” column includes VAT. Shops change prices, and Pimoroni delivery was extra.

| Item | Without VAT | Paid |
|---|---:|---:|
| Raspberry Pi Zero 2 W, no header | £12.00 | £14.40 |
| Inky Impression 7.3" (2025 Edition), Spectra 6 | £66.25 | £79.50 |
| GPIO hammer header, solderless, male × 2 (one is a spare) | £3.50 | £4.20 |
| Blank Class 10 microSD card, 8 GB | £5.50 | £6.60 |
| Raspberry Pi 12.5 W micro USB power supply, UK plug | £7.50 | £9.00 |
| **Pimoroni order** | **£94.75** | **£113.70** |
| IKEA RÖDALM frame, 13 × 18 cm, birch effect | | £4.00 |
| Hobbycraft black EVA foam, 2 mm, 22.5 × 30 cm | | £0.60 |
| USB microSD card reader, only if the laptop has no card slot | | £2.40 |

The known prices add up to £118.30 before a card reader, a gift box, and delivery. A Søstrene Grene glitter box, dark, about 21.5 × 17.5 × 9.5 cm, was used for the gift. Its price, and whether those measurements are inside or outside, were not recorded.

Leave the memory card blank. The guide is the build, including the software.

The parts above include two male hammer headers but no installation jig. Pimoroni strongly recommends the jig. For a first build, arrange to borrow one or have someone experienced fit the header before packing the kit. If the Pi already has its pins, skip that step.

## What you need as well

- A laptop (Mac, Windows or Linux)
- Home Wi-Fi. The Pi Zero 2 W is 2.4 GHz only
- A small hammer, fitting jig and firm surface if fitting the pins yourself
- A clean towel, ruler, pencil and stiff card for a trial fitting
- If you need to cut anything, a cutting mat and a tool suitable for the material

## Fitting the hardware

The [connection guide](docs/index.html#join) compares the loose Pi with an illustration of its position over the socket. Fit the male header to the Zero 2 W first. For the lowest profile, plug it straight into the Inky. The loose female booster and two standoffs with screws are an optional raised fitting. Only the two holes beside the header match the inserts on this Pi. The [screw check](docs/index.html#secure) shows the gap to look for. Leave the screws out of the direct fit unless both holes are fully supported and the maker has confirmed the hardware for that exact assembly.

Test a photo, shut down the Pi and disconnect the mains plug before the [trial fitting](docs/index.html#fit). Keep the stand attached. Check the available depth with the cable in place. A cable exit may be all that’s needed. The [rear view](docs/index.html#pieces) compares two orientations on a nominal 180 × 130 mm back. Use the measurements of the actual assembly to make a test piece from card. Keep the original back intact if the hardware clashes with the stand.

Leave protective films until [final assembly](docs/index.html#films). The RÖDALM clear front has a sheet on each side. On the Inky, only remove a loose shipping sheet if the tab lifts it easily. The panel is thin glass. Keep pressure and adhesive off it.

## 3D illustrations

[Parts](docs/js/parts.js) builds the geometry in millimetres. [Viewer](docs/js/viewer.js) assembles each view and [manual](docs/js/manual.js) connects it to the instructions. The 40 pin holes, hammer header and socket share a 2.54 mm grid. The model uses drawn lettering, board markings, wood grain and sample screen artwork. The reference photos stay outside the published site.

The model illustrates orientation. Heights, screw lengths, layer thicknesses, the stand, the foam openings and cable bends are estimates. Check the real assembly before cutting or fastening. Step 16 brings the Pi and plug forward so their positions can be compared with the stand.

The site serves a local [Three.js bundle](docs/js/vendor/three.min.js) with its [MIT licence](docs/js/vendor/three.LICENSE.txt). WebGL 2 is optional. The guide also includes static views generated from the same geometry. No build step is needed to read or publish the guide.

### Rebuilding the illustrations

To update the stills after editing the model, run [render-parts.cjs](scripts/render-parts.cjs) from the repository root with Playwright and its Chromium browser installed. Set `CHROMIUM` if using a specific local Chromium executable. The script blocks external requests and writes to `docs/images/models/`.

```sh
node scripts/render-parts.cjs
```

Run `node scripts/check-motion.cjs` with the same Playwright setup to check that the desktop and phone views follow the same path in both scroll directions, settle after jumps and respect reduced motion.

Only rebuild the vendor bundle when the Three.js version or imports change. With three@0.180.0 and esbuild@0.25.12 installed locally, run the following from the repository root.

```sh
./node_modules/.bin/esbuild scripts/three-entry.mjs --bundle --minify --format=iife --global-name=THREE --legal-comments=inline --outfile=docs/js/vendor/three.min.js
cp node_modules/three/LICENSE docs/js/vendor/three.LICENSE.txt
```

## Where the steps were checked

30 December 2026 hardware update

- [Pimoroni’s mounting instructions](https://learn.pimoroni.com/article/getting-started-with-inky-impression) cover the direct and raised Zero fittings. [Inky Impression specifications](https://shop.pimoroni.com/products/inky-impression) give the board and display sizes.
- [IKEA RÖDALM 305.488.66](https://www.ikea.com/gb/en/p/roedalm-frame-birch-effect-30548866/) gives the frame dimensions and spacer options. [IKEA’s RÖDALM assembly diagrams](https://www.ikea.com/au/en/assembly_instructions/roedalm-frame-white__AA-2212942-3-100.pdf) show both front films. The red tab on the Inky is identified provisionally from the close-up.
- [InkyPi display handling](https://github.com/fatihak/InkyPi/blob/main/src/display/display_manager.py) rotates the picture 180° when Invert Image is enabled.

17 December 2026:

- [Getting Started with Inky Impression](https://learn.pimoroni.com/article/getting-started-with-inky-impression) (Pimoroni, 21 May 2025). Bookworm or later, the installer questions, `spectra6` examples, `images/shipping-picture-inky7.jpg`, and the note that Lite may need `git` installed first. The Van Gogh file in that folder is for the 13.3 inch screen.
- [pimoroni/inky](https://github.com/pimoroni/inky) `examples/spectra6` on main: `stripes.py`, `image.py`, `hello_world.py`, `buttons.py`, `clock.py`, `month_calendar.py`, `led.py`.
- [Fitting hammer headers](https://learn.pimoroni.com/article/fitting-hammer-headers) and the [hammer header shop page](https://shop.pimoroni.com/products/gpio-hammer-header). Follow the photos for your version of the fitting jig.
- [Raspberry Pi Imager](https://www.raspberrypi.com/documentation/computers/imager.html), the current wizard (Device, OS, Storage, Customisation, Writing).
- [Raspberry Pi Zero 2 W product brief](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/): 65 × 30 mm, 2.4 GHz Wi-Fi only, micro USB power labelled PWR.
- [InkyPi](https://github.com/fatihak/InkyPi) readme and `src/display/inky_display.py`. Install with `sudo bash install/install.sh` and no `-W` flag. The web service is `inkypi.service` on port 80.
- [InkyPi settings](https://github.com/fatihak/InkyPi/blob/main/src/templates/settings.html) and [upload controls](https://github.com/fatihak/InkyPi/blob/main/src/templates/plugin.html). Use Settings → Shutdown before unplugging the Pi. For display detection problems, check the physical connection and service logs before considering driver changes.
- [Cadrephoto](https://github.com/ozh/cadrephoto/) is mentioned only as a later way to email photos. It is written for this screen and this size of IKEA frame. It is not part of the build.

Screen refresh is not a fixed 12 seconds. Panels made from April 2026 use a longer refresh. The guide says to wait about half a minute.
