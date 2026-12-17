# Cutie-Pi

A build-your-own baby picture frame: a Raspberry Pi Zero 2 W, a colour e-ink screen, and an IKEA frame. When it is finished, photos are sent from a phone on the same home Wi-Fi, and the picture stays on the screen with the power unplugged.

The illustrated guide is in [`docs/`](docs/index.html). It is written for someone who has not coded before. Each chapter is its own sheet, commands have a copy button, and the drawing of the parts turns as you move from one sheet to the next.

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

Pimoroni also sells a plastic jig for the hammer header, and their own fitting guide assumes you have it. This build leaves the jig out and uses a block of wood instead. There is a spare header because of that. If you would rather not hammer freehand, get the jig.

## What you need as well

- A laptop (Mac, Windows or Linux)
- Home Wi-Fi. The Pi Zero 2 W is 2.4 GHz only
- A small hammer and a firm surface
- A craft knife only if you are cutting the foam and the back board yourself. A gift kit is pre-cut

## Cutting

The pictures in the guide are not cutting templates. Measure the real frame, the real screen and the real Pi. Published sizes, and the plan for the holes, are in the guide’s “Cut the pieces” chapter. Do not stick anything to the screen’s circuit board. The panel is thin glass.

The frame is closed at the end of the guide, after a picture has been on the screen, so a bad connection can be fixed while the board is still out.

## Where the steps were checked

17 December 2026:

- [Getting Started with Inky Impression](https://learn.pimoroni.com/article/getting-started-with-inky-impression) (Pimoroni, 21 May 2025). Bookworm or later, the installer questions, `spectra6` examples, `images/shipping-picture-inky7.jpg`, and the note that Lite may need `git` installed first. The Van Gogh file in that folder is for the 13.3 inch screen.
- [pimoroni/inky](https://github.com/pimoroni/inky) `examples/spectra6` on main: `stripes.py`, `image.py`, `hello_world.py`, `buttons.py`, `clock.py`, `month_calendar.py`, `led.py`.
- [Fitting hammer headers](https://learn.pimoroni.com/article/fitting-hammer-headers) and the [hammer header shop page](https://shop.pimoroni.com/products/gpio-hammer-header). The jig is recommended. This guide adapts the same pin direction for a build without one.
- [Raspberry Pi Imager](https://www.raspberrypi.com/documentation/computers/imager.html), the current wizard (Device, OS, Storage, Customisation, Writing).
- [Raspberry Pi Zero 2 W product brief](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/): 65 × 30 mm, 2.4 GHz Wi-Fi only, micro USB power labelled PWR.
- [InkyPi](https://github.com/fatihak/InkyPi) readme and `src/display/inky_display.py`. Install with `sudo bash install/install.sh` and no `-W` flag. The web service is `inkypi.service` on port 80.
- InkyPi issues on the 7.3 inch Spectra 6 (E673), including later AC panels: a library of 2.4.0 or newer, then `inky.inky_e673` if auto-detect still fails. The manual edit in the guide matches the file as it stood on this date. PyPI had inky 2.7.1.
- [Cadrephoto](https://github.com/ozh/cadrephoto/) is mentioned only as a later way to email photos. It is written for this screen and this size of IKEA frame. It is not part of the build.

Screen refresh is not a fixed 12 seconds. Panels made from April 2026 use a longer refresh. The guide says to wait about half a minute.
