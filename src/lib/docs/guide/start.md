# Before You Start

Never made a circuit board? Good, this guide is for you. This page shows the whole path and gets your project folder ready.

## The whole path

| Step | What you do | Page |
| --- | --- | --- |
| 1 | Make your repo and journal | This page |
| 2 | Pick your parts | [Choosing Parts](/docs/guide/parts) |
| 3 | Draw the schematic, then the PCB | [Hardware Guide](/docs/guide/hardware) |
| 4 | Model the case around the PCB | [Designing the Case](/docs/guide/case) |
| 5 | Write the firmware and test it in a simulator | [Firmware Guide](/docs/guide/firmware) |
| 6 | Check your files and submit | [Submitting](/docs/guide/submit) |
| 7 | **After you're approved:** order, solder, flash | [Ordering and Building](/docs/guide/build) |

> **Don't buy anything before step 7.** The money comes after your design is approved, and you'll almost certainly change a part while you design.

You can go back and forth between steps. Most people move something on the PCB after they start the case.

## Words you'll see a lot

- **PCB**: printed circuit board. The board your parts are soldered to.
- **Schematic**: a drawing of which pin connects to which. It shows connections, not where parts sit.
- **MCU**: the tiny computer on your board. Ours is the XIAO ESP32-C3.
- **Firmware**: the code that runs on the MCU.
- **BOM**: bill of materials. The list of every part, with prices and links.
- **Gerbers**: the files a factory uses to make your PCB.
- **STEP**: a 3D model file that every CAD program can open.

## Things to install

All free. You don't need them all today: each page tells you when.

- [KiCad](https://www.kicad.org/download/) for the PCB. This needs a real computer (Windows, macOS or Linux), not a Chromebook or tablet.
- [Onshape](https://www.onshape.com/en/education/) for the case. It runs in the browser, so there's nothing to install.
- [Arduino IDE](https://www.arduino.cc/en/software/) for the firmware.
- [Python](https://www.python.org/downloads/), for the small tool that imports parts into KiCad.

You'll also need a [GitHub](https://github.com/signup) account, and the [Hack Club Slack](https://hackclub.com/slack) so you can ask for help in **#tamagotchi**.

## Make your repo

A **repo** (repository) is your project's folder on GitHub. It's where reviewers look at your work.

1. Sign in to GitHub and open [github.com/new](https://github.com/new).
2. Give it a name, like `my-tamagotchi`.
3. Choose **Public**. Reviewers can't open a private repo.
4. Turn on **Add README**.
5. Click **Create repository**.

Now get a copy on your computer. The easiest way is [GitHub Desktop](https://desktop.github.com/):

1. Install it and sign in.
2. Choose **File → Clone repository**, pick your repo, and click **Clone**.
3. Work inside that folder from now on.

### Set up your folders

Make these inside your project folder. The names are a suggestion, but a clear layout makes your project easy to review. GitHub only shows a folder once there's a file in it:

```
my-tamagotchi/
├── README.md        what it is, with pictures
├── JOURNAL.md       your journal
├── BOM.csv          your parts list
├── PCB/             KiCad files, a libs folder, Gerbers.zip
├── CAD/             case .step and source file
├── images/          pictures for your journal
└── firmware/        your code
```

### Save your work with commits

A **commit** is a saved snapshot of your project. In GitHub Desktop:

1. Write a short summary of what you changed, like "Add buttons to schematic".
2. Click **Commit**.
3. Click **Push origin** to send it to GitHub.

**Commit every time you stop working.** One giant commit at the end gets sent back, because nobody can see how you made it.

## Start your journal now

1. On your repo's GitHub page, click **Add file → Create new file**.
2. Name it exactly `JOURNAL.md`.
3. Write your first entry, even if all you did today was make the repo.
4. Click **Commit changes**.
5. In GitHub Desktop, click **Fetch origin**, then **Pull origin**. Now it's on your computer too.

To edit it on your computer, use any plain text editor, like Notepad, TextEdit or [VS Code](https://code.visualstudio.com/).

 Your journal is how we count your hours, and you can't get hours back that you didn't write down. [On Journaling](/docs/journaling) shows what a good entry looks like.

**Adding a picture:** save it in an `images` folder in your project, then write this in the journal:

```md
![What the picture shows](images/schematic-v1.png)
```

Push, then open `JOURNAL.md` on GitHub to check that it shows up. To take a screenshot, press **Windows + Shift + S** on Windows, or **Cmd + Shift + 4** on a Mac.

## Plan your tamagotchi

Before you open KiCad, spend a few minutes with paper:

- Who is your pet? What does it need, and how does it react?
- What shape is it?
- How will **yours** be different from the one in the guide? A new shape, a new part, a new game.

Draw it, take a photo, and put it in your journal.

---

## Next

Go to [Choosing Parts](/docs/guide/parts).
