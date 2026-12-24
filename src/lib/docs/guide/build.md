# Ordering and Building

**Start this page only after your design is approved** and you have your grant card. Read [Project Funding](/docs/funding) first, so you know what you can buy.

## Before you pay

- [ ] Your Gerber files are from your **latest** board. Changed anything? Export them again.
- [ ] You ran DRC one last time.
- [ ] Every part in your cart is on your BOM, with the same part number.
- [ ] Print your board at 100% size on paper (**File → Print** in KiCad). Does everything look the right size? Does your USB-C cable reach the edge?

## Order the PCB

[JLCPCB](https://jlcpcb.com/) makes your board from your Gerber zip. You need an account, and **if you're under 18, a parent or guardian has to agree to it.**

1. Click **Order now** and upload your Gerber `.zip`.
2. **Look at the preview.** You should see your outline, your text and all the holes. No holes means the drill files are missing from your zip.
3. Check the size, and that it says **2 layers**.
4. Set the quantity to **5**, the smallest you can order.
5. Leave everything else on its default. Extra options can raise the price.
6. Add it to your cart, and pick the cheapest shipping you can wait for.

Boards up to 100 × 100 mm start at [$2 for 5](https://jlcpcb.com/help/article/how-do-i-place-an-order), before shipping. Price much higher? An option probably changed.

You don't need their assembly service: you'll solder the parts yourself.

## Order the parts

**From LCSC:** search for each part number, and add at least the minimum amount.

- [C5248080](https://www.lcsc.com/product-detail/C5248080.html), screen: 1
- [C2888493](https://www.lcsc.com/product-detail/C2888493.html), buttons: 50 (the minimum)
- [C49246964](https://www.lcsc.com/product-detail/C49246964.html), buzzer: 10 (the minimum)

Out of stock? Don't swap in a lookalike without checking its pins and size against your footprint. Ask in **#tamagotchi**.

LCSC and JLCPCB ship separately by default. You can sometimes [combine the two orders](https://www.lcsc.com/faqs/ordering-quotation/combine-lcsc-jlcpcb-orders), but read all the steps **before** you pay for either one, because you can't change the address later.

**Everything else on your BOM:** screws, inserts, and the battery and its connector if you use one.

**From Seeed:** the [XIAO ESP32-C3](https://www.seeedstudio.com/Seeed-XIAO-ESP32C3-p-5431.html). Check that the page says **C3**. It comes with an antenna and two rows of pin headers.

**Save every receipt.** Upload them to HCB right after you order. They must show each item, its price and the total.

## Print the case

Pick whichever you can get:

- **A printer near you:** your own, a friend's, your school's, a library's or a makerspace's.
- **[Print Legion](https://printlegion.hackclub.com/):** Hack Clubbers who print for each other. Read their [guide for requesters](https://printlegion.hackclub.com/docs/requesters), then post in **#printing-legion** on Slack.
- **A printing service**, like [JLC3DP](https://jlc3dp.com/). It takes `.stl` and `.step` files. The cost has to be on the BOM you submitted. Ask in **#tamagotchi** first whether your grant can pay for it.

Print a small test piece first if you can, like just the part around the USB-C hole.

## While you wait

Your XIAO works on its own, so test it as soon as it arrives:

1. Plug it into your computer with a USB-C cable that carries data.
2. In Arduino IDE, pick **Tools → Board → esp32 → XIAO_ESP32C3**.
3. Pick its port in **Tools → Port**. Not sure which one? Unplug it, see which one disappears, and plug it back in.
4. Click **→ (Upload)**.

**No port, or the upload fails?**

1. Try another cable. This is the most common problem.
2. Unplug the board. Hold the tiny **BOOT** button on the XIAO, plug it in, then let go. Upload again.
3. When it's done, press the **RESET** button once.

The screen isn't connected yet, so nothing will show. A finished upload means your XIAO works.

## Solder it

**You'll need** a soldering iron, solder, and good light. The grant doesn't pay for tools, so try your school, a library, a makerspace, or a friend.

**Never soldered before?** Read [Adafruit's soldering guide](https://learn.adafruit.com/adafruit-guide-excellent-soldering) first, and practice on something you don't need.

**Stay safe:** the tip is hot enough to burn you badly. Wear safety glasses, open a window, put the iron in its stand every time, and wash your hands after. If you're new to this, have an adult with you.

### The order matters

**Put every part on the side where you see its outline**, and compare with your 3D view before you solder. A part on the wrong side has all its pins mirrored.

Once the screen is on, it can cover other parts. Go from flat to tall:

1. **XIAO**, flat on the board, without its pin headers. The metal can and the USB-C port face **away** from the board, and the port points to the edge. Solder one corner, check that it's straight, then do the rest.
2. **Battery holes**, only if you use a battery. Turn the board over and melt solder into the two holes, so it reaches the pads under the XIAO. **Don't connect the battery yet.**
3. **Buttons.** Check that the pins are in the right holes before you solder. They're very hard to remove.
4. **Buzzer.** Match the **+** on the buzzer to the **+** on your board.
5. **Screen.** Check that its GND pin goes in the GND hole.

### Check before you plug it in

- [ ] Every pin has solder, and it's shiny and shaped like a small volcano
- [ ] No solder touches two pins at once
- [ ] The screen isn't backwards
- [ ] **If you have a multimeter:** set it to beep mode and touch **3V3** and **GND**. It should **not** beep. Do the same for **BAT** and **GND**.

If it beeps, two pins are touching somewhere. Find it before you plug anything in.

## Upload your firmware

1. Plug in USB-C. **Is anything hot, or does something smell?** Unplug it right away and check for touching pins.
2. Open your `Tamagotchi` sketch and click **→ (Upload)**.
3. You should see "Tamagotchi Init...", and then your pet.

| Problem | Try this |
| --- | --- |
| Screen stays black | Check its four pins, and that SDA is on `D4` and SCL on `D5`. Then try `0x3D` instead of `0x3C` in your code. |
| A button does nothing | Check its solder, then its pin in your code. |
| A button is always pressed | Its pads are on the same side of the switch. Look at the [button section](/docs/guide/hardware#fixing-the-pad-numbering) again. |
| No sound | Check that + goes to `D10`. |
| It doesn't start | Are you holding the button on `D0`? Let go of it while you plug in. |

## Connect the battery

Only once everything works from USB-C.

1. **Check that + on the battery goes to + on the board.** Use a multimeter if you can.
2. Plug it in, and unplug the USB-C cable. Your pet should stay on.
3. Stay with it the first time it charges. If it gets hot or puffy, unplug it and move away.

## Put it together

If your case uses threaded inserts, put them in first. Set the soldering iron about 10 to 20 °C hotter than the plastic was printed at (around 225 °C for PLA). Rest the insert on its hole, and press gently with the iron until it's level. Let it cool before you add a screw.

Then put the board in, check that every button clicks, and close it with the screws. Stop turning when they're snug: plastic breaks easily.

## Show it off

Take photos and a video, and post them in **#tamagotchi**. Add them to your README too, along with your last journal entry: what worked, what broke, and what you'd change.

**You made a tamagotchi from nothing.** 🎉
