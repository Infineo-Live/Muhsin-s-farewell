const GAME_STATES = Object.freeze({
    START: "start",
    STORY: "story",
    DECISION: "decision",
    TRANSITION: "transition",
    FINAL: "final"
});

function requireElement(id) {
    const el = document.getElementById(id);
    if (!el) {
        throw new Error(`Required element missing: ${id}`);
    }
    return el;
}

function getSlideSource(slide) {
    if (typeof slide === "string") {
        return slide;
    }
    if (!slide || typeof slide !== "object") {
        throw new Error(`[SLIDESHOW] Invalid slide data: ${JSON.stringify(slide)}`);
    }
    const source = slide.sceneImage ?? slide.src ?? slide.image ?? slide.imagePath ?? slide.background;
    if (!source || typeof source !== "string") {
        throw new Error(`[SLIDESHOW] No valid image source found: ${JSON.stringify(slide)}`);
    }
    return source;
}

function preloadImage(source) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = resolve;
        image.onerror = () => reject(new Error(`[SLIDESHOW] Failed to preload: ${source}`));
        image.src = source;
    });
}

function waitForAnimation(element) {
    return new Promise(resolve => {
        element.addEventListener("animationend", resolve, { once: true });
    });
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

class Game {
    constructor(gameChapters, gameUserInterface, gameAnimations, audioManager) {
        this.chapters = gameChapters;
        this.userInterface = gameUserInterface;
        this.animations = gameAnimations;
        this.audioManager = audioManager;
        
        this.currentChapterIndex = 0;
        this.currentSlideIndex = 0;
        this.state = GAME_STATES.START;
        
        this.inputLocked = false;
        this.isTransitioning = false;
        this.yesScale = 1.0;
        this.noScale = 1.0;

        this.slideTimerId = null;
        this.slideStartTime = 0;
        this.slideTotalDuration = 0;
        this.slideRemainingDuration = 0;
        this.isPaused = false;
        
        this.bindEvents();
    }

    bindEvents() {
        this.userInterface.storyNextButton.addEventListener("click", () => {
            this.handleManualSkip();
        });
        
        this.userInterface.yesButton.addEventListener("click", () => {
            this.audioManager.playUI('good-chime');
            this.handleYes();
        });
        
        this.userInterface.noButton.addEventListener("click", () => {
            this.audioManager.playUI('negative-tone');
            this.handleNo();
        });

        const allButtons = [
            this.userInterface.storyNextButton,
            this.userInterface.yesButton,
            this.userInterface.noButton
        ];
        
        allButtons.forEach(btn => {
            btn.addEventListener("mouseenter", () => this.audioManager.playUI('hover'));
        });
        
        this.userInterface.storyNextButton.addEventListener("click", () => this.audioManager.playUI('click'));

        const pauseTriggers = [
            this.userInterface.storyControls
        ];

        for (const trigger of pauseTriggers) {
            trigger.addEventListener("mouseenter", () => this.pauseCurrentSlide());
            trigger.addEventListener("mouseleave", () => this.resumeCurrentSlide());
            trigger.addEventListener("focusin", () => this.pauseCurrentSlide());
            trigger.addEventListener("focusout", () => this.resumeCurrentSlide());
        }

        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                this.pauseCurrentSlide();
            } else {
                this.resumeCurrentSlide();
            }
        });
    }
    
    updateNextArrowVisibility() {
        if (!this.userInterface.storyNextButton) return;
        
        if (this.state === GAME_STATES.FINAL || this.state === GAME_STATES.DECISION) {
            this.userInterface.storyNextButton.hidden = true;
            return;
        }
        
        const currentChapter = this.chapters[this.currentChapterIndex];
        if (!currentChapter) return;
        
        const currentSlide = currentChapter.slides[this.currentSlideIndex];
        if (!currentSlide) return;
        
        if (currentSlide.continueText === "End") {
            this.userInterface.storyNextButton.hidden = true;
        } else {
            this.userInterface.storyNextButton.hidden = false;
        }
    }

    updateDecisionButtonSizes() {
        this.userInterface.yesButton.style.setProperty("--yes-scale", this.yesScale);
        this.userInterface.noButton.style.setProperty("--no-scale", this.noScale);
    }
    
    resetDecisionButtonSizes() {
        this.yesScale = 1.0;
        this.noScale = 1.0;
        this.updateDecisionButtonSizes();
    }

    clearSlideTimer() {
        if (this.slideTimerId !== null) {
            window.clearTimeout(this.slideTimerId);
            this.slideTimerId = null;
        }
    }

    pauseCurrentSlide() {
        if (this.state !== GAME_STATES.STORY || this.isPaused || this.slideTimerId === null) {
            return;
        }
        this.clearSlideTimer();
        const elapsed = Date.now() - this.slideStartTime;
        this.slideRemainingDuration = Math.max(0, this.slideRemainingDuration - elapsed);
        this.isPaused = true;
    }

    resumeCurrentSlide() {
        if (this.state !== GAME_STATES.STORY || !this.isPaused) {
            return;
        }
        this.isPaused = false;
        this.slideStartTime = Date.now();
        this.slideTimerId = window.setTimeout(() => {
            this.slideTimerId = null;
            this.advanceStorySlide();
        }, this.slideRemainingDuration);
    }

    scheduleAutomaticAdvance(slide) {
        this.clearSlideTimer();
        
        const duration = Number.isFinite(slide.duration) ? slide.duration : 4000;
        
        this.slideTotalDuration = duration;
        this.slideRemainingDuration = duration;
        this.slideStartTime = Date.now();
        this.isPaused = false;
        
        this.slideTimerId = window.setTimeout(() => {
            this.slideTimerId = null;
            this.advanceStorySlide();
        }, duration);
    }
    
    preloadSlideImages() {
        const imagePaths = this.chapters.flatMap((chapter) =>
            chapter.slides.map((slide) => {
                try {
                    return getSlideSource(slide);
                } catch(e) {
                    return null;
                }
            }).filter(Boolean)
        );
        
        return Promise.all(
            imagePaths.map((imagePath) => {
                return new Promise((resolve) => {
                    const image = new Image();
                    image.onload = () => resolve({ src: imagePath, loaded: true });
                    image.onerror = () => resolve({ src: imagePath, loaded: false });
                    image.src = imagePath;
                });
            })
        );
    }

    async fadeToSlide(nextSlide) {
        if (this.isTransitioning) return;
        this.isTransitioning = true;
        this.userInterface.storyNextButton.disabled = true;

        try {
            const source = getSlideSource(nextSlide);
            await preloadImage(source);
            
            const currentImage = this.userInterface.slideImageCurrent;
            const nextImage = this.userInterface.slideImageNext;

            if (currentImage.src === "" || currentImage.getAttribute("src") === "") {
                currentImage.src = source;
                currentImage.alt = nextSlide.alt || "";
                currentImage.classList.add("is-visible");
                return;
            }

            nextImage.src = source;
            nextImage.alt = nextSlide.alt || "";
            nextImage.classList.add("is-visible");

            await wait(650);

            currentImage.style.transition = "none";
            nextImage.style.transition = "none";

            currentImage.src = nextImage.src;
            currentImage.alt = nextImage.alt;
            currentImage.classList.add("is-visible");

            nextImage.classList.remove("is-visible");
            nextImage.removeAttribute("src");
            nextImage.alt = "";

            void currentImage.offsetWidth;
            void nextImage.offsetWidth;

            currentImage.style.transition = "";
            nextImage.style.transition = "";
        } catch (error) {
            console.error("[FADE] Transition failed:", error);
        } finally {
            this.isTransitioning = false;
            this.userInterface.storyNextButton.disabled = false;
        }
    }

    async start() {
        this.currentChapterIndex = 0;
        this.currentSlideIndex = 0;
        this.clearSlideTimer();
        this.resetDecisionButtonSizes();
        
        const currentChapter = this.chapters[this.currentChapterIndex];
        
        if (currentChapter.slides.length > 0) {
            await this.preloadSlideImages();
            
            await this.renderCurrentSlide();
            
            this.scheduleCurrentSlide();
        } else {
            this.showDecision();
        }
        this.updateNextArrowVisibility();
    }

    async renderCurrentSlide() {
        const currentChapter = this.chapters[this.currentChapterIndex];
        const currentSlide = currentChapter.slides[this.currentSlideIndex];
        
        this.state = GAME_STATES.TRANSITION;
        this.inputLocked = true;
        this.clearSlideTimer();
        
        if (currentSlide.ambient) this.audioManager.playAmbient(currentSlide.ambient);

        await this.fadeToSlide(currentSlide);
        
        if (currentSlide.continueText === "End") {
            this.userInterface.hideChapterQuestion();
        }
        
        this.updateNextArrowVisibility();
    }

    async scheduleCurrentSlide() {
        const currentChapter = this.chapters[this.currentChapterIndex];
        const currentSlide = currentChapter.slides[this.currentSlideIndex];
        
        if (currentSlide.continueText === "End") {
            this.state = GAME_STATES.FINAL;
            this.clearSlideTimer();
            this.inputLocked = false;
            return;
        }

        this.state = GAME_STATES.STORY;
        
        if (currentSlide.continueText) {
            this.inputLocked = false;
        } else {
            this.inputLocked = false;
            this.scheduleAutomaticAdvance(currentSlide);
        }
    }

    async advanceStorySlide() {
        if (this.state === GAME_STATES.FINAL) {
            this.clearSlideTimer();
            return;
        }
        
        if (this.inputLocked || this.isTransitioning) return;
        this.inputLocked = true;
        this.state = GAME_STATES.TRANSITION;
        this.clearSlideTimer();
        
        const chapter = this.chapters[this.currentChapterIndex];
        const isLastSlide = this.currentSlideIndex >= chapter.slides.length - 1;
        
        if (!isLastSlide) {
            this.currentSlideIndex += 1;
            await this.renderCurrentSlide();
            
            this.scheduleCurrentSlide();
        } else {
            this.showDecision();
        }
    }

    handleManualSkip() {
        if (this.inputLocked || this.isTransitioning || this.state !== GAME_STATES.STORY) {
            return;
        }
        this.clearSlideTimer();
        this.advanceStorySlide();
    }

    async showDecision() {
        this.state = GAME_STATES.DECISION;
        this.clearSlideTimer();
        this.inputLocked = true;
        
        const currentChapter = this.chapters[this.currentChapterIndex];
        const decisionData = currentChapter.decision;
        
        if (!decisionData) {
            this.inputLocked = false;
            return;
        }
        
        await this.fadeToSlide(decisionData);
        
        this.userInterface.showChapterQuestion(
            decisionData.text,
            decisionData.noText, 
            decisionData.yesText
        );
        
        this.inputLocked = false;
        this.updateNextArrowVisibility();
    }

    async handleYes() {
        if (this.inputLocked || this.isTransitioning) {
            return;
        }
        
        this.yesScale *= 0.70;
        this.noScale *= 1.30;
        this.updateDecisionButtonSizes();

        this.inputLocked = true;
        this.clearSlideTimer();
        
        this.state = GAME_STATES.TRANSITION;
        
        this.userInterface.hideChapterQuestion();
        
        this.currentChapterIndex += 1;
        this.currentSlideIndex = 0;
        this.updateDecisionButtonSizes();
        
        const currentChapter = this.chapters[this.currentChapterIndex];
        if (currentChapter && currentChapter.slides.length > 0) {
            await this.preloadSlideImages();
            await this.renderCurrentSlide();
            this.scheduleCurrentSlide();
        } else if (currentChapter && currentChapter.decision) {
            await this.showDecision();
        } else {
            // End of chapters
            this.state = GAME_STATES.FINAL;
            this.inputLocked = true;
            this.showFarewellScreen();
        }
        this.updateNextArrowVisibility();
    }

    async showFarewellScreen() {
        const gameScene = document.getElementById('game-scene');
        const farewellScreen = document.getElementById('farewell-screen');
        const glassPanel = farewellScreen.querySelector('.farewell-glass-panel');
        
        gameScene.style.transition = "opacity 500ms ease";
        gameScene.style.opacity = "0";
        
        await wait(500);
        gameScene.style.display = "none";
        
        farewellScreen.removeAttribute('hidden');
        void farewellScreen.offsetWidth;
        farewellScreen.classList.add('is-visible');
        
        await wait(600);
        
        glassPanel.classList.add('is-visible');
        
        await wait(400); // Give the panel some time to start before text
        
        const lines = farewellScreen.querySelectorAll('.farewell-line');
        for (const line of lines) {
            line.classList.add('is-visible');
            await wait(180);
        }
    }

    handleNo() {
        if (this.inputLocked || this.isTransitioning) {
            return;
        }
        // Removed old NO scaling logic, as requested.
    }
}

