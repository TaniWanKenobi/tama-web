# Designing the Case

The case holds your board, protects it, and makes it look like a tamagotchi. You design it around the 3D model of your PCB, so finish the board first.

## The steps

1. Bring your PCB into CAD.
2. Make a bottom shell that holds the board.
3. Make a top shell with openings for the screen and buttons.
4. Add screws to close it.
5. Check that nothing overlaps.
6. Export it.

**New to CAD?** Watch [this amazing Onshape tutorial](https://www.youtube.com/watch?v=d4QzBdcQoe0&list=PLGqRUdq5ULsMDOxmu10AGPDIOkzNYu7D7&index=2) first. The steps below use Onshape, but any CAD program that can open and save STEP files works.

## 1. Bring your PCB into CAD

1. In KiCad's PCB editor, go to **File → Export → STEP / GLB / BREP / XAO / PLY / STL**, choose **STEP**, and keep **Export components** and **Substitute similarly named models** turned on.
2. In Onshape, make a new document. On the free plan every document is public, so don't put anything private in it.
3. Click **+** in the bottom left, choose **Import**, and pick your `.step` file.

**Check that every part is there.** If the XIAO, screen, buttons or buzzer is missing, it has no 3D model in KiCad, and your case will be too small. Reviewers also want every part in the model. To add one, find its STEP file:

- **XIAO:** on the [Seeed wiki](https://wiki.seeedstudio.com/XIAO_ESP32C3_Getting_Started/), under Resources.
- **LCSC parts:** easyeda2kicad already saved them in `libs/lcsc.3dshapes`.
- **Pin headers:** KiCad's own `Connector_PinHeader_2.54mm` footprints already come with one.

In KiCad, double-click the part, open the **3D Models** tab and add the file. If it's in the wrong place, use the **Offset** and **Rotation** boxes until it sits right in the preview. Then export again.

## 2. Measure before you draw

Read these off your 3D model, not from memory:

- the board's length and width
- the tallest part on the front, and the tallest on the back
- where the USB-C port, the screen and each button are
- where the screw holes are

Then leave some space. 3D prints are never exact:

| Where | Extra space |
| --- | --- |
| Between the board and the wall | about 0.5 mm on each side |
| Around the screen and buttons | about 0.5 mm on each side |
| USB-C opening | make it bigger than the **plug**, not the port |

These are starting points, and every printer is different. If you can, print a small test piece first.

> **About the USB-C hole:** I measured my cable's plug with calipers at about 7 × 13 mm, and made the hole 12.5 × 7.5 mm. It works, but it's tight. **Make yours about 1 mm bigger.**

**Decide now: XIAO flat, or on pin headers?** Solder it **flat** unless you have a reason not to. It's thinner, and a battery needs it. Your 3D model should match your choice.

**Are your buttons lower than your screen?** Then a finger can't reach them through a hole in the case. Add a small printed **button cap**: a pin that sits on the button and sticks out of the hole, with a wider rim inside so it can't fall out.

## 3. Draw the shells

1. Start a sketch on the flat face of the board, and use **Offset** on the board's outline to draw a bigger copy around it. That's the inside of your wall.
2. Offset again by about 2 mm for the outside of the wall.
3. **Extrude** the wall down past the tallest part on the back, then close the bottom.
4. Do the same upward for the top shell. Cut openings for the screen and buttons.
5. Cut the USB-C opening. Add one for the battery too, if you have one.

This is one of my sketches:

![Sketch of the case](https://cdn.hackclub.com/019c5c8f-7d48-7dc5-9f80-8dcef93f84e0/image.png)

And these are the shells I got from it:

![Case shell with the board inside](https://cdn.hackclub.com/019c5985-794b-78d8-bbec-b885edabe178/image.png)

![Case shell](https://cdn.hackclub.com/019c5983-207f-747f-b33a-d92806aac17e/image.png)

I made the back with 3D-printed **standoffs** (small posts the board rests on), and added large **fillets** to round the edges. I left a gap between the board and the top half of the case:

![Back of the case with standoffs](https://cdn.hackclub.com/019c5c85-9499-7b71-b5ed-3d3325909b62/image.png)

Then I cut holes for the battery and the USB-C port:

![USB-C opening](https://cdn.hackclub.com/019c5c85-ee74-7721-ab42-03937224ebe6/image.png)

![USB-C opening from the side](https://cdn.hackclub.com/019c5c87-d8d2-7de5-bc94-b7690c845c4c/image.png)

**Your board can change too.** My pin headers overlapped with the buzzer, so I went back to KiCad and moved the buzzer to the middle:

![Buzzer moved to the middle of the board](https://cdn.hackclub.com/019c5a0c-fc35-7127-b439-55fb132f13c3/image.png)

If you change the board, export the STEP file again and check the case again.

## 4. Close it with screws

The parts must be held by screws, clips or a snap fit, not tape or glue. My case uses M3 screws that go into brass **threaded inserts**, small metal nuts you melt into the plastic:

![The parts of my tamagotchi, spread out](https://cdn.hackclub.com/019c5fac-e2db-73dc-9d46-40b499d3461a/image.png)

**The hole for the insert depends on the insert you buy**, so check its listing. For example, [CNC Kitchen's M3 inserts](https://www.cnckitchen.com/blog/are-our-heat-set-insert-datasheets-wrong) need a 4.0 mm hole, and they suggest drawing it as 4.2 mm because printed holes come out a bit small. Make the hole about 1 mm deeper than the insert, and print a test piece.

**No inserts?** You can also make the two halves snap together, or use a normal nut in a hexagon-shaped pocket.

**How long should the screws be?** Add up the thickness of everything the screw goes through, plus the length of the insert or nut. Mine are M3 × 8 mm. Put the exact screws and inserts on your BOM.

**Decide how you'll print it now**, not later, because a paid print belongs on your BOM. Your options are in [Ordering and Building](/docs/guide/build#print-the-case).

## 5. Check that it fits

Use the **section view** tool to cut your model in half on screen. Look for places where two parts are in the same spot:

![Section view](https://cdn.hackclub.com/019c5c89-1791-78d6-9b35-902744dcb72a/image.png)

- [ ] The board fits inside, with a gap all around
- [ ] Nothing touches the screen's glass
- [ ] The buttons can be pressed from outside
- [ ] The USB-C plug fits, and so does its plastic cover
- [ ] The buzzer has a small hole near it, so you can hear it
- [ ] You can put it together: every screw can be reached with a screwdriver
- [ ] The battery isn't squeezed, and no screw or pin can poke it

## 6. Export it

Put these in your `CAD` folder:

- [ ] **One `.step` file of everything together**: case, board and all parts
- [ ] **The source**: a public Onshape link in your README, or the `.f3d` file from Fusion
- [ ] **An `.stl` file for each printed part**, for the 3D printer
- [ ] **A picture** of the finished model

To export from Onshape, right-click the tab at the bottom, choose **Export**, and pick **STEP**. For the 3D printer, right-click **each printed part** in the **Parts** list and export it as its own **STL**, with the units set to millimeters. If you export the whole tab, the board gets mixed in. To make the link public, click **Share** and check that anyone with the link can view it.

## It took me a while too

**Design is an iterative process.** I spent about 20+ hours adjusting everything to look as pretty as possible! My first tries didn't look nice at all. I also tried the battery in a few places before I found that standing it up works best.

Don't follow my case 1:1. This was my process, and yours will be different! You can look at my [Onshape document](https://cad.onshape.com/documents/fa5791d8e7f345b436054923/w/ad8e09905eb572b0a8a40e9d/e/e81f06aa82a76dd04f8e6832?renderMode=0&uiState=6990af61d8ec4667253f72ea) for ideas, and open the feature tree to see every step I took.

Stuck? Ask in **#tamagotchi**. You're not alone.

---

## Next

Go to the [Firmware Guide](/docs/guide/firmware).
