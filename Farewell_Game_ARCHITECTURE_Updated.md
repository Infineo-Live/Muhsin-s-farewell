# Farewell Game Architecture

## 1. Project Overview

This project is a story-driven farewell game built using:

- HTML5
- CSS3
- Vanilla JavaScript (ES6)

The game is presented as a full-screen interactive office scene.

Characters appear directly inside the background. Dialogue is shown using speech clouds positioned near the character who is speaking.

There is no white story window, fixed dialogue box, GIF, video, canvas, framework, backend, or page reload.

---

## 2. Core Experience

The player progresses through chapters made of conversation slides.

Each slide contains:

- one full-screen scene image or character arrangement
- one active speaker
- one speech cloud
- one Continue button

At the end of each chapter:

- the Continue button disappears
- the No and Yes buttons appear
- clicking Yes advances to the next chapter
- the Yes button shrinks
- the No button grows

---

## 3. Story Structure

Each chapter follows this pattern:

```text
Conversation Slide
        ↓
Continue
        ↓
Conversation Slide
        ↓
Continue
        ↓
Conversation Slide
        ↓
Continue
        ↓
Chapter Decision
        ↓
No / Yes
        ↓
Next Chapter
```

---

## 4. Confirmed Chapters

## Chapter 1 — Shreya Ma’am Requests a Game

The chapter shows a proper conversation between Shreya Ma’am and the main colleague.

The conversation progresses through individual slides using the Continue button.

The chapter includes:

1. Shreya Ma’am approaches him.
2. She asks whether he has a minute.
3. She explains that a game is needed.
4. She asks him to build it.
5. He agrees.
6. He works on the game.
7. The completed game is shown.
8. Shreya Ma’am appreciates his work.
9. The chapter ends with the Yes and No decision.

---

## Chapter 2 — Game Development Help

The chapter shows another team member asking him for help with game development.

The conversation progresses through individual slides using the Continue button.

The chapter includes:

1. A teammate approaches him with a development problem.
2. The teammate explains the issue.
3. He agrees to help.
4. They examine the game together.
5. He finds or fixes the problem.
6. The game works.
7. The teammate thanks him.
8. The chapter ends with the Yes and No decision.

---

## 5. Screen Architecture

The game uses the full viewport.

```text
┌──────────────────────────────────────────────┐
│                                              │
│          FULL-SCREEN OFFICE SCENE            │
│                                              │
│      Speech Cloud                            │
│      Character            Character          │
│                                              │
│                                              │
│               Continue                      │
│                                              │
└──────────────────────────────────────────────┘
```

At a chapter decision:

```text
┌──────────────────────────────────────────────┐
│                                              │
│          FULL-SCREEN OFFICE SCENE            │
│                                              │
│        Final chapter speech cloud            │
│                                              │
│                                              │
│          No                       Yes         │
│                                              │
└──────────────────────────────────────────────┘
```

There must be:

- no white story container
- no central boxed interface
- no page navigation
- no scrolling
- no letterboxing
- no fixed 1920 × 1080 canvas

---

## 6. Game States

```js
const GAME_STATES = {
  START: "start",
  STORY: "story",
  DECISION: "decision",
  TRANSITION: "transition",
  FINAL: "final"
};
```

### START

- Shows the opening screen.
- Waits for the player to begin.

### STORY

- Shows the current chapter slide.
- Shows the speech cloud.
- Shows only the Continue button.

### DECISION

- Hides the Continue button.
- Shows the No and Yes buttons.
- Waits for the player’s decision.

### TRANSITION

- Temporarily prevents repeated input.
- Changes the chapter or slide.
- Applies fade or scene transition effects.

### FINAL

- Shows the final farewell scene.

---

## 7. State Variables

```js
let currentChapterIndex = 0;
let currentSlideIndex = 0;
let gameState = GAME_STATES.START;

let yesScale = 1;
let noScale = 1;
let inputLocked = false;
```

---

## 8. Scene Data Architecture

All chapters, slides, conversations, character positions, cloud positions, and button labels must be stored in `data.js`.

Do not hardcode conversations throughout the game logic.

```js
const chapters = [
  {
    id: "chapter-1",
    title: "Building the Game",

    slides: [
      {
        sceneImage: "assets/scenes/chapter-1/slide-01.png",
        speaker: "Shreya Ma’am",
        dialogue: "Hey! Do you have a minute?",

        cloud: {
          x: 12,
          y: 12,
          width: 26,
          tailX: 70
        },

        continueText: "Continue"
      }
    ],

    decision: {
      sceneImage: "assets/scenes/chapter-1/decision.png",
      speaker: "Shreya Ma’am",
      dialogue: "Will you really leave us?",
      noText: "No, I’ll Stay",
      yesText: "Yes, I Have to Leave"
    }
  }
];
```

