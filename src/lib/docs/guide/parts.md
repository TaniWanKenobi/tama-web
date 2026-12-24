# Choosing Parts

Pick your parts **before** you draw anything. Your schematic, PCB and case all depend on their exact size and pins.

**Don't buy anything yet.** You order after your design is approved.

## The basic parts

These are the parts the [Hardware Guide](/docs/guide/hardware) uses. If it's your first board, use exactly these, and spend your creativity on the shape, the case and the game.

| Part | Exact part | You need | You must buy | Price |
| --- | --- | --- | --- | --- |
| MCU | [Seeed Studio XIAO ESP32-C3](https://www.seeedstudio.com/Seeed-XIAO-ESP32C3-p-5431.html) | 1 | 1 | $4.41 |
| Screen | [0.96" OLED, HS96L03W2C03](https://www.lcsc.com/product-detail/C5248080.html) | 1 | 1 | $2.23 |
| Buttons | [TSC016A04518A](https://www.lcsc.com/product-detail/C2888493.html) | 3 | 50 | $0.55 |
| Buzzer | [1207-P6.5MM](https://www.lcsc.com/product-detail/C49246964.html) | 1 | 10 | $0.58 |

*Prices checked on December 24, 2026, without shipping or tax. They change, so look again before you submit.*

You'll also need:

- **Your PCB**, which you design.
- **Screws** for the case, and threaded inserts if you use them. Mine are M3 × 8 mm screws. You'll know the length once you've [designed the case](/docs/guide/case#4-close-it-with-screws).
- **A USB-C cable that carries data.** Some cables only charge, and the computer won't see your board with one of those.

**Shipping can cost more than the parts.** These are the extra costs on [my own BOM](https://github.com/TaniWanKenobi/tamagotchi):

| What | Cost |
| --- | --- |
| Shipping from LCSC | $14.73 |
| Shipping from Seeed | $6.69 |
| PCB from JLCPCB, plus shipping | $5.40 + $3.30 |
| Threaded inserts and screws | $5.79 + $2.28 |

Yours will be different, because it depends on where you live. Fewer shops means less shipping. The grant is up to $50, and the [Rules](/docs/submission-guidelines#the-50-cap) explain what counts.

## Why these parts?

### Microcontroller: XIAO ESP32-C3

It's tiny (21 × 17.8 mm), has USB-C, runs Arduino code, and can charge a battery without extra parts.

**C3 or C6?** Seeed also makes a [XIAO ESP32-C6](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32C6-p-5884.html) for $5.20. Both work for a tamagotchi:

| | ESP32-C3 | ESP32-C6 |
| --- | --- | --- |
| Price | $4.41 | $5.20 |
| Antenna | Separate, comes in the box | Built in |
| This guide's pictures and steps | ✅ Match | ❌ Don't match |

**Use the C3 if you're following this guide.** My own [example project](https://github.com/TaniWanKenobi/tamagotchi) uses the C6, so its files won't match these pages exactly.

> **Never mix them.** The side pins are in the same places, but the battery pads underneath are not. The symbol, the footprint and the board you buy must all be the same model.

### Screen: 0.96" OLED

It's 128 × 64 pixels, bright, and needs only four wires. The board around it is 27.3 × 27.8 mm, so it's usually the biggest part in your design.

**Same-looking screens can have different pin orders.** This one is GND, VCC, SCL, SDA. If you buy another one, check the names printed next to its pins.

### Buttons

Any small push button works, but the footprint must match the exact one you buy. Check how tall it is too: it has to reach the hole in your case.

### Buzzer

There are two kinds:

- **Passive** (this one): you choose the note, so it can play tunes.
- **Active**: it plays one fixed note when it gets power.

This one is also a **piezo** buzzer, which uses so little current (10 mA) that the XIAO can drive it directly. Some magnetic buzzers need much more, plus a transistor.

Buzzers look alike but have different **pin spacing**. This one is 6.5 mm.

## Battery (optional)

Your tamagotchi works from a USB-C cable. A battery makes it portable, but it costs more and needs more care. **First board? Skipping it is completely fine.**

If you want one, look for all of these:

- [ ] **Single cell LiPo, 3.7 V.** Never two cells in a row.
- [ ] **A built-in protection circuit.** The listing says so.
- [ ] **400 mAh or more.** The XIAO charges at up to 380 mA, and small batteries shouldn't be charged that fast.
- [ ] **It fits in your case**, with a little room around it.
- [ ] **A plug that fits your PCB.** Many small ones use JST PH, with pins 2 mm apart.

For example, [Adafruit's 500 mAh battery](https://www.adafruit.com/product/1578) is $7.95 and 29 × 36 × 4.75 mm, with a JST PH plug and protection. Its connector on the PCB is a [JST B2B-PH-K-S](https://www.lcsc.com/product-detail/C131337.html), sold in packs of 20 for $0.63.

**Check your budget first.** With my shipping costs from above, the basic parts already come to about $46. This battery and connector add $8.58, plus shipping, so you'd go over $50.

**Battery safety:**

- **Check + and − before you plug it in.** Different brands put the wires in different orders, even with the same plug. Compare the red wire with the **+** you print on your PCB. Backwards can destroy your board.
- Never let the + and − wires touch each other.
- Never bend, poke, or squeeze it. Keep screws and sharp solder points away from it.
- There's no off switch in this design, so unplug the battery when you're done.
- Stop using it if it's puffy, hot or damaged, and get an adult's help to throw it away safely.

The C3 can't read how full the battery is unless you add extra parts, so don't plan a battery icon on your first try.

## Adding your own parts

This is a great way to make your tamagotchi yours: a light sensor, a vibration motor, an RGB LED, a tilt sensor. Before you add one, answer these:

1. **Does it run on 3.3 V?** That's what the XIAO gives.
2. **How many pins does it need?** You have `D3`, `D6`, `D7` and `D8` free. I2C parts can share the screen's two pins.
3. **How much current does it need?** Motors need a transistor. Never connect one straight to a pin.
4. **Is there an Arduino library for it?** That saves you hours.
5. **Can you solder it?** Parts with legs that go through holes are the easiest.
6. **Does it have a symbol and footprint?** If LCSC sells it, easyeda2kicad can usually make them.

The answers are in the part's **datasheet**, the PDF linked on its shop page. You don't need to read all of it. Look for "operating voltage", "pin description" and "dimensions".

Not sure? Post the link in **#tamagotchi** before you design around it.

## Start your BOM now

Make a spreadsheet, and add each part as you choose it: its exact name, how many, the price, and the link. [Submitting](/docs/guide/submit#1-make-your-bom) shows the columns.

---

## Next

Go to the [Hardware Guide](/docs/guide/hardware).
