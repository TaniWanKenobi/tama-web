# On Journaling

## Why journal?

You're building something new, learning new skills and making new mistakes. In a few years you won't remember most of it. Your journal is the keepsake of that journey, and something others can learn from.

It's also how we review your project. Hardware design doesn't show up in a time tracker, so **your journal is how we count your hours.** A reviewer reads it to check that:

- your decisions make sense (we want your tamagotchi to work!),
- the work is yours,
- the time you claim matches the work you show.

No journal, or a thin one, means fewer approved hours.

## Where to journal

Add a file called `JOURNAL.md` to the top folder of your project's repo. (No repo yet? [Before You Start](/docs/guide/start) shows how to make both.) Write a new entry each time you work on it, newest at the bottom, and commit as you go. Your commit history should tell the same story as your journal.

Start each entry with the date and how long you worked:

```md
## Jan 4 · 2.5 hours

What I did, why, what went wrong, and screenshots.
```

## How to journal

A good journal is a story: your story. You don't need perfect English. Don't use AI to write it: it doesn't know your story, and it shows.

### 1. Explain your decisions, not just your actions

Every entry should answer:

- What did you do?
- Why did you do it that way?
- What problems did you hit, and how did you fix them?

### 2. Screenshot everything

Show the messy middle, not only the finished result. Before and after when you fix something. Schematic, PCB layout, 3D view, case model, the screen showing your first sprite.

### 3. Write down your mistakes

A footprint that didn't fit, a trace you had to reroute, a case that was 2 mm too small. Write it, fix it, show the fix. A journal with no mistakes is a manual, not a journal.

## Do and don't

| Do ✅ | Don't ❌ |
| --- | --- |
| Explain what you did, why and how | Only list what you did |
| Screenshot every meaningful step | Write "I wired it up" or "I did CAD" |
| Describe your mistakes and fixes | Show only the end result |
| Log the time for each entry | Paste AI-written text |

## Example

❌ **Bad:**

> Did the schematic and the PCB. Added a case. It works!

Why these parts? How did you route it? What does the case do? How do you know it works?

✅ **Good:**

> **Jan 6 · 3 hours.** Moved the buttons from the right side to under the screen so it's easier to hold with one hand. That broke my routing: the BTN2 trace now crossed the screen's SDA line, so I moved BTN2 to D3 and rerouted it on the back layer (screenshot). DRC then complained the trace was 0.15 mm, under the 0.2 mm minimum I'd set, so I widened it to 0.25 mm. Next: the case cutout for the new button spot.