---

## 9. Main JavaScript Modules

```text
js/
├── data.js
├── game.js
├── ui.js
└── animations.js
```

## `data.js`

Stores:

- chapters
- slides
- dialogue
- scene image paths
- cloud positions
- character positions
- button text

## `game.js`

Controls:

- game state
- current chapter
- current slide
- Continue behavior
- Yes behavior
- No behavior
- chapter transitions
- final scene

## `ui.js`

Controls DOM updates:

- scene image
- speech cloud
- speaker name
- dialogue
- cloud position
- Continue visibility
- Yes/No visibility
- button labels
- button scale

## `animations.js`

Controls animation classes:

- scene fade
- cloud pop
- button pulse
- button growth
- button shrink
- final celebration

JavaScript should trigger CSS classes. Animation details should remain in CSS.

---

## 10. Main Game Controller

```js
class Game {
  constructor(chapters, ui, animations) {
    this.chapters = chapters;
    this.ui = ui;
    this.animations = animations;

    this.currentChapterIndex = 0;
    this.currentSlideIndex = 0;
    this.state = GAME_STATES.START;

    this.yesScale = 1;
    this.noScale = 1;
    this.inputLocked = false;
  }

  start() {}

  loadCurrentSlide() {}

  handleContinue() {}

  showDecision() {}

  handleYes() {}

  handleNo() {}

  loadNextChapter() {}

  showFinalScene() {}
}
```

---

## 11. Continue Button Logic

The Continue button appears on every story slide.

```text
Click Continue
      ↓
Lock input
      ↓
Fade current cloud or scene
      ↓
Increase slide index
      ↓
Load next slide
      ↓
Unlock input
```

When the final slide of a chapter is completed:

```text
Click Continue
      ↓
Hide Continue
      ↓
Show chapter decision
      ↓
Show No and Yes
```

---

## 12. Decision Button Logic

## Yes Button

When Yes is clicked:

1. Lock input.
2. Shrink the Yes button.
3. Grow the No button.
4. Move to the next chapter.
5. Reset slide index to zero.
6. Return to STORY state.
7. Show the Continue button.
8. Hide the Yes and No buttons.

## No Button

The No button represents staying.

Its exact reaction should remain defined by the story data and must not introduce a new gameplay system.

---

## 13. Button Scaling

Use CSS transforms instead of changing physical width and height.

```js
const YES_SHRINK_AMOUNT = 0.1;
const NO_GROW_AMOUNT = 0.12;

const MIN_YES_SCALE = 0.55;
const MAX_NO_SCALE = 1.8;
```

```js
yesScale = Math.max(
  MIN_YES_SCALE,
  yesScale - YES_SHRINK_AMOUNT
);

noScale = Math.min(
  MAX_NO_SCALE,
  noScale + NO_GROW_AMOUNT
);
```

```css
.choice-button {
  transform: scale(var(--choice-scale, 1));
  transition: transform 300ms ease;
}
```

The Yes button must always remain:

- visible
- readable
- clickable
- inside the viewport

The No button must never:

- cover the Yes button
- cover speech clouds
- leave the viewport
- block the entire scene

---

## 14. HTML Structure

```html
<body>
  <main id="game-scene" class="game-scene">

    <img
      id="scene-background"
      class="scene-background"
      src=""
      alt=""
    >

    <section
      id="character-layer"
      class="character-layer"
      aria-hidden="true"
    ></section>

    <section
      id="dialogue-cloud"
      class="dialogue-cloud"
      aria-live="polite"
    >
      <p id="speaker-name" class="dialogue-cloud__speaker"></p>
      <p id="dialogue-text" class="dialogue-cloud__text"></p>
      <span class="dialogue-cloud__tail"></span>
    </section>

    <nav id="story-controls" class="story-controls">
      <button id="continue-button" type="button">
        Continue
      </button>

      <div id="decision-controls" hidden>
        <button id="no-button" type="button"></button>
        <button id="yes-button" type="button"></button>
      </div>
    </nav>

  </main>

  <script src="js/data.js"></script>
  <script src="js/ui.js"></script>
  <script src="js/animations.js"></script>
  <script src="js/game.js"></script>
</body>
```

