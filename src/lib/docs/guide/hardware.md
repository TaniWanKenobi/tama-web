# Tamagotchi PCB Tutorial

<div class="-mt-4">
  <small><em>Made by @TaniWanKenobi</em></small>
</div>

> **Note:** This page builds my example. Yours should NOT end up the same! Change the shape, add a feature or a part, and make it your own :D The [Rules](/docs/submission-guidelines#what-your-project-needs) say what counts.

---

**Before this page:** make your repo in [Before You Start](/docs/guide/start), and pick your parts in [Choosing Parts](/docs/guide/parts).

## Installing KiCad

Download KiCad from the official site: **[https://www.kicad.org/download/](https://www.kicad.org/download/)**

1. Go to the download page and select your operating system (Windows, macOS, or Linux).
2. Download the latest **stable release** (KiCad 10.x).
3. Run the installer and follow the on-screen instructions (the defaults are fine).
4. When prompted, make sure to **install the default libraries** (they're selected by default).
5. Launch KiCad and create a new project (**File → New Project** or **Ctrl+N**). Save it inside a `PCB` folder in your project folder, so it's easy to upload later.

What are the default libraries?

> KiCad ships with a large set of schematic symbols, PCB footprints, and 3D models. These cover most common components (resistors, capacitors, connectors, etc.) so you don't have to create them from scratch. You'll still need to import specialty parts (like the XIAO or OLED), but the defaults cover the basics.

> **New to KiCad?** Read the official getting started guide before continuing:
> [KiCad 10.0: Getting Started](https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html)

---

## Creating the Schematic

The XIAO-ESP32-C3 will be used as the MCU in this guide! This is because it's tiny and includes WiFi, Bluetooth, and built‑in battery charging, which makes it perfect for this.

What is an MCU?

> MCU stands for **Microcontroller Unit**, the tiny computer (brain) of your project. It runs your code and controls all the other components (display, buttons, buzzer, etc.). The XIAO-ESP32-C3 is the MCU we're using here.
>
> That said, other MCUs are worth knowing about. The RP2040 is a good pick if you don't need wireless: dual-core, and has really good documentation! The nRF52840 is the go-to for low power BLE projects, with sleep currents that blow the ESP32 out of the water. For this project the C3 wins because it's affordable, has WiFi and BLE built in, and includes onboard LiPo charging so no external charger chip is needed. I use the C3 for those reasons.

Useful schematic editor keybinds

> | Key        | Action                                       |
> | ---------- | -------------------------------------------- |
> | **A**      | Add a symbol (component)                     |
> | **W**      | Draw a wire                                  |
> | **P**      | Add a power symbol (VCC, GND, 3V3, etc.)     |
> | **L**      | Add a net label                              |
> | **M**      | Move a component                             |
> | **R**      | Rotate a component                           |
> | **G**      | Grab/drag a component (keeps wires attached) |
> | **E**      | Edit component properties                    |
> | **C**      | Copy a component                             |
> | **Delete** | Delete selected item                         |
> | **Ctrl+Z** | Undo                                         |
> | **Ctrl+S** | Save                                         |

### Importing the MCU

The XIAO isn't in KiCad's default libraries, so you download it from Seeed, the company that makes it. You need two files, one for the schematic and one for the PCB:

- [Schematic symbols](https://files.seeedstudio.com/wiki/XIAO-KiCad-Library/XIAO_Series_SCH_Symbols.zip)
- [PCB footprints](https://files.seeedstudio.com/wiki/XIAO-KiCad-Library/New_XIAO_Series_Footprints.zip)

(They're also at the bottom of the [Seeed wiki page](https://wiki.seeedstudio.com/XIAO_ESP32C3_Getting_Started/) for this board.)

What's the difference between a symbol and a footprint?

> A **symbol** is the drawing of a part in your schematic: a box with named pins. A **footprint** is the real shape of its copper pads on the PCB. KiCad joins them by **pin number**: symbol pin 5 goes to footprint pad 5. If the numbers don't match, the wires go to the wrong place.

**Install them:**

1. Make a folder called `libs` in your `PCB` folder, and unzip both files into it.
2. Rename the unzipped footprint folder from `New_XIAO_Series_Footprints` to `Seeed_Studio_XIAO_Series.pretty`. KiCad footprint libraries are folders whose names end in `.pretty`. Open it: you should see `.kicad_mod` files right away. If there's another folder inside, use that inner one instead.
3. Open your schematic (double-click the `.kicad_sch` file in KiCad's main window).
4. Go to **Preferences → Manage Symbol Libraries**, open the **Project Specific Libraries** tab, click the folder button and pick `Seeed_Studio_XIAO_Series.kicad_sym`.
5. Go back to KiCad's main window and open **Preferences → Manage Footprint Libraries**. Open the **Project Specific Libraries** tab, click the folder button and pick the `Seeed_Studio_XIAO_Series.pretty` folder.

Now, in the schematic, press **A** (Add Symbol), search for `XIAO-ESP32-C3-SMD`, and click to place it. Mine looked like this:

![Xiao](https://cdn.hackclub.com/019d985d-8af2-746a-901e-c897ece4b3fa/image.png)

> **Yours will look different, and that's OK.** Seeed changed the symbol after I took my screenshots. The pins do the same jobs, but some have new names, and **the battery pins have new numbers**. Follow this table, not the numbers in my pictures.

| Pin on your symbol | Name in my screenshots | What we use it for |
| --- | --- | --- |
| 1 · `D0` | `GPIO2_A0_D0` | Button 1 |
| 2 · `D1` | `GPIO3_A1_D1` | Button 2 |
| 3 · `D2` | `GPIO4_A2_D2` | Button 3 |
| 5 · `D4` | `GPIO6_D4_SDA` | Screen SDA |
| 6 · `D5` | `GPIO7_D5_SCL` | Screen SCL |
| 11 · `D10` | `GPIO10_D10_MOSI` | Buzzer |
| 12 · `3V3_OUT` | `3V3` | 3.3 V power for the screen |
| 13 · `GND` | `GND` | Ground |
| 14 · `VBUS` | `5V` | Nothing on this board needs it |
| 21 · `VBAT` | `BAT` (was 15) | Battery + (only if you add a battery) |
| 22 · `GND` | `GND` (was 16) | Battery − (only if you add a battery) |

Free for your own ideas: `D3`, `D6`, `D7` and `D8`. Seeed says to take care with `D0`, `D8` and `D9`, because the chip checks them while it starts up. Buttons on `D0` work, just don't hold that button down while you plug it in.

**Placing power symbols:** press **P**, search for `GND` or `+3V3`, and click to place it. Then press **W** and draw a wire from it to the pin.

**Now, for this tutorial, I will create the base Tamagotchi. Spice your own Tamagotchi up more than this one! Add some flavor!**

I then connect both `GND` pins to GND and `3V3_OUT` to +3V3. My picture also shows +5V on `VBUS` and +BATT on `BAT`. Skip +5V, since nothing here uses 5 V, and only add +BATT to `VBAT` if you want a battery:

![Power connections](https://files.catbox.moe/kgmyi6.png)

## What is 5V? What is GND? What is 3V3?

> #### What "ground" actually means here
>
> Ground is the **reference point** for the entire circuit.
> Think of it as the **zero level** that everything else is measured against.
>
> - Voltage is always measured **relative to ground**.
> - Current flows **from power, through components, back to ground**.
> - Without ground, the circuit has **no return path**, so nothing works.
>
> Ground isn't "negative energy"; it's simply the **other side of the loop**.
>
> [Check this for more information!](https://www.build-electronic-circuits.com/what-is-ground/)
>
> Additionally, here's some ground!
>
> ![grass](https://cdn.hackclub.com/019d1727-e9bb-75dc-87a9-4cf6c6538862/image.png)
>
> #### What voltage is, and why it matters
>
> Voltage is the **electrical pressure** that pushes electrons through the circuit.
>
> - Higher voltage = stronger push
> - Lower voltage = weaker push
>
> Voltage matters because every component is designed to operate within a certain range.
>
> [Check this for more information!](https://battlebornbatteries.com/what-are-volts/?srsltid=AfmBOoq2a-NWzu9QzU4y2rCSIqEydhqyE-QsEUiqbilRdl8T43YO8uKB)
>
> ![low-voltage](https://cdn.hackclub.com/019d1727-ec23-73ad-9ac5-0373f6347d5d/image.png)
>
> #### 5V vs 3V3, why two rails?
>
> The XIAO exposes two voltage rails: **5V** and **3V3**.
>
> - **5V** is powered by USB-C. When running on battery, the LiPo only outputs ~3.7V, not enough to supply this pin, so it gets no power.
> - **3V3** is a stable 3.3V generated on-board, available whether you're on USB or battery.
>
> Most components, the OLED, sensors, logic pins, are rated for **3.3V**, so connect them to 3V3. Too much voltage means too much current, which damages components.

**Why didn't I connect the top pads?** (On your symbol they're pins 15 to 20.)

![](https://files.catbox.moe/ozimcj.png)

I didn't connect them because I don't need JTAG debugging for this project. A JTAG debug cable is a special cable that connects your computer to these pads, letting you pause your program mid-run and inspect exactly what's happening inside the chip line by line. USB-C handles everything we need here.

You may use them if you want, but I didn't because it would complicate the PCB for not much benefit. You might want to use them if you have a really tricky bug that Serial printing can't help you catch, or if you run out of GPIO pins and need extras.

### Adding the OLED Display

The screen, the buttons and the buzzer come from LCSC, a parts shop. A free tool called **easyeda2kicad** turns an LCSC part number into a KiCad symbol, footprint and 3D model.

1. Install [Python](https://www.python.org/downloads/). On Windows, tick **Add python.exe to PATH** if the installer shows it.
2. Open a terminal **in your `PCB` folder**. On Windows 11, right-click inside the folder and choose **Open in Terminal**.
3. Install the tool. On a Mac, type `python3` instead of `python` in both commands:

```bash
python -m pip install easyeda2kicad
```

4. Import all three parts into your `libs` folder:

```bash
python -m easyeda2kicad --full --output libs/lcsc --lcsc_id C5248080 C2888493 C49246964
```

5. Add them to KiCad like you did for the XIAO, under **Project Specific Libraries**: `libs/lcsc.kicad_sym` in **Manage Symbol Libraries**, and the `libs/lcsc.pretty` folder in **Manage Footprint Libraries**.

This keeps the parts inside your project, so they get uploaded with it.

| Part number | What it is | Footprint you get |
| --- | --- | --- |
| [C5248080](https://www.lcsc.com/product-detail/C5248080.html) | 0.96" screen | `OLED-TH_L27.8-W27.2-P2.54_C9900033791` |
| [C2888493](https://www.lcsc.com/product-detail/C2888493.html) | Button | `SW-TH_4P-L4.5-W4.5-P3.00-LS4.8` |
| [C49246964](https://www.lcsc.com/product-detail/C49246964.html) | Buzzer | `BUZ-TH_BD12.5-P6.50-D1.4` |

**Didn't work?** "Python was not found" means Python isn't installed, or the terminal was already open when you installed it, so open a new one. "Can't find the folder" means the terminal isn't in your `PCB` folder, or there's no `libs` folder in it. [This guide](https://hwdocs.hackclub.dev/user-contrib-guides/easyeda2kicad/) has more help.

Now press **A**, search for `HS96L03W2C03` (the screen's part name) and place it. Connect GND to GND, SDA to `D4`, and SCL to `D5`. Use **W** to draw wires between pins!

What are SDA, SCL, and GND?

> - **GND** = Ground, the common reference point for all electrical signals.
> - **SDA** = Serial Data, the line that carries data back and forth over I2C.
> - **SCL** = Serial Clock, the line that provides the timing signal for I2C communication.
>
> I2C is a protocol that lets multiple devices talk over just two wires (SDA + SCL).

Do I need pull-up resistors on SDA and SCL?

> No. I2C does need pull-up resistors on SDA and SCL, but this screen already has them on its own little board (R6 and R7 in its datasheet). If you use a bare screen or a different sensor, check its datasheet first.

I checked the [datasheet](https://www.lcsc.com/datasheet/C5248080.pdf) attached on the LCSC page and found that VCC should be connected to 3V3. Its maximum is 3.3 V, so never connect it to 5V.

![](https://github.com/user-attachments/assets/15b279c4-acc2-40db-b04b-2e664e778855)

I therefore connected it as such

![](https://files.catbox.moe/34nu2g.png)

> **Buying a different 0.96" screen?** Check the pin order printed next to its pins. This one is GND, VCC, SCL, SDA. If yours has GND and VCC the other way around, this footprint would feed power in backwards.

### Adding Buttons

Since a Tamagotchi has three buttons, I decided to add those as well!

Press **A**, search for `SW_Push` (it's in KiCad's own `Switch` library) and place three. Use this simple 2-pin symbol, not the 4-pin one that came from LCSC.

For this, I decided to use an **active‑low** button layout (which is the most common approach).

What does "active-low" mean?

> "Active-low" means the button is considered "pressed" when the signal goes LOW (0V / GND). When the button is not pressed, the internal pull-up resistor keeps the pin HIGH (3.3V). This is the most common button wiring approach because it's simple: you only need the button and a ground connection, no extra resistors.

Each button connects one side to **GND** and the other to a **GPIO pin** with the XIAO's **internal pull‑up** enabled. This makes the pin read **HIGH** when the button is idle, and **LOW** when the button is pressed.

![](https://files.catbox.moe/bclgxg.png)

What is a GPIO pin?

> GPIO stands for **General Purpose Input/Output**. These are the programmable pins on your microcontroller that can be configured as either inputs (to read sensors/buttons) or outputs (to drive LEDs/buzzers). On the XIAO, pins like D0–D10 are GPIOs.

| Button | One side | Other side |
| --- | --- | --- |
| SW1 (right) | GND | `D0` |
| SW2 (middle) | GND | `D1` |
| SW3 (left) | GND | `D2` |

### Adding a Buzzer

I also added a buzzer from [here](https://www.lcsc.com/product-detail/C49246964.html)! Search for `1207-P6.5MM`. Connect **+** to `D10` and **−** to GND.

The buzzer is wired with one pin to a GPIO output and the other to GND, letting the GPIO drive it with a square‑wave tone. This works without extra parts because it's a small **piezo** buzzer (its datasheet says 10 mA). A magnetic buzzer can pull a lot more current and needs a transistor, so check before you swap it.

![](https://files.catbox.moe/4ksaud.png)

### Power & Battery Setup

**The battery is optional.** Your tamagotchi runs fine from a USB-C cable, and the battery isn't in my BOM, so it costs extra. If you skip it, put no-connect flags on `VBAT` and on the `GND` pin next to it (pins 21 and 22), and go to the next step.

The XIAO ESP32C3 has built-in battery charging, so all you need to do is connect a single-cell 3.7 V LiPo battery to the `VBAT` pin. This lets the board run wirelessly and automatically charges the battery whenever you plug in USB-C.

`VBAT` is connected only to the battery because it is a dedicated charging pin, separate from the main 3.3V power rail. GND however is shared across everything on the board, since all components need a common ground reference to work correctly.

Add a `Battery_Cell` symbol, then connect **+** to `VBAT` (+BATT) and **−** to GND:

![](https://files.catbox.moe/wbgbys.png)

> **Careful with LiPo batteries.** Connected backwards or shorted, they can destroy the board or catch fire. Read [the battery section](/docs/guide/parts#battery-optional) before you choose one.

> **Don't forget to place no-connect flags where there aren't connections!**

Press `Q` → click the pin to place the no-connect flag. Do this for every XIAO pin you aren't using, including the debug pads (15 to 20).

![](https://files.catbox.moe/3dtovm.png)

> **Note:** In schematics, inputs are generally placed on the left and outputs on the right. This is a common convention that makes your schematic easier to read, since signal flow goes left to right just like reading a book. You don't have to follow this strictly, but it is good practice to keep things consistent!

### Check Your Schematic (ERC)

**ERC** (Electrical Rules Check) finds missing wires before they end up on your board. Go to **Inspect → Electrical Rules Checker** and click **Run ERC**.

| Message | What to do |
| --- | --- |
| `Pin not connected` | You forgot a wire, or the pin needs a no-connect flag (**Q**). |
| `Input Power pin not driven by any Output Power pins` | Normal here: KiCad doesn't know the XIAO supplies the power. Press **P**, add a `PWR_FLAG`, and wire it to that net. You need one on GND, one on +3V3, and one on +BATT if you have a battery. |

Fix every error, then run it again until there are none.

### Assigning Footprints

This is my final schematic! Take a screenshot of yours for your README and save it as `schematic.png` in your `PCB` folder.

Now let's make the PCB. First, let's assign parts. Go to **Tools → Assign Footprints**, or click this:

![](https://github.com/user-attachments/assets/7fdab501-5c92-4df0-b032-ab40fdc7018a)

A window with three lists opens: libraries on the left, **your parts in the middle**, footprints on the right. For each part:

1. Click the part in the middle.
2. Click its library on the left (the name before the `:` in the table).
3. Double-click the footprint on the right.

**Can't find a footprint?** Turn off the filter buttons at the top, except the one for the library. The pin count filter hides the button footprint, because it has 4 pads and your symbol has 2 pins.


| Part | Footprint |
| --- | --- |
| XIAO (U1) | `Seeed_Studio_XIAO_Series:XIAO-ESP32-C3-DIP-SMD` |
| Screen | `lcsc:OLED-TH_L27.8-W27.2-P2.54_C9900033791` |
| Buttons (all three) | `lcsc:SW-TH_4P-L4.5-W4.5-P3.00-LS4.8` |
| Buzzer | `lcsc:BUZ-TH_BD12.5-P6.50-D1.4` |
| Battery (if you have one) | `Connector_JST:JST_PH_B2B-PH-K_1x02_P2.00mm_Vertical` |

- **XIAO:** pick exactly `DIP-SMD`. It's the only C3 footprint that has both the holes on the sides and the battery pads underneath. Never use a C6 footprint with a C3: the side pins line up, but the battery pads are in different places.
- **Buzzer:** the pins on this one are **6.5 mm** apart. Always check the pin spacing in the datasheet against the footprint. My screenshot shows a 7.6 mm footprint, because I first planned to use a different buzzer. Don't copy it.
- **Battery:** my screenshot shows a plain 2.54 mm pin header. The JST PH connector in the table fits the plug on most small hobby batteries, like [Adafruit's](https://www.adafruit.com/product/1578).

![Footprint assignment](https://files.catbox.moe/mfchm6.png)

Click **Apply, Save Schematic & Continue**, then **OK**. Now open the PCB editor with **Tools → Switch to PCB Editor**, or press this:

![Open PCB viewer](https://github.com/user-attachments/assets/5bbc50fa-dbe2-4ab1-b301-5c360a974529)

---

## Creating the PCB

**Your PCB can be at most 100 × 100 mm!**

You should see something like this:

![PCB editor](https://cdn.hackclub.com/019dae27-a243-7319-835c-ff4e05737e34/screenshot_2026-04-20_225259.png)

To bring your parts in from the schematic, and again after every schematic change:

- Press **F8**, _or_
- Click the **Update PCB from Schematic** button

You can do this anytime you want to refresh the PCB with the latest schematic updates.

### Set Your Track Sizes

Do this before you draw any tracks. Go to **File → Board Setup → Design Rules → Net Classes** and set the **Default** class:

- **Clearance:** 0.2 mm
- **Track width:** 0.25 mm

JLCPCB can go down to 0.1 mm for both, so this leaves plenty of room. For power (+3V3, GND, +BATT), 0.5 mm is better where it fits: add it under **Pre-defined Sizes** in the same window, and pick it from the track width menu at the top before you route.

Then open **Constraints** in the same window and set **Minimum annular width** to 0.18 mm. That's the thinnest ring of copper JLCPCB allows around a hole, so KiCad will now warn you before the factory does.

### Defining the Board Outline

The outline around the board in my picture is the **Edge Cuts** layer, which defines the physical boundary where the PCB will be cut. Yours is empty until you draw it.

**First board? Keep it simple:** select the `Edge.Cuts` layer on the right, pick the rectangle or circle tool, and draw one closed shape. An outline with a gap in it can't be made.

**Want a special shape?** I found the default outline options limiting and wanted to create something more complex. To do this, I:

1. Drew out the edge cuts layer. I just did this on figma, you can do this anywhere!!!
2. Converted the image into a DXF file using an image-to-DXF converter.
3. Imported the DXF file into KiCad (**File → Import → Graphics**), on the `Edge.Cuts` layer.
4. Created a 100×100 mm box as a reference.
5. Used the measuring tool to determine the correct scale.
6. Scaled the outline down so it fit within 100 mm.

![cutout](https://cdn.hackclub.com/019d6fcf-c1dc-7c1b-be3c-a8aac74ded7a/image.png)

You can also use the kicad tools on the right to draw a barrier, they work well! I just wanted to make a cool and unique border. You should try it!

![](https://cdn.hackclub.com/019d6fd1-62ad-753b-81ce-07980f6496e3/image.png)

### Add Mounting Holes

These are the holes for the screws that hold your board in the case. They're the circles in my picture above.

1. Press **A** in the PCB editor and search for `MountingHole_3.2mm_M3`. It fits M3 screws.
2. Place at least two, far apart. Four is sturdier.
3. Keep other parts and tracks at least 3 mm away from them, so the screw heads fit.
4. Right-click each one, open **Properties**, and turn on **Not in schematic**. Otherwise **F8** may remove it.

### Component Placement

**First, I laid my PCB out in a 100×100 box.**

Before you move things around, think about the case:

- The **USB-C port** must be at the edge of the board, facing out, or you can't plug it in.
- The **screen and buttons** go on the front. The XIAO and buzzer can go on the back: press **F** while one is selected to flip it. **Don't solder it on the other side later**, because its pins would be mirrored.
- If you use WiFi or Bluetooth, the C3 needs its small **antenna** (it comes in the box) plugged in. Leave room for it in the case.

Place all of your components inside the board outline. Move components to shorten **ratlines**, which are the straight blue lines.

- **M**: Move a component
- **R**: Rotate a component
- **F**: Flip a component to the other side of the board
- **Ctrl+S** / **⌘+S**: Save (do this often!)

What are ratlines?

> Ratlines (also called "ratsnest lines") are the thin straight lines that show unrouted connections between pads. They indicate which pads need to be connected with copper traces. Your goal is to arrange components so these lines are as short as possible and don't cross each other, which makes routing much easier.

Heres what I ended up with!

![](https://files.catbox.moe/hww8o3.png)

---

## Button Footprint Mismatch

> **Always verify your footprint before finalizing your PCB layout.** Even if a component looks correct in the schematic, the footprint may have incorrect pad numbering that causes your circuit to fail silently. A common red flag: any pin without a net almost always means something went wrong during import.

### Why This Happens

After importing a button from EasyEDA into KiCad, the footprint may look fine at first glance:

![KiCad imported switch footprint](https://cdn.hackclub.com/019d64e0-1e84-77a2-b640-9ae44ec2f111/image.png)

EasyEDA uses a **redundant 4-pin symbol**, showing all four pins separately even though two pairs are internally shorted:

![EasyEDA button symbol](https://cdn.hackclub.com/019d64e1-af44-78ba-9264-cd050bf0913b/image.png)

KiCad uses a **cleaner 2-pin representation**:

![KiCad button symbol](https://cdn.hackclub.com/019d64e4-065a-7b78-947d-76c2c4166b31/image.png)

KiCad's `SW_Push` has only pins 1 and 2, so it uses only pads 1 and 2 of the footprint. But inside this switch, pads 1 and 2 are the **same side** (internally shorted). This means pads that should be electrically separated end up sharing a net, and the button looks pressed all the time, because its pin is always connected to GND.

| EasyEDA pins |  Physical side   | KiCad net |
| :----------: | :--------------: | :-------: |
|     1, 2     | Side A (shorted) |   Net 1   |
|     3, 4     | Side B (shorted) |   Net 2   |

The switch connects **Side A to Side B** when pressed. The footprint must reflect this.

### Confirming with the Datasheet

Verify the pinout using the component's datasheet. If sourcing from LCSC, the datasheet is available directly on the product page. For example:

- [Product page](https://www.lcsc.com/product-detail/C2888493.html)
- [Datasheet](https://www.lcsc.com/datasheet/C2888493.pdf)

![Physical pin diagram](https://cdn.hackclub.com/019d64f2-0ab2-7a97-a6a2-c0e4637bd711/image.png)
![Internal schematic](https://cdn.hackclub.com/019d64f2-5c5b-7c82-8d01-eba0fbff8d62/image.png)

These confirm that **pads 1 and 2 are shorted** (Side A) and **pads 3 and 4 are shorted** (Side B).

### Fixing the Pad Numbering

Renumber the footprint pads to match the correct mapping:

- Pads **1 and 2** (the top two) → renumber both to **`1`**
- Pads **3 and 4** (the bottom two) → renumber both to **`2`**

1. Double-click the footprint in the PCB editor and click **Edit Library Footprint**.

![Edit Library Footprint dialog](https://cdn.hackclub.com/019d64f5-e570-70fe-a8fb-22ab0854085b/image.png)

2. Double-click each pad hole and update the pad number to match the corrected mapping:

![Corrected pad numbering](https://cdn.hackclub.com/019d64f7-c4ab-78f2-adc6-450d63ee774e/image.png)

3. Press `Ctrl+S` to save.

### Applying the Fix

1. Go to **Tools > Update Footprints from Library**.

![Update Footprint from Library menu](https://cdn.hackclub.com/019d64f9-6a84-7663-a0b4-69b215dbb021/image.png)

2. Click **Update**.

The footprint will refresh with the corrected pad numbering: one net on Side A, a separate net on Side B, and the switch bridging them when pressed.

> Does this not work? Try deleting the buttons, and updating from schematic again :)

![](https://cdn.hackclub.com/019d6529-b11d-7d96-830f-c7431f1d8092/image.png)

## The XIAO's Battery Pads

**No battery? Skip this section.**

The battery pads are under the XIAO, where a soldering iron can't reach. So we turn them into holes: you melt solder in from the other side of the board.

This is the footprint before the change. Pads **21** and **22** are the battery pads:

![Xiao](https://files.catbox.moe/5e2aze.png)

1. Double-click the XIAO, then click **Edit Library Footprint**, like you did for the button.
2. Double-click pad **21**. Change **Pad type** to **Through-hole**, and set the hole size to **0.6 mm**.
3. Do the same for pad **22**.
4. Press `Ctrl+S`, then use **Tools → Update Footprints from Library**.

> **Use 0.6 mm, not bigger.** The pad is only 1.1 mm wide, and JLCPCB wants at least 0.18 mm of copper around a hole (0.25 mm is better). A 0.6 mm hole leaves exactly 0.25 mm.

**Don't change the pad numbers.** An older version of this guide told you to. Seeed has since fixed its symbol, so the numbers already match, and changing them would connect your battery backwards. Check yours on the PCB:

- Pad **21** shows **+BATT**
- Pad **22** shows **GND**, and it's the one closer to the USB-C port

That matches Seeed's drawing of the bottom of the board, where **−** is closer to the USB-C port:

![Bottom of the XIAO ESP32-C3](https://files.seeedstudio.com/wiki/XIAO_WiFi/back-label-6.png)

Here are the pins on both sides, if you need them. You're looking at the bottom of the board in the second picture, so left and right are swapped:

![XIAO ESP32-C3 pins, front](https://cdn.hackclub.com/019e9092-784f-741c-8e92-4dabde84ffb6/image.png)

![XIAO ESP32-C3 pins, back](https://cdn.hackclub.com/019e9092-573a-7d08-a428-c32b4c5da3f0/image.png)

---

## PCB Routing

A PCB is made up of multiple layers. Our boards are "two-layer," meaning that they have two layers of copper wire.

What are the PCB layers?

> | Layer                       | Description                                                  |
> | --------------------------- | ------------------------------------------------------------ |
> | **Top & bottom silkscreen** | The white ink layer where you can add art                    |
> | **Top & bottom copper**     | The layers where you make your copper wires                  |
> | **Substrate**               | The actual plastic (usually green) which makes up your board |
> | **Via**                     | The tunnels which connect the top and bottom copper layers   |
>
> ![PCB layers](https://cdn.hackclub.com/019c545f-32f8-71b8-9b46-079aee118944/c2ec73f247fdb1f466903fc86d345fe0f4b47b6f_image.webp)

### Routing Traces

Now it's time to route the PCB! Hit **X** on your keyboard and click anything with a thin blue line poking out of it. It should dim the entire screen, show you which direction you need to go with a thin blue line, and highlight the destination:

![Routing example](https://cdn.hackclub.com/019c5460-5bb4-737a-8875-2d15ef8f3715/image.png)

> **Tip:** Use a [ground plane](https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html#placing_copper_zones) to help with routing and to reduce noise. That's what the red and blue layers are for! Press **Ctrl+Shift+Z**, choose the **GND** net and both copper layers, draw around your whole board, then press **B** to fill it. All your GND pads get connected, so you have fewer tracks to draw. Press **B** again whenever you move something.

**Key routing shortcuts:**

- **X**: Start routing a trace
- **V**: Add a via (switch trace to the other side of the board mid-route)
- **Backspace**: Delete the last trace segment while routing
- **Esc**: Cancel the current route
- **D**: Drag a trace (reposition it without breaking connections)
- **U**: Select the entire trace from the point you click

Join the highlighted points together. If there isn't enough space on the front side, or there is a trace already present that is blocking you, you can route on the back side by clicking **B.Cu** on the right toolbar. If you want to change sides during routing, press **V** and a via will be added, which will transfer your trace to the other side of the board.

> **Important:** Wires and pads of different colors (except golden) can't be connected together directly! You must use a via to the other side.

What is a via?

> A via is a small plated hole that connects a copper trace on one layer of the board to a trace on another layer. Think of it as a tiny tunnel through the PCB. You use them when you can't route a trace on one side because another trace is in the way. Press **V** while routing to drop a via and continue the trace on the other side.

Done? Look at the bottom of the window: the number of **unrouted** connections should be **0**. Your routing is complete!

![Ground plane](https://cdn.hackclub.com/019dafaa-d994-786e-ba6d-d783085a964c/screenshot_2026-04-21_061717.png)

> **Tip:** Place everything based on what shortens the blue lines, and what makes them not cross!

> **Note:** You may notice [stitching vias](https://resources.altium.com/p/everything-you-need-know-about-stitching-vias) in my board (the small holes scattered across the ground plane). **You do NOT need to add these.** They are completely optional for a board like this!
>
> ![Stitching vias](https://cdn.hackclub.com/019db096-d966-7e5a-9882-bcdcac8dcf61/image.png)

---

## Customization

You may have already added some text and art to customize your board like me. If not, you can click **F.Silkscreen** and use the text tool.

**Add these labels, even if you skip the art.** You'll need them when you solder:

- **`GND`** next to pin 1 of the screen
- **`+`** next to pad 1 of the buzzer (the pad connected to `D10`)
- **`+` and `-`** next to the battery connector, if you have one. **`+` is the pad that shows +BATT.** A battery plugged in backwards can catch fire, so check this twice.

Put each label on the same side as the part (`F.Silkscreen` is the front, `B.Silkscreen` is the back).

![Sample text](https://cdn.hackclub.com/019c546c-c7b1-7df9-b96b-68dae071b550/image.png)

To add art, select the **Top Silkscreen Layer** or **Bottom Silkscreen Layer** in the sidebars, then use the KiCad image converter to add custom art.

![KiCad image converter](https://kicad-info.s3.dualstack.us-west-2.amazonaws.com/original/3X/a/3/a3b5fba9b9455697b0d861d48a028c571ec44403.png)

Your board is now beautiful!

---

## Run Design Rules Check

**DRC** stands for **Design Rules Check**. This runs a check that makes sure your board has no interference errors, no components are off the board, and no wires are intersecting. It does **not**, however, confirm that your board works.

![DRC](https://cdn.hackclub.com/019c5876-0777-7c3f-9817-931007221588/27ae0765082623ea2988bbe01ce8cb8a4012b0b8_image.webp)

Go to **Inspect → Design Rules Checker** and click **Run DRC**. This can be confusing, so remember: you can always ask for help!

**Must be fixed:**

- Anything under **Unconnected Items**: a track is missing.
- Every **error** about clearance, shorts, holes or the board edge.
- `Annular width` errors on the screen's four corner holes. They were imported as metal-plated holes with no metal around them. Open the screen in the footprint editor, and change those four pads to **NPTH, Mechanical**. Press **Ctrl+S**, then use **Tools → Update Footprints from Library** and run DRC again.
- `Footprint has malformed courtyard` on the buzzer. It's a small mistake in the imported outline and doesn't affect the board: right-click the message and exclude it.

**Usually fine:** silkscreen warnings (`Silkscreen clipped by...`, `Silkscreen overlap`). Part of your text or art may not get printed, but the board still works.

What are common DRC errors?

> - **Track and copper errors** : clearance violations, track width, annular rings
> - **Via errors** : diameter, micro vias, blind/buried vias
> - **Pad and footprint errors** : pad-to-pad, hole clearances
> - **Edge and board outline errors** : copper edge clearance, silkscreen issues
> - **Zone errors** : copper slivers, starved thermals, unconnected items
> - **Net and connection errors** : missing connections, net conflicts
> - **Courtyard errors** : overlaps, missing courtyards

Once your PCB passes the DRC, it is finished!

In the PCB editor, click **View → 3D Viewer** to see your finished work!

![3D Viewer](https://cdn.hackclub.com/019db09a-41c2-7fad-9dfe-1083224eca73/image.png)

> ![Final](https://cdn.hackclub.com/019db096-d966-7e5a-9882-bcdcac8dcf61/image.png)

---

## Export Your Files

Your board is designed! **Don't order it yet:** you get the money after your design is approved. For now, save these for your repo:

1. **A picture of your board.** In the PCB editor: **View → 3D Viewer**, then **File → Export Image** (or just take a screenshot).
2. **A 3D model of your board, for the case.** In the PCB editor: **File → Export → STEP / GLB / BREP / XAO / PLY / STL**. Choose **STEP**, and keep **Export components** and **Substitute similarly named models** turned on. Without the second one, your screen, buttons and buzzer will be missing.
3. **Your Gerber files.** These are what the factory uses to make your board.

How do I export Gerber files?

> 1. In your PCB editor: **File → Fabrication Outputs → Gerbers (.gbr)**
> 2. Set an output folder (e.g., a new "Gerbers" folder)
> 3. Check that these layers are ticked: `F.Cu`, `B.Cu`, `F.Mask`, `B.Mask`, `F.Silkscreen`, `B.Silkscreen` and `Edge.Cuts`
> 4. Click **Plot**
> 5. Click **Generate Drill Files**, then generate them into the **same folder**. Without them, your board comes with no holes!
> 6. Zip the whole folder
>
> Gerber files are the industry-standard format that PCB manufacturers use to fabricate your board. They contain the copper layers, silkscreen, solder mask and board outline. The drill files say where the holes go.

Changed your board after this? Export all three again, so your files match.

---

## Next: the Case

Go to [Designing the Case](/docs/guide/case).
