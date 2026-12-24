# Firmware Setup Tutorial

<div class="-mt-4">
  <small><em>Made by @TaniWanKenobi</em></small>
</div>

**Before this page:** finish your [schematic](/docs/guide/hardware), so you know which pin goes to which part.

You can write **and test** all of this before you own any parts. Steps 1 to 16 write the code, Step 17 checks it, and Step 18 runs it in a simulator. You'll upload it to the real board in [Ordering and Building](/docs/guide/build).

First, install the [Arduino IDE](https://www.arduino.cc/en/software/).

<details>
<summary>What is Arduino IDE?</summary>

<p>Arduino IDE is used to edit sketches and upload them to boards like the <a href="https://www.espressif.com/en/products/socs/esp32-c3">ESP32-C3</a> over USB.</p>

</details>

---

## Step 1: Install the ESP32 Board Package

ESP32 support isn't included by default, so you need to add Espressif's board package URL.

1. Open the Arduino IDE.
2. Go to **File > Preferences** (or **Arduino IDE > Settings** on macOS).
3. In the **"Additional Boards Manager URLs"** field, add the following URL:
   ```
   https://espressif.github.io/arduino-esp32/package_esp32_index.json
   ```
   > **Note:** If you already have URLs here, separate entries with commas.
4. Click **OK** to save the preferences.
5. Wait for the board index to download.

<details>
<summary>Why this step?</summary>

<p>This URL provides Arduino with Espressif's board definitions and the tools needed to compile and upload.</p>

</details>

## Step 2: Install the Board in Boards Manager

1. Open the **Boards Manager** by navigating to **Tools > Board > Boards Manager**.
2. In the search bar, type `esp32`.
3. Locate the entry for **"esp32 by Espressif Systems"**.
4. Click the **Install** button.
   > **Important:** Ensure you are using version **3.0.0 or later**, which supports the XIAO ESP32-C3.
5. Wait for the installation to finish.

<details>
<summary>What gets installed?</summary>

<p>It installs the <a href="https://en.wikipedia.org/wiki/RISC-V">RISC-V</a> cross-compiler toolchain, ESP-IDF libraries, and upload tools.</p>

</details>

## Step 3: Select the Board and Port

1. After installation, go to **Tools > Board > esp32**.
2. Select your board model: `XIAO_ESP32C3`.
3. Got the board already? Plug it in and pick its port in **Tools > Port**. If not, skip the port for now.

> **Using a XIAO ESP32-C6?** Pick `XIAO_ESP32C6` instead. The code below stays the same, because it uses the names printed on the board (`D0`, `D1`...), which are in the same places on both.

<details>
<summary>Why does the board selection matter?</summary>

<p>The selected board controls default pin mappings and build settings (flash size, bootloader, clock speed).</p>

</details>

## Step 4: Install Required Libraries

In **Sketch > Include Library > Manage Libraries**, install:

1. <b>Adafruit SSD1306</b> (by Adafruit)
2. <b>Adafruit GFX Library</b> (by Adafruit), which will be prompted as a dependency.

<details>
<summary>What are these libraries for?</summary>

<ul>
<li><b>Adafruit SSD1306</b>: SSD1306 OLED driver (I2C). <br></li>
<li><b>Adafruit GFX</b>: drawing primitives used by the driver.</li>
</ul>

</details>

## Step 5: Create the Project

Create a new Arduino sketch: **File > New Sketch**, then save it as `Tamagotchi` in your repo's `firmware` folder. Arduino makes a `Tamagotchi` folder with `Tamagotchi.ino` inside. Keep them together, because the names must match.

Delete the code that's already in it. In the steps below, paste each block **under the one before it**, in the same file.

<details>
<summary>What is a .ino file?</summary>

Arduino treats <code>.ino</code> as C++. The IDE adds <code>Arduino.h</code> and generates <code>main()</code>, so sketches only need to implement <code><a href="https://docs.arduino.cc/language-reference/en/structure/sketch/setup/">setup()</a></code> and <code><a href="https://docs.arduino.cc/language-reference/en/structure/sketch/loop/">loop()</a></code>

</details>

---

## Step 6: Reading Your Schematic for Firmware

Before writing any code, open your `.kicad_sch` and confirm each component's connections to the MCU. Your pin mappings in firmware must match the schematic.

Follow each wire from the part to the XIAO, and write down the pin's name, like `D4`. KiCad shortcut: click a wire and press **`** (backtick) to highlight the net.

### My Results

This is what you get if you followed the [Hardware Guide](/docs/guide/hardware). Yours may differ:

| Part | Its pin | XIAO pin name | Pin number | GPIO on the C3 |
| --- | --- | --- | --- | --- |
| SW1 (right) | one side, other side to GND | `D0` | 1 | GPIO2 |
| SW2 (middle) | one side, other side to GND | `D1` | 2 | GPIO3 |
| SW3 (left) | one side, other side to GND | `D2` | 3 | GPIO4 |
| Screen | SDA | `D4` | 5 | GPIO6 |
| Screen | SCL | `D5` | 6 | GPIO7 |
| Buzzer | + (− goes to GND) | `D10` | 11 | GPIO10 |

- **Buttons are active-low:** a button reads `LOW` when it's pressed.
- **The screen's I2C address** is `0x3C`. The [datasheet](https://www.lcsc.com/datasheet/C5248080.pdf) writes it as `0x78`, which is the same address in another format.

> **Always use the `D` names in your code, not the numbers.** `D0` is GPIO2 on the C3, but GPIO0 on the C6. If you write `0` or `2`, your code only works on one of them. The `D` name is right on both.

<details>
<summary>How do I know if my buzzer is active or passive?</summary>

<ul>
<li><b>Active buzzer</b> has an internal oscillator. Turn it on/off with a digital signal. <br></li>
<li><b>Passive buzzer</b>: requires a driven waveform. Control pitch with <code>tone()</code>.</li>
</ul>
<p>Check the datasheet or distributor listing. Active buzzers typically mention an internal oscillator; passive ones don't.</p>

</details>

### Turn Your Results into Code

This is how your table looks as code. **Don't paste this one**, Step 7 has the version we use:

```cpp
// Buttons (traced from schematic)
#define BTN1 D0   // SW1 (right button)
#define BTN2 D1   // SW2 (middle button)
#define BTN3 D2   // SW3 (left button)

// I2C OLED: the XIAO's default I2C pins, so Wire needs no setup
#define SDA_PIN D4  // OLED SDA
#define SCL_PIN D5  // OLED SCL

// Buzzer (traced from schematic)
#define BUZZER D10  // Buzzer signal (XIAO pin 11); other leg to GND
```

Use the pin names from your schematic. If these `#define`s don't match your wiring, the firmware will compile but the hardware won't behave correctly.

---

## Step 7: Includes and Hardware Configuration

Add the required includes and configure the display and pin constants.

```cpp
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

#define BTN_RIGHT  D0
#define BTN_MIDDLE D1
#define BTN_LEFT   D2
#define BUZZER_PIN D10
```

**Notes:**

- `#include <Wire.h>` includes the [I2C library](https://docs.arduino.cc/language-reference/en/functions/communication/wire/), which handles communication with the OLED over the SDA/SCL pins.
- `#include <Adafruit_GFX.h>` and `#include <Adafruit_SSD1306.h>` bring in the display driver and graphics functions.
- `SCREEN_WIDTH` / `SCREEN_HEIGHT` match the 0.96" OLED resolution (128x64 pixels).
- `OLED_RESET` is set to `-1` because our OLED does not have a dedicated reset pin.
- `Adafruit_SSD1306 display(...)` creates the display object we'll use to draw everything.
- `BTN_LEFT`, `BTN_MIDDLE`, `BTN_RIGHT` are the pins connected to the buttons. Set these to match your schematic.
- `BUZZER_PIN` is the pin connected to the buzzer.

<details>
<summary>What if my buttons are on different pins?</summary>

<p>Check your KiCad schematic to see which GPIO pins your buttons are wired to. Then change <code>D0, D1, D2</code>, and <code>D10</code> to match. For example, if your left button is on pin D5, change the line to <code>#define BTN_LEFT D5</code>.</p>

</details>

## Step 8: Define the Pet Model

Define a [`struct`](https://cplusplus.com/doc/tutorial/structures/) to store the pet's stats.

```cpp
struct Pet {
  int hunger;       // 0 to 100 (0 = starving, 100 = full)
  int happiness;    // 0 to 100 (0 = miserable, 100 = ecstatic)
  int energy;       // 0 to 100 (0 = exhausted, 100 = fully rested)
  unsigned long age; // total seconds the pet has been alive
};
```

**Notes:**

- `struct Pet { ... };` defines a `Pet` type with fields for the pet's stats.
- `int hunger;` is an integer from 0 to 100. We chose `int` because the values are small whole numbers.
- `unsigned long age;` uses [`unsigned long`](https://docs.arduino.cc/language-reference/en/variables/data-types/unsignedLong/) (0 to 4,294,967,295) because time values from `millis()` can get very large and are never negative.

Create one global instance:

```cpp
Pet pet;
```

<details>
<summary>Why global?</summary>

<p>A <a href="https://docs.arduino.cc/language-reference/en/variables/variable-scope-qualifiers/scope/">global variable</a> lets <code>setup()</code>, <code>loop()</code>, and helpers share the same state.</p>

</details>

## Step 9: Define UI States (State Machine)

Define named states for the UI using a finite state machine. The program is always in exactly one state.

```cpp
enum Screen {
  SCREEN_MAIN,
  SCREEN_FEED,
  SCREEN_PLAY,
  SCREEN_SLEEP
};

Screen currentScreen = SCREEN_MAIN;
```

**Notes:**

- `enum Screen { ... };` is an [`enum`](https://cplusplus.com/doc/tutorial/other_data_types/) (enumeration) that assigns human-readable names to integer constants. Under the hood, `SCREEN_MAIN` = 0, `SCREEN_FEED` = 1, etc., but we never need to know that.
- `Screen currentScreen = SCREEN_MAIN;` tracks which screen we're on right now. The program starts on the main screen.

<details>
<summary>Why use a state machine?</summary>

<p>Without it, you end up with deeply nested <code>if</code> statements that are hard to read and debug. A state machine makes the logic predictable: <i>"When I'm in state X and event Y happens, go to state Z."</i> This is the same pattern used in <a href="https://en.wikipedia.org/wiki/UML_state_machine">real embedded systems</a>, game engines, and protocol parsers.</p>

</details>

## Step 10: Setup Function

[`setup()`](https://docs.arduino.cc/language-reference/en/structure/sketch/setup/) runs **once** when the board powers on or resets. Use it to initialize the display, buttons, and starting values.

```cpp
void setup() {
  pinMode(BTN_LEFT, INPUT_PULLUP);
  pinMode(BTN_MIDDLE, INPUT_PULLUP);
  pinMode(BTN_RIGHT, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);

  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);
  display.println("Tamagotchi Init...");
  display.display();
  delay(1000);

  pet.hunger = 80;
  pet.happiness = 80;
  pet.energy = 80;
  pet.age = 0;
}
```

**Notes:**

- `pinMode(BTN_LEFT, INPUT_PULLUP);` configures each button pin as an input with the [internal pull-up resistor](https://docs.arduino.cc/language-reference/en/functions/digital-io/pinMode/) enabled. This means the pin reads `HIGH` normally and `LOW` when the button is pressed (active-low).
- `pinMode(BUZZER_PIN, OUTPUT);` sets the buzzer pin as an output so we can drive it with a signal.
- `display.begin(SSD1306_SWITCHCAPVCC, 0x3C);` initializes the OLED. `0x3C` is the [I2C address](https://learn.adafruit.com/adafruit-gfx-graphics-library) of the display (the most common address for these OLEDs).
- `display.clearDisplay();` clears any leftover data in the display buffer.
- `display.setTextSize(1);` sets text to the smallest size (6x8 pixels per character).
- `display.setTextColor(SSD1306_WHITE);` sets the drawing color to white (lit pixels).
- `display.println(...)` writes text to the **buffer** (not the screen yet).
- `display.display();` pushes the buffer to the actual OLED screen. **You must call this for anything to appear!**
- Stats start at 80/100, leaving room for improvement or decay.

<details>
<summary>What if my OLED doesn't turn on?</summary>

<p>The most common issues are:</p>
<ul>
<li><b>Wrong I2C address</b>: Some OLEDs use <code>0x3D</code> instead of <code>0x3C</code>. Try changing the address in <code>display.begin()</code>.</li>
<li><b>Wiring</b>: Double-check that SDA, SCL, VCC (3V3), and GND are connected correctly.</li>
<li><b>Library not installed</b>: Make sure you installed both Adafruit SSD1306 and Adafruit GFX.</li>
</ul>

</details>

## Step 11: Game Update Logic

Stats decay over time using [`millis()`](https://docs.arduino.cc/language-reference/en/functions/time/millis/) instead of [`delay()`](https://docs.arduino.cc/language-reference/en/functions/time/delay/). `delay()` blocks the entire program; `millis()` lets input and rendering continue.

```cpp
unsigned long lastUpdate = 0;

void updatePet() {
  if (millis() - lastUpdate > 5000) {  // every 5 seconds
    pet.hunger--;
    pet.happiness--;
    pet.energy--;

    if (pet.hunger < 0) pet.hunger = 0;
    if (pet.happiness < 0) pet.happiness = 0;
    if (pet.energy < 0) pet.energy = 0;

    pet.age += 5;
    lastUpdate = millis();
  }
}
```

**Notes:**

- `unsigned long lastUpdate = 0;` remembers the last time we updated the pet. Starts at 0 (boot time).
- `millis() - lastUpdate > 5000` checks if more than 5000ms (5 seconds) have passed. `millis()` returns the number of milliseconds since the board powered on.
- `pet.hunger--` uses the [`--` operator](https://cplusplus.com/doc/tutorial/operators/) to decrement by 1. Every 5 seconds, the pet gets slightly hungrier, sadder, and more tired.
- `if (pet.hunger < 0) pet.hunger = 0;` is **clamping**: we prevent stats from going below zero. Without this, hunger could hit -50, which makes no sense.
- `lastUpdate = millis();` resets the timer so the next update happens 5 seconds from _now_.

<details>
<summary>What is non-blocking timing?</summary>

<p>This <code>millis()</code> pattern is fundamental to embedded programming. It's how you schedule periodic tasks without blocking the CPU. You'll see this exact pattern in <a href="https://docs.arduino.cc/built-in-examples/digital/BlinkWithoutDelay/">Arduino's BlinkWithoutDelay example</a>.</p>

</details>

## Step 12: Reading Button Input

The buttons are wired active-low. Read them with [`digitalRead()`](https://docs.arduino.cc/language-reference/en/functions/digital-io/digitalread/) and debounce to prevent repeated triggers.

```cpp
unsigned long lastButtonPress = 0;

void checkButtons() {
  if (millis() - lastButtonPress < 200) return;  // debounce: ignore presses within 200ms

  if (digitalRead(BTN_LEFT) == LOW) {
    currentScreen = SCREEN_FEED;
    tone(BUZZER_PIN, 1000, 50);
    lastButtonPress = millis();
  }
  else if (digitalRead(BTN_MIDDLE) == LOW) {
    currentScreen = SCREEN_PLAY;
    tone(BUZZER_PIN, 1200, 50);
    lastButtonPress = millis();
  }
  else if (digitalRead(BTN_RIGHT) == LOW) {
    currentScreen = SCREEN_SLEEP;
    tone(BUZZER_PIN, 800, 50);
    lastButtonPress = millis();
  }
}
```

**Notes:**

- `unsigned long lastButtonPress = 0;` tracks the last time any button was pressed, used for debouncing.
- `if (millis() - lastButtonPress < 200) return;` is **debouncing**. Physical buttons "bounce" (make and break contact rapidly) when pressed, which can register as multiple presses. By ignoring any press within 200ms of the last one, a normal press counts once. If you hold the button down, the action repeats.
- `digitalRead(BTN_LEFT) == LOW` reads the pin state. Because the buttons are active-low, `LOW` means the button is currently being pressed.
- `currentScreen = SCREEN_FEED;` sets the state but doesn't act on it. The actual logic runs in Step 13, keeping input detection and action execution separate.
- [`tone(BUZZER_PIN, 1000, 50);`](https://docs.arduino.cc/language-reference/en/functions/advanced-io/tone/) plays a short beep (1000Hz for 50ms) as audible feedback.

<details>
<summary>What is debouncing?</summary>

<p>When you press a button, the contacts bounce for a few milliseconds, creating rapid on/off signals. The 200ms cooldown timer filters these out so one press registers once.</p>

</details>

**Button mapping:**

| Button | Action           | State Transition |
| ------ | ---------------- | ---------------- |
| Left   | Feed the pet     | → `SCREEN_FEED`  |
| Middle | Play with pet    | → `SCREEN_PLAY`  |
| Right  | Put pet to sleep | → `SCREEN_SLEEP` |

## Step 13: Screen Logic

Each screen modifies the pet's stats and returns to the main screen. Actions are one-shot: press feed, hunger goes up, done.

```cpp
void handleScreenLogic() {
  switch(currentScreen) {

    case SCREEN_FEED:
      pet.hunger += 10;
      if (pet.hunger > 100) pet.hunger = 100;
      currentScreen = SCREEN_MAIN;
      break;

    case SCREEN_PLAY:
      pet.happiness += 10;
      pet.energy -= 5;
      if (pet.happiness > 100) pet.happiness = 100;
      if (pet.energy < 0) pet.energy = 0;
      currentScreen = SCREEN_MAIN;
      break;

    case SCREEN_SLEEP:
      pet.energy += 15;
      if (pet.energy > 100) pet.energy = 100;
      currentScreen = SCREEN_MAIN;
      break;

    case SCREEN_MAIN:
      break;  // do nothing, just display stats
  }
}
```

**Notes:**

- [`switch(currentScreen)`](https://docs.arduino.cc/language-reference/en/structure/control-structure/switchCase/) selects behavior based on the current UI state.
- `pet.hunger += 10;` uses the [`+=` operator](https://cplusplus.com/doc/tutorial/operators/) to add 10 to the current value. Feeding restores 10 hunger points.
- `if (pet.hunger > 100) pet.hunger = 100;` is **upper clamping**: stats can't exceed 100. This is the mirror of the lower clamping in `updatePet()`.
- `pet.energy -= 5;`: playing increases happiness but costs energy.
- `currentScreen = SCREEN_MAIN;` returns to main after the action completes. This makes each action a one-shot: the player must actively choose to do something again.
- Each `case` ends with [`break`](https://docs.arduino.cc/language-reference/en/structure/control-structure/break/) to prevent fall-through.

<details>
<summary>Why does SCREEN_MAIN do nothing?</summary>

<p><code>SCREEN_MAIN</code> only renders stats; actions happen in the other states.</p>

</details>

## Step 14: Pet Sprites

Create 1-bit sprites for the pet using [draw-to-bit](https://draw-to-bit.vercel.app/), which exports pixel art as C byte arrays.

You need at least a few expressions so the sprite reflects the pet's stats. Example 16x16 sprites:

```cpp
// Example: Happy face (all stats above 50)
const unsigned char PROGMEM petHappy[] = {
  0b00000000, 0b00000000,
  0b00011111, 0b11111000,
  0b00100000, 0b00000100,
  0b01000000, 0b00000010,
  0b01001100, 0b00110010,
  0b01001100, 0b00110010,
  0b01000000, 0b00000010,
  0b01000000, 0b00000010,
  0b01000100, 0b00100010,
  0b01000011, 0b11000010,
  0b01000000, 0b00000010,
  0b00100000, 0b00000100,
  0b00011111, 0b11111000,
  0b00000000, 0b00000000,
  0b00000000, 0b00000000,
  0b00000000, 0b00000000
};

// Example: Sad face (any stat below 30)
const unsigned char PROGMEM petSad[] = {
  0b00000000, 0b00000000,
  0b00011111, 0b11111000,
  0b00100000, 0b00000100,
  0b01000000, 0b00000010,
  0b01001100, 0b00110010,
  0b01001100, 0b00110010,
  0b01000000, 0b00000010,
  0b01000000, 0b00000010,
  0b01000000, 0b00000010,
  0b01000011, 0b11000010,
  0b01000100, 0b00100010,
  0b00100000, 0b00000100,
  0b00011111, 0b11111000,
  0b00000000, 0b00000000,
  0b00000000, 0b00000000,
  0b00000000, 0b00000000
};

// Example: Neutral face (everything else)
const unsigned char PROGMEM petNeutral[] = {
  0b00000000, 0b00000000,
  0b00011111, 0b11111000,
  0b00100000, 0b00000100,
  0b01000000, 0b00000010,
  0b01001100, 0b00110010,
  0b01001100, 0b00110010,
  0b01000000, 0b00000010,
  0b01000000, 0b00000010,
  0b01000111, 0b11100010,
  0b01000000, 0b00000010,
  0b01000000, 0b00000010,
  0b00100000, 0b00000100,
  0b00011111, 0b11111000,
  0b00000000, 0b00000000,
  0b00000000, 0b00000000,
  0b00000000, 0b00000000
};

// Example: Sleeping face (closed eyes)
const unsigned char PROGMEM petSleep[] = {
  0b00000000, 0b00000000,
  0b00011111, 0b11111000,
  0b00100000, 0b00000100,
  0b01000000, 0b00000010,
  0b01001110, 0b01110010,
  0b01000000, 0b00000010,
  0b01000000, 0b00000010,
  0b01000000, 0b00000010,
  0b01000011, 0b11000010,
  0b01000000, 0b00000010,
  0b01000000, 0b00000010,
  0b00100000, 0b00000100,
  0b00011111, 0b11111000,
  0b00000000, 0b00000000,
  0b00000000, 0b00000000,
  0b00000000, 0b00000000
};
```

**Notes:**

- `const unsigned char PROGMEM` stores the bitmap in flash instead of RAM. See [`PROGMEM`](https://docs.arduino.cc/language-reference/en/variables/utilities/PROGMEM/).
- Each row is two bytes (16 bits = 16 pixels wide). A `1` bit lights up that pixel, a `0` bit leaves it dark.
- Four example expressions are defined above. Replace them with your own sprites from [draw-to-bit](https://draw-to-bit.vercel.app/).

<details>
<summary>Can I make the pet sprite bigger?</summary>

<p>Yes. Use a larger bitmap (e.g., 32x32) and update the <code>drawBitmap()</code> dimensions to match. Larger sprites use more flash and screen space.</p>

</details>

## Step 15: Display Function (OLED Rendering)

Draws the sprite and stat bars. Sprite selection is based on current stats.

```cpp
void render() {
  display.clearDisplay();

  // Choose the right sprite based on pet stats
  const unsigned char* sprite;
  if (pet.hunger < 30 || pet.happiness < 30 || pet.energy < 30) {
    sprite = petSad;
  } else if (pet.hunger > 50 && pet.happiness > 50 && pet.energy > 50) {
    sprite = petHappy;
  } else {
    sprite = petNeutral;
  }

  // Draw the pet sprite (centered horizontally, near the top)
  display.drawBitmap(56, 2, sprite, 16, 16, SSD1306_WHITE);

  // Draw stat bars below the pet
  display.setTextSize(1);

  display.setCursor(0, 24);
  display.print("HUN ");
  drawBar(24, 24, pet.hunger);

  display.setCursor(0, 34);
  display.print("HAP ");
  drawBar(24, 34, pet.happiness);

  display.setCursor(0, 44);
  display.print("ENG ");
  drawBar(24, 44, pet.energy);

  // Button labels at the bottom
  display.setCursor(0, 56);
  display.println("[Feed] [Play] [Sleep]");

  display.display();
}

// Draws a stat bar: empty rectangle with a filled portion based on value (0 to 100)
void drawBar(int x, int y, int value) {
  int barWidth = 100;
  int barHeight = 6;
  int fillWidth = map(value, 0, 100, 0, barWidth);

  display.drawRect(x, y, barWidth, barHeight, SSD1306_WHITE);       // outline
  display.fillRect(x, y, fillWidth, barHeight, SSD1306_WHITE);      // filled portion
}
```

**Notes:**

- Sprite is chosen by `if/else`: any stat below 30 = sad, all above 50 = happy, otherwise neutral.
- [`display.drawBitmap()`](https://learn.adafruit.com/adafruit-gfx-graphics-library/graphics-primitives) draws a 1-bit bitmap. `56, 2` centers the 16px sprite on the 128px-wide screen.
- `drawBar()` draws an outline with [`drawRect()`](https://learn.adafruit.com/adafruit-gfx-graphics-library/graphics-primitives) and fills it proportionally with `fillRect()`.
- [`map()`](https://docs.arduino.cc/language-reference/en/functions/math/map/) scales the stat value to the bar's pixel width.
- `display.display()` pushes the buffer to the OLED.

<details>
<summary>Why do we clear and redraw every frame?</summary>

<p>The SSD1306 uses a framebuffer. Without clearing first, old pixels remain and overlap new content. The clear → draw → display pattern is standard for frame-based rendering.</p>

</details>

## Step 16: Main Loop

[`loop()`](https://docs.arduino.cc/language-reference/en/structure/sketch/loop/) runs repeatedly after `setup()` finishes. It reads input, updates state, and redraws the display.

```cpp
void loop() {
  checkButtons();       // 1. Read input
  updatePet();          // 2. Update state over time
  handleScreenLogic();  // 3. Process actions
  render();             // 4. Display results
  delay(20);            // 5. Short pause
}
```

**Loop order:**

![Loop](https://cdn.hackclub.com/019d7810-8bbf-7712-9a8b-22c9e8d7c17f/image_1.png)

1. **Input**: Read buttons, set `currentScreen`.
2. **Update**: Decay stats based on elapsed time.
3. **Logic**: Execute the selected action (feed/play/sleep), return to main.
4. **Render**: Draw the frame.
5. **Pause**: `delay(20)` gives the chip a short rest. Keep it short, or it can miss a quick press.

<details>
<summary>What is a game loop?</summary>

<p>This is a standard <a href="https://gameprogrammingpatterns.com/game-loop.html">game loop</a> pattern (input → update → render), common in interactive programs.</p>
</details>

---

## Step 17: Check Your Code

Click the **✓ (Verify)** button in the top left. Arduino builds your code without uploading it, so you don't need a board. The first time takes a few minutes.

**Worked?** You'll see how much storage the sketch uses. Commit it!

**Got red text?** Scroll up to the **first** line that says `error:`. Fix that one, then try again, because one mistake can cause many errors.

| Error | What it usually means |
| --- | --- |
| `Adafruit_SSD1306.h: No such file or directory` | The library isn't installed (Step 4). |
| `'D0' was not declared in this scope` | The wrong board is selected (Step 3). |
| `expected ';' before...` | A `;` is missing on the line above. |
| `redefinition of...` | You pasted the same block twice. |

## Step 18: Test It Without Parts

[Wokwi](https://wokwi.com) is a free simulator that runs in your browser. It has the XIAO ESP32-C3, a screen, buttons and a buzzer.

1. Open a [new ESP32 project](https://wokwi.com/projects/new/esp32).
2. Delete the example code in the `sketch.ino` tab, and paste your whole sketch.
3. Open the `diagram.json` tab, delete what's there, and paste the text below. It describes the same wiring as the Hardware Guide.
4. Open the **Library Manager** tab, click **+**, and add **Adafruit SSD1306** and **Adafruit GFX Library**.
5. Click the green **play** button.

```json
{
  "version": 1,
  "author": "",
  "editor": "wokwi",
  "parts": [
    { "type": "board-xiao-esp32-c3", "id": "esp", "top": 0, "left": 0, "attrs": {} },
    { "type": "board-ssd1306", "id": "oled", "top": 0, "left": 130, "attrs": {} },
    { "type": "wokwi-pushbutton", "id": "btnRight", "top": 150, "left": 220, "attrs": { "color": "green", "label": "Right" } },
    { "type": "wokwi-pushbutton", "id": "btnMiddle", "top": 150, "left": 130, "attrs": { "color": "blue", "label": "Middle" } },
    { "type": "wokwi-pushbutton", "id": "btnLeft", "top": 150, "left": 40, "attrs": { "color": "red", "label": "Left" } },
    { "type": "wokwi-buzzer", "id": "bz", "top": -20, "left": -130, "attrs": { "volume": "0.1" } }
  ],
  "connections": [
    [ "oled:GND", "esp:GND", "black", [] ],
    [ "oled:VCC", "esp:3V3", "red", [] ],
    [ "oled:SCL", "esp:D5", "orange", [] ],
    [ "oled:SDA", "esp:D4", "blue", [] ],
    [ "btnRight:1.l", "esp:D0", "green", [] ],
    [ "btnRight:2.l", "esp:GND", "black", [] ],
    [ "btnMiddle:1.l", "esp:D1", "blue", [] ],
    [ "btnMiddle:2.l", "esp:GND", "black", [] ],
    [ "btnLeft:1.l", "esp:D2", "red", [] ],
    [ "btnLeft:2.l", "esp:GND", "black", [] ],
    [ "bz:2", "esp:D10", "purple", [] ],
    [ "bz:1", "esp:GND", "black", [] ]
  ],
  "dependencies": {}
}
```

You should see "Tamagotchi Init...", then your pet and three bars. Click a button and watch its bar go up.

**Used different pins?** Change them in the `connections` part. **Added a part?** Look for it in [Wokwi's docs](https://docs.wokwi.com/).

A simulator can't check your wiring on the PCB, only your code. Your real board still needs the same pins.

## Step 19: Make It Yours

The code above is a starting point. **A copy of it won't be approved**, so change what your pet is and does. Some ideas, from easy to hard:

- Draw your own sprites (Step 14).
- Show the `petSleep` face while your pet sleeps. The code above defines it but never uses it!
- Make the pet age, grow up or evolve.
- Make happy and sad sounds with [`tone()`](https://docs.arduino.cc/language-reference/en/functions/advanced-io/tone/). This buzzer is loudest around 4000 Hz.
- Add a mini-game.
- Save the pet when the power goes off, with [Preferences](https://docs.espressif.com/projects/arduino-esp32/en/latest/tutorials/preferences.html).

Write what you changed in your journal, and why.

---

## Next

Go to [Submitting](/docs/guide/submit).