function validateGameData(chapters) {
    if (!Array.isArray(chapters) || chapters.length === 0) {
        throw new Error("[GAME DATA] No chapters were loaded.");
    }
    chapters.forEach((chapter, chapterIndex) => {
        if (!Array.isArray(chapter.slides) || chapter.slides.length === 0) {
            throw new Error(`[GAME DATA] Chapter ${chapterIndex + 1} has no slides.`);
        }
        chapter.slides.forEach((slide, slideIndex) => {
            getSlideSource(slide);
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    try {
        validateGameData(chapters);
        
        requireElement("game-scene");
        requireElement("slide-image-current");
        requireElement("slide-image-next");
        requireElement("story-controls");
        requireElement("story-next-button");
        requireElement("chapter-question");
        requireElement("chapter-question-text");
        requireElement("no-button");
        requireElement("yes-button");

        const audioManager = new AudioManager();
        const userInterface = new UserInterface(audioManager);
        const animations = new Animations();
        const game = new Game(chapters, userInterface, animations, audioManager);
        
        const startAudio = () => {
            audioManager.init();
            audioManager.startPersistentBGM();
            document.removeEventListener("click", startAudio);
            document.removeEventListener("keydown", startAudio);
            document.removeEventListener("touchstart", startAudio);
        };
        
        document.addEventListener("click", startAudio);
        document.addEventListener("keydown", startAudio);
        document.addEventListener("touchstart", startAudio);
        
        game.start();
    } catch (e) {
        console.error("[INITIALIZATION ERROR]", e);
    }
});
