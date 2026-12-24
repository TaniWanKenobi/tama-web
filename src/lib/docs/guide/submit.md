# Submitting

Your design is done. This page turns it into a project we can approve. Plan about an hour for it.

## 1. Make your BOM

Your **BOM** lists every part someone needs to build your tamagotchi. Make a spreadsheet in Google Sheets or Excel, and download it as `BOM.csv`.

Use these columns:

```
Item,Part number,Quantity,Unit price (USD),Total (USD),Link
Seeed Studio XIAO ESP32-C3,XIAO-ESP32-C3,1,4.41,4.41,https://www.seeedstudio.com/Seeed-XIAO-ESP32C3-p-5431.html
```

- **Use the exact name.** "Seeed Studio XIAO ESP32-C3", not "microcontroller".
- **Count what you must buy, not what you need.** Many shops have a minimum. You need 3 buttons, but LCSC sells this one in packs of 50.
- **Include everything:** the PCB, screws, inserts, and shipping for each shop.
- **Include parts you already own**, and note that you have them.
- **Add up the total** in the last row.

To get real shipping prices, put everything in the shop's cart and enter your address, but **don't pay**. [Ordering and Building](/docs/guide/build#order-the-pcb) shows how to get the PCB price.

## 2. Write your README

Your README is the first thing a reviewer sees. Copy this and fill it in, in your own words:

```md
# Your tamagotchi's name

![The full 3D model](CAD/render.png)

What it is, and what makes it different.

## Why I made it

## How to use it

What each button does. What the pet does.

## How to build it

Anything that isn't obvious: which part goes in first, which way
the buzzer faces, how to flash the firmware.

## Pictures

![The PCB](PCB/pcb.png)
![The schematic](PCB/schematic.png)

## Parts

| Part | Quantity | Price | Link |
| --- | --- | --- | --- |
```

The picture paths must match your real file names, including capital letters. Open your repo on GitHub and check that every picture shows up.

## 3. Check your files

| What | File |
| --- | --- |
| KiCad project | `.kicad_pro`, `.kicad_sch`, `.kicad_pcb` |
| Your imported parts | the whole `PCB/libs` folder |
| Gerbers and drill files | one `.zip` |
| Case | `.step`, plus `.f3d` or a public Onshape link |
| Firmware | the folder with your `.ino` file |
| Parts list | `BOM.csv` |
| Journal | `JOURNAL.md` |

If you changed the board after exporting, export the Gerbers and the STEP file again.

## 4. Test it like a stranger

1. Push your last commit.
2. Open your repo in a **private browser window**. If you see a 404 page, it's still private: go to **Settings → General → Danger Zone → Change visibility**.
3. Click through every file and link.
4. Drop your Gerber zip into [JLCPCB's Gerber viewer](https://jlcpcb.com/RGE), or their quote page. Do you see your board, with holes?
5. Ask someone in **#tamagotchi** to look it over.

## 5. Go through the checklist

Read the [checklist in the Rules](/docs/submission-guidelines#checklist-before-you-submit) one line at a time. Missing anything there gets your project sent back.

## 6. Submit

Fill out the submission form: **[DECIDE: form link]**

Have these ready: your repo link, a still picture of your design, a short description, your hours from your journal, and your name, email, birthday and mailing address.

## If it gets sent back

That's normal, and it isn't a rejection. The reviewer tells you what's missing. Fix it, commit, and submit again.

---

## Next

Approved? Go to [Ordering and Building](/docs/guide/build).