---

## 15. Responsive Scene Foundation

```css
html,
body {
  width: 100%;
  height: 100%;
  margin: 0;
  overflow: hidden;
}

.game-scene {
  position: relative;
  width: 100vw;
  height: 100dvh;
  overflow: hidden;
  container-type: size;
}
```

Do not create a fixed-size scene wrapper.

---

## 16. Background Scaling

```css
.scene-background {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  z-index: 0;
}
```

The background may crop slightly across ratios but must never:

- stretch
- squash
- leave blank space
- create black bars

---

## 17. Responsive Coordinate System

Every scene element must be positioned relative to `.game-scene`.

Use:

- percentages for position
- `cqw` and `cqh` for size
- `clamp()` for minimum and maximum limits

Do not use large fixed pixel values for scene composition.

Example:

```js
{
  x: 25,
  y: 90,
  width: 15
}
```

```css
.character {
  position: absolute;
  left: calc(var(--x) * 1%);
  top: calc(var(--y) * 1%);
  width: calc(var(--width) * 1cqw);
}
```

---

## 18. Character Scaling

```css
.character {
  position: absolute;
  width: clamp(90px, 15cqw, 280px);
  height: auto;
  object-fit: contain;
  transform: translate(-50%, -100%);
  transform-origin: center bottom;
  z-index: 5;
}
```

The bottom-center of each character is the position anchor.

This keeps feet aligned even when characters have different heights.

Character images must preserve aspect ratio and must not:

- stretch
- become squashed
- leave the screen
- cover controls
- cover important dialogue

---

## 19. Speech Cloud Architecture

The speech cloud is positioned near the active speaker.

```css
.dialogue-cloud {
  position: absolute;

  left: var(--cloud-x);
  top: var(--cloud-y);

  width: clamp(190px, 24cqw, 430px);
  min-height: clamp(80px, 13cqh, 180px);
  max-width: min(430px, 88cqw);

  padding:
    clamp(12px, 2cqh, 26px)
    clamp(16px, 2cqw, 34px);

  box-sizing: border-box;
  z-index: 10;
}
```

Text scaling:

```css
.dialogue-cloud__speaker {
  font-size: clamp(12px, 1.1cqw, 18px);
}

.dialogue-cloud__text {
  font-size: clamp(14px, 1.45cqw, 25px);
  line-height: 1.35;
}
```

Every slide must define its own cloud position.

The cloud must:

- remain inside the viewport
- not cover faces
- expand vertically for longer dialogue
- keep readable padding
- point toward the active speaker
- disappear before the next cloud appears

---

## 20. Speech Cloud Boundary Protection

After updating dialogue, measure the cloud and keep it inside the scene.

```js
function keepElementInsideScene(element, scene, padding = 16) {
  const sceneRect = scene.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();

  let offsetX = 0;
  let offsetY = 0;

  if (elementRect.left < sceneRect.left + padding) {
    offsetX = sceneRect.left + padding - elementRect.left;
  }

  if (elementRect.right > sceneRect.right - padding) {
    offsetX = sceneRect.right - padding - elementRect.right;
  }

  if (elementRect.top < sceneRect.top + padding) {
    offsetY = sceneRect.top + padding - elementRect.top;
  }

  if (elementRect.bottom > sceneRect.bottom - padding) {
    offsetY = sceneRect.bottom - padding - elementRect.bottom;
  }

  element.style.translate = `${offsetX}px ${offsetY}px`;
}
```

Run this:

- after dialogue updates
- after image or font loading
- after game-scene resizing

---

## 21. Controls Safe Zone

```css
.story-controls {
  position: absolute;
  left: 50%;
  bottom: clamp(12px, 3.5cqh, 40px);
  transform: translateX(-50%);

  width: min(92cqw, 900px);

  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(10px, 2cqw, 30px);

  z-index: 20;
}
```

Buttons:

```css
.story-button,
.choice-button {
  min-width: clamp(120px, 14cqw, 240px);
  min-height: clamp(44px, 7cqh, 72px);

  padding:
    clamp(10px, 1.4cqh, 18px)
    clamp(18px, 2cqw, 34px);

  font-size: clamp(14px, 1.3cqw, 22px);
}
```

---

## 22. Layer Order

```css
.scene-background {
  z-index: 0;
}

.scene-decoration {
  z-index: 2;
}

.character {
  z-index: 5;
}

.dialogue-cloud {
  z-index: 10;
}

.story-controls {
  z-index: 20;
}

.transition-overlay {
  z-index: 30;
}
```

