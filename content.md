# Cutie-Pi guide copy

Edit the wording in place and save this file. Then ask me to **apply the edits in content.md**. The guide stays as it is until I apply them.

- **Step names** appear in the menu and at the top of the guide. Edit them once in the table below. Keep the step numbers so I can match your changes.
- **Captions** are grouped by step. The bold labels tell you when each line appears. In steps 07, 08 and 18, edit the lines below **Step description** to change what appears as you scroll.
- **Credits** appear in [step 19](#step-19) and the [footer](#inspiration-and-references). I’ll also apply your edits to the README.
- **Figure captions** appear with the relevant instructions. Select the caption label to see the picture.
- **Commands** are included for context. You can leave them alone when editing the wording. The examples use the default names from step 07.
- **Notes for me** can go beside any line. Start them with `Note for Codex` so I can keep them out of the published wording.

## Find a step

| Step | Menu and progress label | Edit | Preview |
| --- | --- | --- | --- |
| 01 | Welcome | [Wording](#step-01) · [Captions](#step-01-captions) | [Open step](docs/index.html#top) |
| 02 | In the box | [Wording](#step-02) · [Captions](#step-02-captions) | [Open step](docs/index.html#start) |
| 03 | Fit the pins | [Wording](#step-03) · [Captions](#step-03-captions) | [Open step](docs/index.html#pins) |
| 04 | Join the screen | [Wording](#step-04) · [Captions](#step-04-captions) | [Open step](docs/index.html#join) |
| 05 | Fit the two screws | [Wording](#step-05) · [Captions](#step-05-captions) | [Open step](docs/index.html#secure) |
| 06 | Memory card | [Wording](#step-06) · [Captions](#step-06-captions) | [Open step](docs/index.html#card) |
| 07 | Wi-Fi and login | [Wording](#step-07) · [Captions](#step-07-captions) | [Open step](docs/index.html#setup) |
| 08 | First start | [Wording](#step-08) · [Captions](#step-08-captions) | [Open step](docs/index.html#connect) |
| 09 | Sign in | [Wording](#step-09) · [Captions](#step-09-captions) | [Open step](docs/index.html#signin) |
| 10 | Screen software | [Wording](#step-10) · [Captions](#step-10-captions) | [Open step](docs/index.html#library) |
| 11 | Test the screen | [Wording](#step-11) · [Captions](#step-11-captions) | [Open step](docs/index.html#stripes) |
| 12 | Your script | [Wording](#step-12) · [Captions](#step-12-captions) | [Open step](docs/index.html#photo) |
| 13 | Laptop photos | [Wording](#step-13) · [Captions](#step-13-captions) | [Open step](docs/index.html#copies) |
| 14 | Install InkyPi | [Wording](#step-14) · [Captions](#step-14-captions) | [Open step](docs/index.html#phone) |
| 15 | Send a photo | [Wording](#step-15) · [Captions](#step-15-captions) | [Open step](docs/index.html#upload) |
| 16 | Power off | [Wording](#step-16) · [Captions](#step-16-captions) | [Open step](docs/index.html#shutdown) |
| 17 | Screen and stand | [Wording](#step-17) · [Captions](#step-17-captions) | [Open step](docs/index.html#pieces) |
| 18 | Assemble the frame | [Wording](#step-18) · [Captions](#step-18-captions) | [Open step](docs/index.html#films) |
| 19 | Finished frame | [Wording](#step-19) · [Captions](#step-19-captions) | [Open step](docs/index.html#finished) |
| 20 | Help | [Wording](#step-20) · [Captions](#step-20-captions) | [Open step](docs/index.html#stuck) |

[Shared wording](#shared-wording) · [3D labels](#3d-labels) · [Image descriptions](#image-descriptions) · [Printable card](#printable-card)

## Step 01

### Your little moments, *framed.*

Build your own colour e-ink frame with a Raspberry Pi and send photos straight from your phone.

**Start button** — Start building

**Note below the button** — One afternoon · No coding experience needed!

### Step 01 captions

- **Opening scene** — A baby portrait in a birch frame on a coffee table, beside a book and mug.
- **Moving into the guide** — Scroll to see how the layers fit together.

[Back to steps](#find-a-step)

## Step 02

### Lay out the parts and leave the power unplugged

Leave the power unplugged. Lay out the parts on a clear table. The six numbers in the drawing show where the main pieces go.

1. **Frame.** The IKEA RÖDALM comes with a clear plastic front.
2. **White mount.** Keep the card border with the rectangular window. It sits between the clear front and the screen.
3. **Screen.** The 7.3-inch Pimoroni Inky Impression may already show a picture. That’s normal for e-ink.
4. **Pi.** The Raspberry Pi Zero 2 W is the small green computer.
5. **Foam.** The 2 mm black sheet is pre-cut for the Pi and its lead.
6. **Back board.** The back is pre-cut too. The stand leg comes separately.

#### Small parts

- Two male hammer headers. One is a spare.
- A spare black socket, standoffs and screws packed with the screen. Leave them in the bag for now.
- A blank 8 GB microSD memory card.
- The Pi’s power supply with a UK plug.

**[Figure caption · Power supply](docs/images/models/supply.webp)** — Keep the wall plug disconnected while you fit the boards.

#### Have these handy

A laptop with internet access, a microSD slot or reader, your home Wi-Fi password and a clean towel. Open this guide on the laptop so you can copy commands later.

If the Pi has empty holes along one edge, you’ll also need a small hammer and a way to support the board. Check the [fitting advice](docs/index.html#pins) before you start.

> **Handle the screen by its edges.** Leave both films on the IKEA frame’s clear front until [final assembly](docs/index.html#films). The display is thin glass. Keep pressure off it and adhesive away from the circuit board. Keep the loose pins and memory card away from children.

### Step 02 captions

- **Main caption** — From the bottom up, the frame and clear front, white mount, screen, Pi, foam and back board.

[Back to steps](#find-a-step)

## Step 03

### Fit the header pins to the Pi

Look along the long edge of the Pi. If there are already two rows of pins sticking up, [go straight to the screen](docs/index.html#join).

**[Figure caption · Male header](docs/images/models/hammer.webp)** — **Fit this one.** The male header has a thin strip and pins on both sides.

**[Figure caption · Spare female connector](docs/images/models/booster.webp)** — **Spare female connector.** This socket extension is called a booster. It gives the Pi extra height. We’re fitting the Pi flat, so set it aside.

> **Before you hammer**
>
> Pimoroni strongly recommends its [fitting jig](https://shop.pimoroni.com/products/gpio-hammer-header). It holds the board steady and leaves room for the pins underneath. This kit doesn’t include one. If you’re new to this, borrow a jig or get help fitting the header before continuing.

#### Check the direction

**[Figure caption · Pi with components facing up](docs/images/models/bare.webp)** — Start with this side up. The two small USB sockets are at the bottom right. The one nearest the corner is marked PWR.

The black strip holds 40 pins. The short ends have small bulges that grip the holes. The long, smooth ends will plug into the screen.

#### Check the short ends

Look along the black strip from the side. The little bumps on the short pins should be underneath, facing the Pi.

1. On a sturdy table, secure the Pi in the jig with the components facing up. Follow [Pimoroni’s photos](https://learn.pimoroni.com/article/fitting-hammer-headers) for your version of the jig.
2. Line up the short ends with both rows of holes. Check every pin from both ends. The long pins should point up.
3. Place the top of the jig over the pins. Keep your fingers clear and tap lightly along the row, working back and forth so both ends go in evenly.
4. Stop when the black strip sits flat against the Pi. Remove the jig.

> **Check** Both rows are straight and the strip sits level at each end.

### Step 03 captions

- **Starting position** — Long pins up. The short ends go into the Pi.
- **Close-up of the short ends** — The short ends have small bumps. Check every tip before tapping.
- **Pins entering the holes** — Keep both rows lined up as the short ends go into the holes.
- **Strip seated** — The black strip sits level against the board.

[Back to steps](#find-a-step)

## Step 04

### Plug the Pi into the screen

Keep the power unplugged. Lay the display face down on a clean, soft, flat surface. Read “Inky Impression” across the top. Buttons A to D should be on the right.

**Plug the Pi directly into the Inky.** Use the male pins you just fitted. Leave the spare female connector and standoffs in the bag.

**[Figure caption · Inky socket](docs/images/models/rear.webp)** — Use the long black socket just below the lettering. Leave the short connector on the left and the orange ribbon at the bottom alone.

#### Match the two rows

Turn the Pi over from left to right. Keep the USB sockets at the bottom. The white raspberry should face you and the long pins should point down towards the screen.


**[Figure caption · Loose Pi](docs/images/models/loose.webp)** — **Too low.** The loose Pi sits below the socket. Lift it clear and line up the top two holes.

**[Figure caption · Aligned Pi](docs/images/models/aligned.webp)** — **Aligned.** Only the two holes beside the pins line up with the brass inserts.

1. Hold the Pi above the long socket. Look from each end. Line up all 40 pins over both rows of holes. No pin should hang over an edge.
2. Support the boards by their edges and ease the pins in evenly. Keep pressure off the glass. Stop if you feel resistance and check both rows again.

> **Check** The Pi sits level. You can still see two unused mounts below it. Leave the power off.

### Step 04 captions

- **Before joining** — View from the pin edge. Both rows of long pins go into the black socket.
- **Boards aligned** — The two holes beside the pins line up. The other two stay free.

[Back to steps](#find-a-step)

## Step 05

### Check the fit before fitting the screws

Look along the edge with the pins. Only the two holes beside the pins line up with the brass inserts on the Inky. Leave the two holes near the USB sockets empty.

> **See a gap? Leave the screws out.** The socket can hold the Pi on its own. If it sits level and secure, [continue to the memory card](docs/index.html#card). Never pull the board down with a screw.


#### Check both holes

Once the header is fitted, the Pi may sit a little above the brass inserts. Fit screws only if the holes line up. Stop as soon as each head touches the board, and do not tighten further. Extra force can warp the Pi or damage the screen.

**[Figure caption · Gap at the screw hole](docs/images/models/gap.webp)** — Example of a gap. Stop here if you see this on either side.

#### Start the first screw

Place one screw through the hole at one end of the pins. Turn it clockwise by hand until the thread catches. Leave it loose.

#### Start the second screw

Do the same at the other end of the pin row. Both screws should start easily without shifting the Pi. Stop if either catches or feels tight.

#### Alternate sides

Turn each screw a little at a time. Stop as soon as the heads touch the Pi. Do not tighten further, or the board can warp.

> **Check the Pi sits level.** Keep the power unplugged while you prepare the memory card.

### Step 05 captions

- **Checking the fit** — Check the holes line up. Stop as soon as each screw head touches the Pi.
- **First screw** — Start the first screw by hand. Leave it loose.
- **Second screw** — Start the second screw at the other end of the pins.
- **Final turns** — Alternate sides. Stop as soon as each screw head touches the Pi.

[Back to steps](#find-a-step)

## Step 06

### Write Raspberry Pi OS to the memory card

The Pi starts up from the microSD card. You’ll put its operating system on the card using a free app called Raspberry Pi Imager.

**[Figure caption · Memory card and adapter](docs/images/models/card.webp)** — The tiny card on the right goes in the Pi later. The larger adapter is only for a full-size SD slot on your laptop or reader.

> **Writing the card erases it.** Disconnect other memory cards and USB drives from your laptop first.

#### Install Imager

Raspberry Pi Imager writes the system onto the card. Install it on the laptop you will use for the rest of this guide.

- **Mac.** From the Raspberry Pi software page, download the macOS disk image, open it, and drag Raspberry Pi Imager into Applications. Open it from there.
- **Windows.** From the Raspberry Pi software page, download the Windows installer, run it, and follow the prompts. Open Imager from the Start menu.
- **Linux.** On a laptop running Raspberry Pi OS, open Terminal and run the two commands below. On other Linux laptops, download the AppImage for your processor from the Raspberry Pi software page.

**On a Raspberry Pi OS laptop**

```bash
sudo apt update
```

```bash
sudo apt install rpi-imager
```

Open Imager from the Accessories menu. Enter your laptop password if asked. You can also start it from Terminal with `rpi-imager`.

**On another Linux laptop**

Make the downloaded AppImage executable. Use the version in your file name if it is not 2.1.0.

```bash
chmod +x imager_2.1.0_amd64.AppImage
```

Open that AppImage to start Imager.

#### Choose the board and system

1. In **Device**, select **Raspberry Pi Zero 2 W** and choose Next.
2. In **OS**, choose **Raspberry Pi OS Lite (64-bit)**. Look under Raspberry Pi OS (other) if it’s hidden.
3. Choose Next to reach **Storage**. Have your blank microSD card ready.

### Step 06 captions

- **Main caption** — The small microSD card goes in the Pi. The larger adapter fits a full-size SD slot.

[Back to steps](#find-a-step)

## Step 07

### Set the hostname, password and Wi-Fi

#### Put the card in your laptop

If you have a **microSD reader**, put the small card straight into it and skip the adapter. For a full-size SD slot, follow these two steps.

1. Hold the card and adapter with both labels facing up. Slide the small card into the narrow opening at the back of the adapter, gold contacts first.
2. Slide the adapter into the laptop’s SD slot, angled corner first. Follow the markings beside the slot and stop if it resists.

In **Storage**, select the card of about 8 GB. Leave **Exclude system drives** on. Choose Next to reach **Customisation**.

#### Choose your login details

For the easiest setup, keep the two names below. The hostname is what your laptop will call the Pi. The username is the account you’ll sign in with.

**Field label** — Hostname · **Default value** — `pictureframe`

**Field label** — Username · **Default value** — `frame`

- **Usual hint** — These boxes update the commands in this guide. Enter the same names in Imager.
- **Invalid name** — Use lower-case names with no spaces. Start with a letter and finish with a letter or number. Commands keep the last valid names.

#### In Imager on your laptop

1. In **Hostname**, enter pictureframe without `.local`.
2. In **Localisation**, choose London for the UK, or your own capital city if you live elsewhere. This sets the Wi-Fi region too.
3. In **User**, enter frame and create a password. Keep it somewhere safe. This is your Pi password.
4. In **Wi-Fi**, enter your home network name and Wi-Fi password. The Pi needs 2.4 GHz. A shared network name for both bands is fine.
5. In **Remote access**, turn on **Enable SSH** and select **Use password authentication**. This lets you control the Pi from your laptop. Leave Raspberry Pi Connect off.

#### Write the card

On the Writing screen, double-check the card size and settings. Choose **Write** and confirm **I understand, erase and write**. If the laptop asks for permission, use your laptop password.

> **Wait for Done.** Leave the card in place until Imager finishes writing and verifying it.

#### Take the card out

1. If the card is still listed on your laptop, choose **Eject** and wait until it disappears. Remove the adapter from the SD slot, or take the small card out of your microSD reader.
2. If you used the adapter, hold it by the sides and slide the small card straight out. Set the adapter aside. Only the microSD card goes into the Pi.

### Step 07 captions

- **Step description** — Write and verify the card before you put it in the Pi.
- **Card into adapter** — Slide the small card into the adapter with both labels facing up.
- **Adapter into laptop** — Slide the loaded adapter into the laptop’s SD slot.
- **Writing and checking** — Leave the card in place while Imager writes and verifies it.
- **Ejecting the adapter** — After Done, eject the card and remove the adapter from the laptop.
- **Removing the microSD card** — Slide the microSD card straight out of the adapter.
- **Turning the card over** — Turn the microSD card over so the gold contacts face up.

[Back to steps](#find-a-step)

## Step 08

### Insert the card and power the Pi

**[Figure caption · Power lead and card](docs/images/models/power.webp)** — With the raspberry facing you, the card slot is under the right edge. Along the lower edge, from left to right, are PWR, USB and the wider HDMI socket.

1. With the Pi unplugged and the white raspberry facing you, slide the microSD card into the slot under the right edge. The gold contacts go in first, facing up towards the board. It slides to a stop without a click.
2. Use the Raspberry Pi micro USB power supply. Plug it into the **middle socket marked USB**, just beside the wider HDMI socket. This lines up with the channel in the back. Then plug the supply into the wall.
3. Look for a flickering light on the Pi. Give it several minutes to start and join Wi-Fi the first time.

**One power supply only.** On the Zero 2 W, USB can also take power. Leave the corner PWR socket empty. We use Wi-Fi, so there’s no USB connection to the laptop.

> **The picture can stay the same.** The Pi is starting up in the background. You won’t see a computer desktop on the e-ink screen.

### Step 08 captions

- **Step description** — Insert the card first. Use the middle socket marked USB for this frame’s straight lead.
- **Inserting the card** — Gold contacts up. Slide the card under the right edge.
- **Connecting the lead** — Plug the lead into the middle socket marked USB.

[Back to steps](#find-a-step)

## Step 09

### Sign in to the Pi from your laptop

Connect your laptop to the same home Wi-Fi. You’ll use a window called Terminal to send instructions to the Pi over SSH.

#### Open a terminal

- **Mac** — press Command + Space, type Terminal and press Return.
- **Windows** — open Start, type PowerShell and press Enter.
- **Linux** — open Terminal from your applications menu.

#### Your first command

Use the copy icon at the left of the box, click inside the terminal and paste. Use Command + V on Mac, right-click in PowerShell or Ctrl + Shift + V on Linux. Press Enter to run the command.

**On your laptop**

```bash
ssh frame@pictureframe.local
```

1. The first time, check the name matches your Pi. If it asks whether to continue connecting, type `yes` and press Enter.
2. Type your Pi password from Imager. You won’t see any letters or dots. Press Enter.

> **You’re connected when the terminal looks like this**
>
> **Terminal**
>
> ```text
> frame@pictureframe:~ $
> ```
>
> That last line is the prompt. It means the Pi is ready. Type or paste the next command after the `$`, then press Enter. Leave the `$` itself out. After a restart, sign in again with the command above.

#### Choose what to do next

To get a photo on the frame, [go straight to InkyPi](docs/index.html#phone). To learn how the screen works first, carry on through the four optional steps below.

### Step 09 captions

- **Main caption** — Your laptop sends commands to the Pi over your home Wi-Fi.

[Back to steps](#find-a-step)

## Step 10

### Install the screen software on the Pi

These next four steps let you try the screen and write a small program.

#### Update the Pi

Stay in the terminal where you signed in. Look for frame@pictureframe before running commands. If you can’t see it, [sign in again](docs/index.html#signin).

Copy one box at a time, press Enter and wait for the prompt to return. The word `sudo` gives a command permission to change the system. If asked, enter your Pi password.

**On the Pi**

```bash
sudo apt update && sudo apt upgrade
```

Press `Y` and Enter if asked to continue the upgrade. This may take a while. If you see an error, stop and check it before moving on.

#### Download and install Inky

Install Git, the tool that downloads the software. Confirm with `Y` if asked.

```bash
sudo apt install git
```

```bash
git clone https://github.com/pimoroni/inky
```

Open the folder you downloaded and start the installer.

```bash
cd ~/inky && ./install.sh
```

Choose yes to create the Python environment, copy the examples and install their extra packages. Accept the interface settings if asked. The documentation is optional.

#### Restart and sign back in

When the installer finishes, restart the Pi.

```bash
sudo reboot
```

The connection will close. You’re back on the laptop. Wait a couple of minutes, then reconnect.

**On your laptop**

```bash
ssh frame@pictureframe.local
```

> **You’re connected when the terminal looks like this**
>
> **Terminal**
>
> ```text
> frame@pictureframe:~ $
> ```
>
> The prompt is back, so the Pi is ready for the next command.

If you would rather set up the phone page now, [continue to InkyPi](docs/index.html#phone).

### Step 10 captions

- **Main caption** — Run these commands on the Pi through your laptop.

[Back to steps](#find-a-step)

## Step 11

### Run the colour test on the screen

These three lines select the Python tools you just installed, open the folder of examples and run the stripes test. Paste the whole box, then press Enter.

**On the Pi**

```bash
source ~/.virtualenvs/pimoroni/bin/activate
cd ~/Pimoroni/inky/examples/spectra6
python stripes.py
```

Look for `(pimoroni)` at the start of the prompt. The screen will flash several times before settling into six coloured bands. Give it about half a minute or longer and leave the power connected.

#### Try the sample picture

Wait for the prompt to return, then run the next command in the same window.

```bash
python image.py --file images/shipping-picture-inky7.jpg
```

> **Check** The picture replaces the stripes. The screen mixes six ink colours using tiny dots, so the image looks a little like a printed poster.

#### *Expand* · More examples to try

Try `python hello_world.py` in the same folder. There are also examples for the buttons, the light on the back, a clock and a calendar. Press Ctrl + C to stop a running example.

### Step 11 captions

- **Main caption** — Look for six bands of colour. Let the screen finish flashing.

[Back to steps](#find-a-step)

## Step 12

### Write a script that shows a picture

Now try displaying the sample picture with a program of your own. A script is a text file of instructions. You’ll save yours as `photo.py`.

#### Open the editor

In the same terminal, open a text editor called nano. The `~` means your home folder.

**On the Pi**

```bash
cd ~ && nano photo.py
```

When you see nano’s menu along the bottom, paste the entire box below into the blank file. If you’ve opened an existing script, avoid pasting a second copy.

**Inside nano**

```python
from pathlib import Path
from PIL import Image, ImageOps
from inky.auto import auto

inky = auto()
examples = Path.home() / "Pimoroni/inky/examples/spectra6"
image = Image.open(examples / "images/shipping-picture-inky7.jpg")
image = ImageOps.exif_transpose(image).convert("RGB")
image = ImageOps.pad(image, inky.resolution, color="white")
inky.set_image(image, saturation=0.5)
inky.show()
```

#### Save and run it

Hold Control and press `O` (the letter). Press Enter to confirm the filename, then Control + `X` to leave nano. Use Control even on a Mac. Wait until you see the prompt again.

**On the Pi**

```bash
source ~/.virtualenvs/pimoroni/bin/activate
python ~/photo.py
```

> **Check** The screen flashes and shows the same picture again. This time your own script put it there.

#### *Expand* · What does the code do?

`auto()` identifies the screen. `Image.open` reads the picture, then `exif_transpose` corrects its orientation using the camera’s information.

`pad` fits the whole photo on the screen, adding white space where needed. `set_image` prepares the colours and `show()` refreshes the display.

### Step 12 captions

- **Main caption** — A script is a text file of instructions.

[Back to steps](#find-a-step)

## Step 13

### Copy a photo from the laptop to the Pi

Use the script from the previous step.

Save a photo on your laptop’s Desktop as `photo.jpg`. If it’s a HEIC photo, export it as JPEG first. Changing the filename alone won’t convert it.

#### Make a folder on the Pi

**On the Pi**

```bash
mkdir -p ~/photos
```

#### Copy the file from your laptop

Open a **second terminal window** on the laptop. Leave the first one connected to the Pi. The `scp` command copies the picture and may ask for your Pi password.

**On your laptop · Mac or Linux**

```bash
scp ~/Desktop/photo.jpg frame@pictureframe.local:photos/
```

**On your laptop · Windows PowerShell**

```powershell
scp "$([Environment]::GetFolderPath('Desktop'))\photo.jpg" frame@pictureframe.local:photos/
```

#### Point the script at your photo

When the transfer reaches 100%, go back to the first terminal window.

**On the Pi**

```bash
nano ~/photo.py
```

Move the cursor to the line beginning `image = Image.open`. Press Control + K to cut the line. Paste the replacement below and press Enter so the next line starts separately.

**Inside nano**

```python
image = Image.open(Path.home() / "photos/photo.jpg")
```

Press Control + O, Enter, then Control + X.

**On the Pi**

```bash
source ~/.virtualenvs/pimoroni/bin/activate
python ~/photo.py
```

#### *Expand* · Optional slideshow every hour

Put several JPGs in the photos folder. This script picks one at random. Skip it if you want the phone page in the next step.

```bash
nano ~/slideshow.py
```

```python
import random
from pathlib import Path

from PIL import Image, ImageOps
from inky.auto import auto

inky = auto()
folder = Path.home() / "photos"
photos = list(folder.glob("*.jpg"))
if not photos:
    raise SystemExit("No JPG photos in the photos folder yet.")
image = Image.open(random.choice(photos))
image = ImageOps.exif_transpose(image).convert("RGB")
image = ImageOps.pad(image, inky.resolution, color="white")
inky.set_image(image, saturation=0.5)
inky.show()
```

Save and leave nano, then try `python ~/slideshow.py`. To run it on the hour, open the Pi’s scheduler.

```bash
crontab -e
```

If it asks which editor, choose nano. Add this line at the bottom, then Control+O, Enter, Control+X. The scheduler won’t use the `(pimoroni)` environment automatically, so the line uses that Python directly.

```text
0 * * * * /home/frame/.virtualenvs/pimoroni/bin/python /home/frame/slideshow.py
```

The first number is the minute. The next change happens on the hour. Before you set up InkyPi, open `crontab -e` and remove the line you added so the slideshow won’t replace photos sent from your phone.

If you would rather set up the phone page now, [continue to InkyPi](docs/index.html#phone).

### Step 13 captions

- **Main caption** — Use a JPEG for this example. You can also upload from your phone.

[Back to steps](#find-a-step)

## Step 14

### Install InkyPi so the phone can send photos

InkyPi adds a page you can open on your phone. You need a working [connection to the Pi](docs/index.html#signin). The coding exercises are optional.

#### Prepare the Pi

Check the terminal prompt includes frame@pictureframe. If you already installed Git in the coding steps, skip ahead to the download.

Otherwise, run these commands separately. Press Enter after pasting each box and wait for the prompt to return. Type `Y` and press Enter if asked to continue.

**On the Pi**

```bash
sudo apt update
```

```bash
sudo apt install git
```

#### Download and install InkyPi

Run each box in turn. Stop if you see an error.

**On the Pi**

```bash
cd ~ && git clone https://github.com/fatihak/InkyPi.git
```

```bash
cd ~/InkyPi && sudo bash install/install.sh
```

Leave the Pi powered while it installs. When you see the web address and a restart question, make a note of the address. Type `Y` and press Enter.

> **The connection closes as the Pi restarts.** Your terminal is now back on your laptop. Give the Pi a few minutes. Your display may show the InkyPi welcome picture in place of the sample shown here.

### Step 14 captions

- **Main caption** — The display shows the sample picture. The photo on the phone is the one you’ll send next.

[Back to steps](#find-a-step)

## Step 15

### Send a photo from your phone

Connect your phone to the same home Wi-Fi. Open Safari or Chrome and enter the whole address in the address bar. It starts with `http://`. If you changed the hostname, use the address InkyPi showed on your laptop.

**In your phone’s browser**

```text
http://pictureframe.local
```

1. Tap **Image Upload**, then **Choose Image**.
2. Select a landscape photo with the subject near the centre. The white mount will cover the edges of the picture.
3. Tap **Update Now**. Leave the power connected and let the screen finish flashing.

> **Check** Your photo appears on the screen. Bookmark the page on your phone so you can change it later.

### Step 15 captions

- **Photo selected** — Use your phone’s browser on the same Wi-Fi as the Pi.
- **Screen refreshing** — Update Now sends your photo to the display. Leave the Pi powered while it refreshes.
- **Photo displayed** — The picture stays on the display even after the Pi shuts down.

[Back to steps](#find-a-step)

## Step 16

### Shut down before unplugging

Wait for the picture to finish refreshing. On your phone, open InkyPi’s **Settings** and tap **Shutdown**. Wait for the Pi to finish shutting down and its activity light to go out. Then unplug the power.

#### *Expand* · How to shut down from the laptop

Open a fresh terminal window on your laptop and connect to the Pi.

**On your laptop**

```bash
ssh frame@pictureframe.local
```

**Only continue if the prompt shows frame@pictureframe.** If you’re still at your laptop’s prompt, stop. The next command switches off the computer it runs on.

**On the Pi**

```bash
sudo poweroff
```

Wait for the connection to close and the Pi’s light to go out before unplugging the power.

The picture will stay visible. Leave both boards joined. Disconnect the lead from the Pi. Keep the mains plug out of the wall until the frame is finished.

Once the power is disconnected, [get the screen and frame ready](docs/index.html#pieces).

### Step 16 captions

- **Main caption** — The photo stays visible when the Pi is off. Unplug the lead before handling the boards.

[Back to steps](#find-a-step)

## Step 17

### Prepare the screen and stand

#### Check for a protective film on the Inky

With the power disconnected, hold the joined boards by their edges. Face the photo towards you and look for a small red tab at the bottom right, just above the web address.

**Only if the tab is attached to a separate, loose sheet**, use it to peel the film slowly back over itself. Keep the display flat and avoid pressing on the glass. Set the screen aside on a clean, soft surface.

> **No loose sheet, or unsure?** Skip the peel. Don’t pick at the edge or pull against resistance. If the tab gets in the way, [check with Pimoroni](https://shop.pimoroni.com/pages/contact-us) before fitting the screen.

#### Check the stand and the frame back

**The gift kit has already been test-fitted.** The foam and back are cut to size and the stand leg is packed separately. You can leave the hinge as it is.

1. Lay the frame face down on a clean towel. If the back is in place, lift the metal tabs and take it out. Set the printed sample picture and loose plastic spacer aside.
2. Find the clear front and the white card mount. Keep both. The mount’s window will crop the edges of the photo.
3. Turn the back so the long hanger is at the top. Lay the foam beside it. Check the T-shaped openings match, with the narrow channel pointing down.
4. Put the loose leg aside for [the last part of assembly](docs/index.html#refit). Leave the metal plate with three rivets on the back.

#### *Expand* · Preparing your own RÖDALM?

Skip this if you have the gift kit. For a new frame, keep the protective films on the clear front while you check the fit.

#### How the stand was modified

On this back, a slight bend opened the folded metal lip of the hinge just enough to release the leg. Support the back beside the hinge, raise the leg nearly upright and slide it along the diagonal in either direction.

If it won’t slide easily, leave it attached and open. Don’t pull the plate off or keep bending the metal. Use a separate easel if the hinge is loose or cracked.

#### Check the fit before cutting

Lay the white mount on the clear front, finished face down. Lower the joined boards onto the mount, picture down and Pi high on the left. With the mains disconnected, try the straight lead in the middle USB socket.

Rest a ruler across the ledges for the back. Check where the Pi, pins and cable need clearance. Never press the back down to make it fit. The opening below lets the lead curve out towards you without cutting through the bottom edge.

#### Make a template in stiff card

1. Trace the back onto card. Mark **TOP** and **OUTSIDE**. Mark the hangers, hinge, rivets and retaining tabs. Leave solid material around them.
2. Measure from the left and top edges of the recess to each edge of the Pi. Mark the rectangle on the card. Leave clearance for the card slot and pins.
3. Mark the plug and its flexible sleeve below the **middle socket marked USB**. Extend the channel down far enough for the wire to curve gently out. On this build it sits left of the rectangle’s centre.
4. Disconnect the lead and set the kit aside. Cut the T in the card. Try the template in the frame and fit the unpowered lead through it. Check for space all round and no sideways pull.
5. Transfer the tested template to the 2 mm foam and back. Cut each separately on a cutting mat, away from the electronics. Get help cutting hardboard if needed. Smooth the edges and clear away dust.
6. Check the [whole stack](docs/index.html#layers) with both IKEA films still on. Leave the buttons, sockets, brass inserts and ribbon clear. The back should sit flat and the open stand should clear the cable. Put the loose parts aside again before removing the IKEA films.

**Measure your own parts.** The drawing shows the shape only. If a cut would reach a fitting or weaken the back, use a separate back and easel.

##### *Expand* · What size are the parts?

| Piece | Guide size |
| --- | --- |
| RÖDALM outside | 20 × 15 cm, about 3 cm deep |
| Nominal photo size | about 180 × 130 mm |
| Mount window | 140 × 90 mm |
| Screen board | 174.2 × 123.2 mm |
| Picture before the mount | about 160 × 96 mm, 800 × 480 pixels |
| Pi Zero 2 W | 65 × 30 mm |
| Foam sheet | 22.5 × 30 cm, 2 mm thick |

### Step 17 captions

- **Red tab** — Look for the red tab on the Inky. Only a separate, loose protective sheet should come away.
- **Screen film** — Only peel a separate protective sheet. Stop if you feel resistance.
- **Screen and back side by side** — Set the screen aside. Pick up the separate frame back with the diagonal hinge.
- **Frame back** — The gift kit comes with the stand leg detached. This shows how it slides off the diagonal hinge.
- **Sliding the leg off** — The leg slides along the diagonal hinge. Keep it separate until the back is fitted.

[Back to steps](#find-a-step)

## Step 18

### Put the frame together

#### Peel both films off the IKEA front

Find the sheet that looks like glass in the IKEA frame. It’s rigid clear plastic. Look for the **black recycling symbols** printed along one edge of the protective film. Set the Inky display aside for now.

1. Lift the clear front out by its edges. Start at one corner and peel off the thin film. The blue tint in the drawing helps you see it.
2. Turn the rigid sheet over. Peel the film from the other face, even if it has no printing. Skip any side that’s already been peeled.
3. Check both faces for dust. Keep holding the rigid sheet by its edges.

[IKEA confirms there’s a film on each side](https://www.ikea.com/gb/en/p/roedalm-frame-birch-effect-30548866/) of this frame’s front.

#### Lower the clear front

Lay the frame face down on the towel. Lower the rigid plastic into the recess and check that all four edges sit flat. Leave the lead disconnected at both ends.

#### Lay in the white mount

With the frame face down and the clear front in place, lay the white card mount on top. Its finished face points down towards the clear plastic.

#### Centre the picture

Hold the Inky by its edges and lower it picture-side down onto the mount. Keep the Pi facing you, high on the left. Centre the picture in the mount’s window. Check the buttons and orange ribbon are clear.

#### Fit the foam

Lower the foam around the Pi with the stem of the T pointing down. Check the small cut-outs clear the buttons, sockets and brass inserts. Keep pressure off the glass and ribbon.

#### Match the two openings

Lower the back with the horizontal hanger at the top and the hinge facing you. The two T shapes should line up. If the back sits flat without force, fold the retaining tabs over it. No screws go through the back.

#### Plug in the straight lead

With the mains still unplugged, guide the plug up the channel into the **middle socket marked USB**. Leave PWR empty. Let the wire curve out towards you before it reaches the end of the slot. Check nothing tugs at the Pi.

#### Slide the stand back on

Hold the separate leg nearly upright. Line the two hinge edges up and slide the leg back along the diagonal from either end until centred. Check it stays engaged. Leave it open, clear of the Pi and cable. Never fold it across the electronics.

Support the frame as you stand it up. If it rocks, the hinge slips or the cable takes any weight, use a separate easel. Once stable, plug the supply into the wall.

> **Check the cable.** The frame should stand securely without resting on the lead. With the Pi back on Wi-Fi, [send a photo](docs/index.html#upload) to check the connection.

#### *Expand* · How do I turn the picture the right way up?

Only use this if you deliberately turned the boards through 180° in a different back. After powering up, open InkyPi’s **Settings**. Keep **Orientation** on **Horizontal**, switch on **Invert Image** and tap **Save**. Send a new photo with an obvious top and bottom.

For the optional Python scripts, add `image = image.rotate(180)` on its own line immediately before `inky.set_image(…)` and run the script again.

#### *Expand* · Can I email photos from outside the house?

This setup works on your home Wi-Fi. A separate project called [Cadrephoto](https://github.com/ozh/cadrephoto/) uses email instead. It needs its own email account and replaces InkyPi.

### Step 18 captions

- **Step description** — Look for the black recycling marks on the IKEA frame front. The blue tint shows the two removable films.
- **Printed film** — IKEA frame front. The printed film peels away first.
- **Turning the clear front** — Turn the rigid plastic over, holding its edges.
- **Second film** — Peel the film from the second face of the IKEA front.
- **Lowering the clear front** — Set the clear plastic into the face-down frame. Check all four edges sit flat.
- **Adding the layers** — Lower the clear front into the frame, then add the white mount, screen, foam and back.
- **Connecting the lead** — Use the middle USB socket. Keep PWR empty and the mains unplugged.
- **Refitting the stand** — Slide the raised leg back to the centre. Keep it clear of the lead.

*The assembly slider repeats the seven headings from “Lower the clear front” to “Slide the stand back on”. Edit those headings above to change the slider wording.*

[Back to steps](#find-a-step)

## Step 19

### Your frame is ready

Choose a spot out of direct sunlight. The picture stays on the screen even when you unplug the frame.

For a tidy tabletop, [shut down the Pi](docs/index.html#shutdown) before disconnecting the lead. When you want to change the picture, plug it back in and give it a few minutes to reconnect to Wi-Fi.

[Send another photo](docs/index.html#upload) or [return to the room](docs/index.html#top).

Page designed by [Gradient](https://gradient.agency/).

### Step 19 captions

- **Main caption** — The finished frame back on the coffee table. Drag to look around.

[Back to steps](#find-a-step)

## Step 20

### Find the problem and get back to the instructions

Open the problem that matches what you see. When it is sorted, the answer links back to the instructions.

- [The Pi doesn’t line up with all four brass inserts.](docs/index.html#alignment)
- [Which two screw holes do I use?](docs/index.html#secure)
- [What’s the spare female connector for?](docs/index.html#booster)
- [The stand is in the way.](docs/index.html#cutout)
- [Where does the straight lead go?](docs/index.html#route)
- [Should I lift the red tab?](docs/index.html#screen-film)
- [Which films come off the IKEA front?](docs/index.html#films)
- [Can the Zero plug in without screws?](docs/index.html#stuck-screws)
- [A pin bent while you were hammering.](docs/index.html#stuck-pins)
- [The laptop can’t find the Pi or the Wi-Fi never joins.](docs/index.html#stuck-find)
- [Python says there is no module named inky.](docs/index.html#stuck-module)
- [It failed to detect an Inky board.](docs/index.html#stuck-detect)
- [The picture hasn’t changed after the stripes test.](docs/index.html#stripes)
- [Your own photo won’t open.](docs/index.html#stuck-heic)
- [The phone page won’t load or InkyPi isn’t running.](docs/index.html#stuck-phone)
- [The log says no EEPROM or it can’t find a driver for this screen.](docs/index.html#stuck-eeprom)

[I need to switch the Pi off safely.](docs/index.html#shutdown)

#### *Expand* · Can the Zero plug in without screws?

Yes. A Zero can sit in the Inky socket without screws. Use screws only if the holes line up, and stop as soon as each head touches the board. [Back to fitting the screws](docs/index.html#secure).

#### *Expand* · A pin has bent

Stop tapping. Keep the power off and leave the screen disconnected. If the header is partly fitted, ask someone experienced to help remove it without damaging the board. There’s a spare strip in the kit. [Back to fitting the pins](docs/index.html#pins).

#### *Expand* · My laptop can’t find the Pi

Wait two more minutes and try again. Check the hostname, including `.local`. Use the same home Wi-Fi on both devices and avoid guest networks.

If the name still fails, look for pictureframe in your router’s device list. Replace pictureframe.local in the command with the number shown there, for example `192.168.1.20`. Use that number again for the phone page.

If the Pi never appears, check the network supports 2.4 GHz and review your [Wi-Fi settings](docs/index.html#setup). Rewriting the card erases everything on it.

If Windows doesn’t recognise `ssh`, install OpenSSH Client in Optional features and reopen PowerShell.

[Back to signing in](docs/index.html#signin).

#### *Expand* · My password doesn’t work

Use the Pi password you set in Imager. You won’t see letters as you type. Check the username and Caps Lock. If you have to [write the card again](docs/index.html#card), you will lose the software and photos on the card. [Back to signing in](docs/index.html#signin).

#### *Expand* · Python says “No module named inky”

Run the full three-line stripes test, including the first line. You need to select the Python environment each time you reconnect. If the folder is missing, check the installation. [Back to the screen test](docs/index.html#stripes).

#### *Expand* · It failed to detect the Inky board

While you’re signed in to the Pi, open its settings.

```bash
sudo raspi-config
```

Use the arrow keys and Enter. Open **Interface Options**, enable **I2C** and then **SPI**. Choose Finish. Accept a restart if offered, otherwise run `sudo reboot` on the Pi.

Wait a couple of minutes. Reconnect from the laptop.

```bash
ssh frame@pictureframe.local
```

Once signed in, run all three lines again on the Pi.

```bash
source ~/.virtualenvs/pimoroni/bin/activate
cd ~/Pimoroni/inky/examples/spectra6
python stripes.py
```

If detection still fails, [shut down from the laptop](docs/index.html#shutdown-terminal) and unplug the Pi before [checking both rows of pins](docs/index.html#join). [Back to the screen test](docs/index.html#stripes).

#### *Expand* · My photo won’t open

For “File not found”, check the transfer finished and the name is exactly `photo.jpg`, including lower-case letters. For “Cannot identify image”, export a fresh JPEG and copy it across again. [Back to copying a photo](docs/index.html#copies).

#### *Expand* · The phone page won’t open

Check that the Pi has finished restarting and your phone is on the same Wi-Fi. Try `http://` followed by the Pi’s number from the installer or router if the name doesn’t work.

If the page still won’t load, reconnect on your laptop after the restart.

**On your laptop**

```bash
ssh frame@pictureframe.local
```

When the prompt shows frame@pictureframe, check the InkyPi service. Look for `active (running)`.

**On the Pi**

```bash
sudo systemctl status inkypi.service --no-pager
```

If the service failed, this shows the last 30 lines of its log.

```bash
journalctl -u inkypi.service -n 30 --no-pager
```

[Back to sending a photo](docs/index.html#upload).

#### *Expand* · InkyPi reports “No EEPROM” or a missing driver

InkyPi couldn’t identify the screen. [Shut down from the laptop](docs/index.html#shutdown-terminal) and unplug the Pi before you [check the connector](docs/index.html#join). Make sure every pin is lined up. Power up and wait for the Pi to start again.

If the problem continues, check [the service log](docs/index.html#stuck-phone). Note the exact message and your screen model, Inky Impression 7.3″ Spectra 6. Check the [InkyPi support discussions](https://github.com/fatihak/InkyPi/issues) for that combination before changing any drivers. [Back to sending a photo](docs/index.html#upload).

### Step 20 captions

- **Main caption** — Choose the problem that matches what you see.

[Back to steps](#find-a-step)

## Shared wording

### Browser and navigation

- **Browser tab** — Cutie-Pi. Build the picture frame
- **Page description** — A step-by-step build guide for a colour e-ink picture frame, made with a Raspberry Pi Zero 2 W and a Pimoroni Inky Impression.
- **Brand** — Cutie-Pi
- **Skip link** — Skip to the first step
- **Menu button** — Steps
- **Menu accessibility label** — Guide steps
- **Help link** — Get help
- **Room prompt** — Drag to look around

### Model controls and loading text

- **Model instructions** — Drag to rotate, or use the arrow keys. Use plus and minus to zoom and Home to reset.
- **Room instructions** — Drag or use the arrow keys to look around. Press Home to reset.
- **Assembly slider label** — Frame assembly progress
- **Initial model label** — The kit
- **Initial caption** — The finished frame. The picture stays visible without power.
- **Without JavaScript** — The step illustrations are below.

### Copy buttons

- **Button label** — Copy
- **On success** — Copied
- **If manual copying is needed** — Selected · copy manually

### Footer

For more detail, see [Pimoroni's Inky Impression guide](https://learn.pimoroni.com/article/getting-started-with-inky-impression), the [inky examples](https://github.com/pimoroni/inky), [Raspberry Pi Imager](https://www.raspberrypi.com/documentation/computers/imager.html), and [InkyPi](https://github.com/fatihak/InkyPi).

[Printable card for the box](docs/card.html) · [Parts list](https://github.com/dan-burnage/Cutie-Pi#parts)

#### Inspiration and references

Grokbot planned this beginner’s kit around [InkyPi by fatihak](https://github.com/fatihak/InkyPi), the main inspiration for Cutie-Pi. InkyPi is the free software that lets you send photos from your phone. It’s licensed under [GPL-3.0](https://github.com/fatihak/InkyPi/blob/main/LICENSE). The original InkyPi build inspired us to use an IKEA RÖDALM frame and cut an opening in the back.

- [InkyPi community creations](https://github.com/fatihak/InkyPi/blob/main/docs/community.md) show other ways to fit the screen, including RÖDALM surrounds and stands.
- [Pimoroni’s fitting guide](https://learn.pimoroni.com/article/getting-started-with-inky-impression) explains how to connect the Pi, protect the glass and identify the brown film over the screw holes.
- [Pimoroni’s Inky Impression specifications](https://shop.pimoroni.com/products/inky-impression) helped match the screen to the Pi Zero 2 W.
- [E Ink Photo Frames’ DIY guide](https://einkphotoframes.com/guides/diy-e-ink-frame) helped us compare parts and prices for the screen and Pi.
- [Waveshare’s PhotoPainter guide](https://docs.waveshare.com/ESP32-S3-PhotoPainter/Instructions-For-Use) showed how a ready-made frame compares with a DIY kit.

## 3D labels

### When pointing at a part

- **Small board** — Pi Zero 2 W
- **Pins** — 40-pin hammer header
- **Display board** — Inky Impression
- **Picture area** — E Ink panel
- **Card** — microSD card
- **Card reader adapter** — SD adapter
- **Laptop in step 07** — Laptop SD slot
- **Laptop in steps 12 and 13** — Laptop photos
- **Lead in step 08** — Micro USB lead
- **Wall plug** — Power supply
- **Phone** — Send a photo
- **Foam** — Foam insert
- **Mount** — White picture mount
- **Clear front** — Clear plastic front
- **Lead in step 18** — Straight micro USB lead
- **Back panel** — Back board and stand
- **Frame** — RÖDALM frame
- **Both screws** — Screw
- **Extra socket** — Spare female connector

### On the illustrated phone

- **App name** — InkyPi
- **Photo heading** — Photo
- **Send button** — Update Now

## Image descriptions

These descriptions are read aloud by screen readers. Select the name of a picture to view it.

- **[02 · Power supply](docs/images/models/supply.webp)** — White UK power supply with three rectangular pins
- **[03 · Male header](docs/images/models/hammer.webp)** — Hammer header with exposed pins on both sides of a thin strip
- **[03 · Spare female connector](docs/images/models/booster.webp)** — Socket extension with a tall black body and pins on one side
- **[03 · Pi with components facing up](docs/images/models/bare.webp)** — Pi with chips facing up, two rows of gold holes across the top and silver USB sockets at the bottom right
- **[03 · Short ends](docs/images/models/pins.webp)** — Short ends above the Pi, with the long pins pointing up
- **[03 · Pin detail](docs/images/models/detail.webp)** — The small bumps that grip the holes are on the short ends
- **[03 · Fitted header](docs/images/models/seated.webp)** — The strip sits flat against the Pi with both rows of long pins upright
- **[04 · Inky socket](docs/images/models/rear.webp)** — Back of the Inky with a long horizontal socket under the lettering and a short vertical connector at the bottom left.
- **[04 · Loose Pi](docs/images/models/loose.webp)** — Loose Pi below the socket. Arrows point to the two inserts at its ends.
- **[04 · Aligned Pi](docs/images/models/aligned.webp)** — Fitted Pi covering the socket. Only the two holes beside the pins line up.
- **[05 · Gap at the screw hole](docs/images/models/gap.webp)** — A gap between the underside of the green Pi and the brass insert, circled in turquoise
- **[05 · Fitted screws](docs/images/models/supported.webp)** — Two screw heads resting on the Pi beside the pins, with both holes by the USB sockets empty
- **[06 · Memory card and adapter](docs/images/models/card.webp)** — 8 GB microSD card beside its larger SD adapter
- **[07 · Laptop reader](docs/images/models/adapter.webp)** — The microSD card lined up with the opening in the SD adapter, beside the laptop’s SD slot
- **[08 · Power lead and card](docs/images/models/power.webp)** — The power lead lines up with the middle socket marked USB. The microSD card enters from the right with its contacts facing the underside of the board.
- **[17 · Screen film](docs/images/models/screen-film.webp)** — A separate clear protective sheet curling away from the Inky with the red tab
- **[17 · Detached stand](docs/images/models/pieces.webp)** — Stand leg separate from the diagonal hinge on the pre-cut back
- **[17 · Matching openings](docs/images/models/cutout.webp)** — Matching T-shaped openings in the back and foam with smaller clearances in the foam
- **[18 · Frame films](docs/images/models/films.webp)** — The first film with black recycling marks peeling off the rigid IKEA front
- **[18 · Clear front](docs/images/models/front.webp)** — The rigid clear front lowering into the face-down birch frame
- **[18 · White mount](docs/images/models/fit.webp)** — White card mount sitting between the clear plastic and the picture side of the Inky
- **[18 · Cable channel](docs/images/models/routed.webp)** — Straight lead in the middle socket coming out through the stem of the T
- **[18 · Refitting the stand](docs/images/models/refit.webp)** — The raised leg sliding into the diagonal hinge clear of the lead
- **[19 · Finished frame](docs/images/models/finished.webp)** — The completed picture frame standing on the coffee table with a baby portrait on screen

## Printable card

[View the card](docs/card.html)

- **Browser tab** — Cutie-Pi card
- **Heading** — Cutie-Pi
- **Opening line** — Build your own picture frame. Set aside an afternoon and open the guide on your laptop.
- **QR code description** — QR code for the build guide
- **Web address** — dan-burnage.github.io/Cutie-Pi
- **Closing line** — Start by checking the kit. If the screen already shows a picture, that’s normal.
- **Print button** — Print the card

[Back to steps](#find-a-step)
