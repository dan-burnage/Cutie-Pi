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
- A clean towel
- Only for an unmodified frame, a ruler, pencil, stiff card, cutting mat and a tool suitable for the material

## Fitting the hardware

The [connection guide](docs/index.html#join) shows how the Pi Zero 2 W plugs directly into the Inky. Set the spare female connector and standoffs aside. Scroll through [step 05](docs/index.html#secure) to see the two screws beside the pin row turn in sequence. The animation assumes both holes are supported. Only fit screws if the Pi rests flush on both brass inserts and Pimoroni has confirmed the correct screws for your assembly. Otherwise leave them out.

For this Zero 2 W build, use the straight micro USB supply in the **middle socket marked USB**. Leave the corner PWR socket empty and use Wi-Fi for setup. [Use only one source of power](https://forums.raspberrypi.com/viewtopic.php?t=365038). Test a photo, [shut down the Pi](docs/index.html#shutdown) and disconnect the power before handling the frame.

Keep the white RÖDALM mount between the clear plastic and the display. Its 140 × 90 mm window crops about 10 mm from either side and 3 mm from the top and bottom of a centred picture. The [gift kit](docs/index.html#pieces) has already been test-fitted. The foam and back are pre-cut and the leg is packed separately. If you’re [preparing your own frame](docs/index.html#cutout), test the T-shaped opening on card with your own plug before cutting. The leg on the modified back slides along the diagonal hinge in either direction. Leave a captive leg attached.

After shutdown, check the [Inky’s red tab](docs/index.html#screen-film). Only peel a separate, loose protective film. If you are unsure or feel resistance, stop. Keep pressure off the thin glass. Set the [stand leg](docs/index.html#stand-check) aside. Remove the protective film from each face of the [IKEA clear plastic front](docs/index.html#films) and lower it into the face-down frame. [Fit the remaining layers](docs/index.html#frame), connect the unpowered lead, slide the stand back on and check stability before plugging in at the wall.

## 3D illustrations

[Parts](docs/js/parts.js) builds the geometry in millimetres. [Viewer](docs/js/viewer.js) assembles each view and [manual](docs/js/manual.js) connects it to the instructions. The 40 pin holes, hammer header and socket share a 2.54 mm grid. [Room](docs/js/room.js) places the assembled frame on the coffee table at the start and in [step 19](docs/index.html#finished). Drag the scene or focus it and use the arrow keys to look around. Choose **Start building** to see the kit. The screen shows the shipping containers during setup and a baby portrait as the finished example.

The hardware reference photos stay outside the site. The coffee table book is a fictional *Baby Mk I* workshop manual with a [cutaway pram illustration](docs/images/pram-cutaway.jpg). The guide embeds the cover and baby portrait in `docs/js/artwork.js` and the rendered views. Check permission to share the portrait before publishing.

The model illustrates orientation. Heights, screw lengths, layer thicknesses, the stand, the foam openings and cable bends are estimates. Check the real assembly before cutting or fastening. Scroll to fit the pins in step 03 and the screws in step 05. Steps 07–09 follow the microSD card through a full-size SD adapter, an example laptop and the Pi before the power lead connects. The laptop shows a generic desktop. In step 14, the Inky shows the sample picture and the phone previews the baby photo. Scroll to **Update Now** in step 15 to see the photo refresh. Step 16 covers shutdown. Step 17 shows the optional screen peel and the stand sliding off its hinge. In step 18 the IKEA front turns over, loses both films and drops into the frame. Scroll back up to reverse the sequence. The only animation control is the final assembly slider. Scroll again to return to the matching instruction. The screw animation illustrates the order of fitting. The number of turns and the insert heights are illustrative.

The site serves a local [Three.js bundle](docs/js/vendor/three.min.js) with its [MIT licence](docs/js/vendor/three.LICENSE.txt). WebGL 2 is optional. The guide also includes static views generated from the same geometry. No build step is needed to read or publish the guide.

### Rebuilding the illustrations

Edit the [book cover](docs/images/baby-manual.svg) and run `node scripts/pack-artwork.cjs` from the repository root. This embeds the pram illustration and retains the current portrait so the guide works offline. The spine lettering is in [room.js](docs/js/room.js). To replace the portrait too, install FFmpeg and run `node scripts/pack-artwork.cjs path/to/baby.png` with a landscape image in a 5∶3 aspect ratio.

To update the stills after changing the artwork or the model, run [render-parts.cjs](scripts/render-parts.cjs) from the repository root with Playwright and its Chromium browser installed. Set `CHROMIUM` if using a specific local Chromium executable. The script blocks external requests and writes to `docs/images/models/`.

```sh
node scripts/render-parts.cjs
```

Run `node scripts/check-motion.cjs` with the same Playwright setup to check that the desktop and phone views follow the same path in both scroll directions, settle after jumps and respect reduced motion. It also checks the full-screen room, the transition into the kit, the return to the table and the photo update, automatic stand and film movements and final assembly slider.

Only rebuild the vendor bundle when the Three.js version or imports change. With three@0.180.0 and esbuild@0.25.12 installed locally, run the following from the repository root.

```sh
./node_modules/.bin/esbuild scripts/three-entry.mjs --bundle --minify --format=iife --global-name=THREE --legal-comments=inline --outfile=docs/js/vendor/three.min.js
cp node_modules/three/LICENSE docs/js/vendor/three.LICENSE.txt
```

## Where the steps were checked

31 December 2026 fitting update

- [IKEA’s UK listing](https://www.ikea.com/gb/en/p/roedalm-frame-birch-effect-30548866/) confirms the mount opening and the protective sheets on both faces of the plastic.
- [Zero 2 W power discussion](https://forums.raspberrypi.com/viewtopic.php?t=365038) covers the middle USB socket and the reason to leave PWR empty.
- The two-way hinge slide and T-shaped openings are specific to this modified back. They were modelled from the build photos.

30 December 2026 hardware update

- [Pimoroni’s mounting instructions](https://learn.pimoroni.com/article/getting-started-with-inky-impression) show how to plug the Zero directly into the screen. [Inky Impression specifications](https://shop.pimoroni.com/products/inky-impression) give the board and display sizes.
- [IKEA RÖDALM 305.488.66](https://www.ikea.com/gb/en/p/roedalm-frame-birch-effect-30548866/) gives the frame dimensions and confirms removable film on both sides of the plastic front. The red tab is visible in the reference close-up. A [7.3-inch Inky build](https://psyphi.net/blog/2025/06/a-photo-calendar-frame-with-the-inky-impression-7-3/) identifies a front protector. Pimoroni’s mounting instructions only describe the rear screw-hole covers. The example peel assumes a separate protective sheet on the front.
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

## Inspiration and references

Grokbot planned this beginner’s kit around [InkyPi by fatihak](https://github.com/fatihak/InkyPi), the main inspiration for Cutie-Pi. InkyPi is the free software that lets you send photos from your phone. It’s licensed under [GPL-3.0](https://github.com/fatihak/InkyPi/blob/main/LICENSE). The original InkyPi build inspired us to use an IKEA RÖDALM frame and cut an opening in the back.

- [InkyPi community creations](https://github.com/fatihak/InkyPi/blob/main/docs/community.md) show other ways to fit the screen, including RÖDALM surrounds and stands.
- [Pimoroni’s fitting guide](https://learn.pimoroni.com/article/getting-started-with-inky-impression) explains how to connect the Pi, protect the glass and identify the brown film over the screw holes.
- [Pimoroni’s Inky Impression specifications](https://shop.pimoroni.com/products/inky-impression) helped match the screen to the Pi Zero 2 W.
- [E Ink Photo Frames’ DIY guide](https://einkphotoframes.com/guides/diy-e-ink-frame) helped us compare parts and prices for the screen and Pi.
- [Waveshare’s PhotoPainter guide](https://docs.waveshare.com/ESP32-S3-PhotoPainter/Instructions-For-Use) showed how a ready-made frame compares with a DIY kit.

Page designed by [Gradient](https://gradient.agency/).