---

## 23. Responsive Aspect Ratios

Test and support:

- 1920 × 1080
- 1600 × 900
- 1440 × 900
- 1366 × 768
- 1280 × 800
- 1024 × 768
- 768 × 1024
- 390 × 844

Example responsive adjustments:

```css
@media (max-aspect-ratio: 4 / 5) {
  .character {
    width: clamp(90px, 27cqw, 210px);
  }

  .dialogue-cloud {
    width: min(80cqw, 350px);
  }

  .story-controls {
    width: 94cqw;
  }
}

@media (min-aspect-ratio: 2 / 1) {
  .character {
    width: clamp(110px, 12cqw, 270px);
  }

  .dialogue-cloud {
    width: clamp(220px, 20cqw, 390px);
  }
}
```

Use one responsive implementation. Do not create separate duplicated desktop and mobile versions.

---

## 24. Resize Handling

```js
const sceneObserver = new ResizeObserver(() => {
  requestAnimationFrame(() => {
    updateResponsiveScene();
    keepElementInsideScene(dialogueCloud, gameScene);
  });
});

sceneObserver.observe(gameScene);
```

Do not run heavy calculations continuously without throttling.

---

## 25. Image Assets

Use static PNG illustrations only.

```text
assets/
├── backgrounds/
├── scenes/
│   ├── chapter-1/
│   └── chapter-2/
├── characters/
└── ui/
```

Each scene image must preserve:

- character appearance
- clothing
- face design
- lighting
- office art style
- camera continuity

No GIFs, videos, or sprite sheets.

---

## 26. Animation Rules

Allowed:

- fade
- cloud pop
- small scale
- subtle slide
- button pulse
- button grow
- button shrink
- final confetti

Avoid:

- flashing
- aggressive camera movement
- large zooms
- animations that move controls away from the player
- effects that obscure dialogue

---

## 27. Accessibility

- Use semantic `<button>` elements.
- Keep keyboard navigation working.
- Use `aria-live="polite"` for changing dialogue.
- Give scene images meaningful alt text.
- Keep text readable.
- Do not shrink the Yes button below the defined minimum.
- Do not remove focus outlines without replacing them with visible focus styling.

---

## 28. Folder Structure

```text
farewell-game/
│
├── index.html
├── README.md
├── GAME_ARCHITECTURE.md
│
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
│
├── js/
│   ├── data.js
│   ├── game.js
│   ├── ui.js
│   └── animations.js
│
└── assets/
    ├── backgrounds/
    ├── scenes/
    ├── characters/
    └── ui/
```

---

## 29. Development Order

### Phase 1

- Create folder structure.
- Create full-screen game scene.
- Add background.
- Add Continue and decision controls.

### Phase 2

- Create chapter data.
- Implement slide progression.
- Implement STORY and DECISION states.

### Phase 3

- Add speech clouds.
- Add per-slide cloud positioning.
- Add character or scene images.

### Phase 4

- Implement Yes shrink and No growth.
- Add limits and viewport protection.

### Phase 5

- Add transitions and final scene.

### Phase 6

- Test all required screen sizes and aspect ratios.

---

## 30. Mandatory Verification

Before completion, confirm:

- The background fills every screen.
- There is no scrolling.
- There is no white story box.
- There are no black or empty boundaries.
- Characters preserve their proportions.
- Character feet remain anchored consistently.
- Speech clouds stay near their speakers.
- Speech clouds never cover faces.
- Speech clouds stay inside the viewport.
- Continue appears on every story slide.
- Yes and No appear only at the end of a chapter.
- The Continue button disappears during decisions.
- The No button grows after every Yes click.
- The Yes button shrinks after every Yes click.
- The Yes button always remains clickable.
- Buttons remain inside the viewport.
- All elements scale relative to the game scene.
- Layout remains balanced across 16:9 and 16:10.
- Tablet and mobile layouts do not overflow.
- No important scene element relies on large fixed pixel coordinates.

---

## 31. Non-Negotiable Rules

- Use HTML, CSS, and Vanilla JavaScript only.
- Use one page.
- Use static PNG scene images.
- Do not use GIFs.
- Do not use a white story window.
- Keep characters directly inside the background scene.
- Use speech clouds for dialogue.
- Show Continue on every story slide.
- Show Yes and No only after each chapter.
- Keep dialogue conversational.
- Preserve responsiveness across all supported screens.
- Do not add mechanics, chapters, dialogue, or features not specified by the project documents.
