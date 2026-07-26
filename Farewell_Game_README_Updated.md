# Farewell Game

## Overview

This project is a story-driven farewell game built using **HTML**, **CSS**, and **Vanilla JavaScript**.

The game is presented as a full-screen interactive story where the player experiences conversations with teammates before making a farewell decision.

The entire experience takes place on a single page without page reloads.

---

# Objective

Create a lightweight, cinematic farewell experience where the story unfolds through conversations between characters.

The game should feel like an interactive animated short rather than a traditional game.

---

# Technology Stack

- HTML5
- CSS3
- Vanilla JavaScript (ES6)

---

# Core Gameplay

Each chapter follows this sequence:

1. Conversation begins.
2. Continue button advances each slide.
3. Characters solve the current task.
4. Continue advances until the chapter ends.
5. Continue disappears.
6. Yes and No buttons appear.
7. Choosing Yes advances to the next chapter.

---

# Presentation

- Full-screen office background.
- No white dialogue windows.
- Characters appear directly in the scene.
- Dialogue is shown inside speech clouds near the active speaker.
- Only one page is used throughout the experience.

---

# Dialogue System

Speech clouds:

- Follow the speaking character.
- Scale with dialogue length.
- Stay inside the viewport.
- Point toward the speaker.
- Update every slide.

---

# Buttons

## Continue

Visible only during story slides.

## Yes / No

Visible only at the end of each chapter.

After every Yes click:

- Yes button becomes smaller.
- No button becomes larger.

The Yes button must always remain clickable.

---

# Images

Use static PNG illustrations only.

Each story slide is a separate illustration.

No GIFs or videos.

---

# Responsive Design

The game must be fully responsive.

Every element must scale relative to the game scene:

- characters
- speech clouds
- buttons
- decorations

Use:

- clamp()
- %
- vw
- vh
- cqw
- cqh

The background fills the screen with object-fit: cover.

No scrolling.

No letterboxing.

No fixed-size containers.

---

# Folder Structure

```text
farewell-game/
├── index.html
├── README.md
├── GAME_ARCHITECTURE.md
├── css/
├── js/
└── assets/
```

---

# JavaScript

Suggested modules:

- data.js
- game.js
- ui.js
- animations.js

Store dialogue and scene data in structured objects.

---

# Running

Open `index.html` in a modern browser.

No installation or build process is required.

---

# Documentation

The project is defined by:

- README.md
- GAME_ARCHITECTURE.md
