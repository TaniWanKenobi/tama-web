# Rules

Read this before you start, and again before you submit. **Missing anything on the [checklist](#checklist-before-you-submit) gets your project sent back**, and most of it takes 5 minutes to fix.

## The short version

- You design a tamagotchi: the PCB, the case and the firmware.
- It has to be your own design, and finished enough that someone else could build it.
- You keep a journal while you work.
- Once your design is approved, you get up to **$50** to build it.

## Who can join

Anyone aged 13 to 18, anywhere in the world. You stop being eligible on your 19th birthday. Hack Club's [terms](https://hackclub.com/privacy-and-terms) apply too.

- Submissions open: January 1, 2027
- Last day to submit: **[DECIDE: end date. START HERE currently says March 31, 2027]**
- Projects per person: **[DECIDE: one each, or more?]**
- Working with a friend: **[DECIDE: are teams allowed, and do they share one $50 grant?]**

## What your project needs

- **It's a tamagotchi.** A small device with a screen, a way to interact with it, and a pet that reacts to you.
- **It's yours.** Following the [Hardware Guide](/docs/guide/hardware) is great, but don't hand in the guide's tamagotchi unchanged. Give it a new shape, new features, your own pet.
- **It has all three parts.** A PCB you designed, a case that fits it, and firmware written for your board. The firmware can be untested until you've built the device, but it has to be real code.
- **It would work.** Every part is in the 3D model, the board fits the case, and the parts are held by screws, clips or a snap fit, not tape and hope.
- **It's open source.** Everything is in a public GitHub repo, so anyone could build one from scratch.
- **The PCB is 100 × 100 mm or smaller.** Bigger boards cost a lot more to make.

## The $50 cap

**[DECIDE: confirm the prize funding before this page goes live]**

- The grant is **up to $50 per project**. You get what your BOM (bill of materials) costs, not $50 automatically.
- It pays for your PCB and the parts on your BOM. Tools, software and spares don't count.
- Shipping and tax: **[DECIDE: do they count toward the $50? The guide's own BOM is $50.33 with them]**
- Over $50: **[DECIDE: can people pay the difference themselves, or must the design fit the cap?]**
- Hours: **[DECIDE: is there a minimum, and do approved hours change how much you get?]**

Don't order anything before you're approved. How the money reaches you, and what you can spend it on, is in [Project Funding](/docs/funding).

## Journaling

Hardware design doesn't show up in a time tracker, so **your journal is how we count your hours.**

- Keep it in a file called `JOURNAL.md` in your repo.
- Write an entry every time you work, not all at once at the end.
- Start each entry with the date and how long you worked. Be honest: 40 minutes is 40 minutes, not an hour.
- Say what you did, why, and what went wrong. Add screenshots.
- Write it yourself. No AI-written entries.

A thin journal means fewer approved hours. [On Journaling](/docs/journaling) shows what a good entry looks like.

## Not allowed

- ❌ Copying someone else's design, or using parts of one without credit
- ❌ AI-generated designs, art, READMEs or journals
- ❌ Claiming hours you didn't work
- ❌ Submitting the same work to another Hack Club program. If you add to an older project, only the new work counts, so tell us what's new.
- ❌ School assignments, paid work, or projects made for a hackathon outside Hack Club

AI help with firmware: **[DECIDE: how much is OK? Hack Club's own rules allow it if you put in real work]**

Stolen or fraudulent work gets the project rejected, and can get you banned from Hack Club programs.

## Checklist before you submit

### Your repo

- [ ] It's **public**, and its files and folders are named so a stranger can find their way around
- [ ] **PCB source files**: `.kicad_pro`, `.kicad_sch` and `.kicad_pcb`
- [ ] **Gerbers**, zipped (the file you'd upload to JLCPCB)
- [ ] **Case**: a `.step` file of the full 3D model, plus the source (`.f3d`, or a public Onshape link). An `.stl` alone isn't enough.
- [ ] **Firmware** source code
- [ ] **BOM** as a `.csv`: every part with its exact name ("Seeed Studio XIAO ESP32-C3", not "microcontroller"), quantity, price and link, plus the total. Include parts you already own.
- [ ] **`JOURNAL.md`**, with a date, time spent and screenshots in every entry
- [ ] **More than one commit.** Commit as you go: many hours of work in one giant commit gets sent back.

### Your README

- [ ] What it is, and what makes it yours
- [ ] Why you made it
- [ ] How to use it (the buttons, what the pet does)
- [ ] How to build it: anything that isn't obvious from the PCB
- [ ] Pictures: the full 3D model assembled, and your PCB with its components

### Your design

- [ ] Every part is in the 3D model, and the board fits the case
- [ ] The PCB is 100 × 100 mm or smaller
- [ ] The total on your BOM fits the [$50 cap](#the-50-cap)
- [ ] Someone else has looked it over. Ask a friend or post it in **#tamagotchi**: it's easy to miss things.

## Submit

Fill out the submission form: **[DECIDE: form link. The Submit button on the home page is still a stand-in]**. You'll need:

- your repo link,
- a screenshot or render of your design (a still image, not a GIF or video),
- a short description,
- your hours, matching your journal,
- your name, email, birthday and mailing address, so we can confirm you're a teenager and send your grant.

## What happens next

A reviewer checks your repo against this page. If something's missing, we'll tell you what to fix and you can submit again. Once you're approved, you get your grant: see [Project Funding](/docs/funding).

Not sure about a rule? Ask in **#tamagotchi** on the [Hack Club Slack](https://hackclub.com/slack) before you submit.
