class AudioManager {
    constructor() {
        this.volumes = {
            master: 1.0,
            music: 1.0,
            sfx: 1.0,
            ambient: 1.0,
            ui: 1.0
        };

        this.activeBGM = null;
        this.nextBGM = null;
        this.activeAmbient = null;
        this.nextAmbient = null;
        
        this.typingAudio = null;
        this.activeSFX = new Set();
        this.isMuted = false;
        
        this.fadeDuration = 1500; // 1.5 seconds crossfade
        this.initialized = false;
        
        // Handle tab visibility
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                this.pauseAll();
            } else {
                this.resumeAll();
            }
        });
    }

    getRealVolume(category) {
        if (this.isMuted) return 0;
        return this.volumes.master * this.volumes[category];
    }

    init() {
        if (this.initialized) return;
        this.initialized = true;
        // This is a silent unlock for mobile browsers
        const unlockAudio = new Audio();
        unlockAudio.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
        unlockAudio.play().catch(() => {});
    }

    startPersistentBGM() {
        if (!this.initialized) this.init();
        if (!this.persistentBGM) {
            this.persistentBGM = new Audio("assets/audio/bgm/office-theme.mp3");
            this.persistentBGM.loop = true;
            this.persistentBGM.volume = 0.35;
        }
        
        if (this.persistentBGM.paused) {
            this.persistentBGM.play().catch((error) => {
                console.warn("Background music could not start:", error);
            });
        }
    }

    pauseAll() {
        if (this.activeBGM) this.activeBGM.pause();
        if (this.activeAmbient) this.activeAmbient.pause();
        if (this.typingAudio) this.typingAudio.pause();
        for (const sfx of this.activeSFX) sfx.audio.pause();
        if (this.persistentBGM) this.persistentBGM.pause();
    }

    resumeAll() {
        if (this.activeBGM) this.activeBGM.play().catch(()=>{});
        if (this.activeAmbient) this.activeAmbient.play().catch(()=>{});
        if (this.typingAudio) this.typingAudio.play().catch(()=>{});
        for (const sfx of this.activeSFX) sfx.audio.play().catch(()=>{});
        if (this.persistentBGM) this.persistentBGM.play().catch(()=>{});
    }

    crossfade(currentAudio, newUrl, category) {
        return new Promise((resolve) => {
            if (!newUrl) {
                if (currentAudio) this.fadeOut(currentAudio);
                resolve(null);
                return;
            }

            if (currentAudio && currentAudio.src.endsWith(newUrl)) {
                // Already playing this track
                resolve(currentAudio);
                return;
            }

            const newAudio = new Audio(newUrl);
            newAudio.loop = true;
            newAudio.volume = 0;
            
            newAudio.play().then(() => {
                const targetVolume = this.getRealVolume(category);
                this.fadeIn(newAudio, targetVolume);
                if (currentAudio) {
                    this.fadeOut(currentAudio);
                }
                resolve(newAudio);
            }).catch(e => {
                console.warn(`Failed to play ${category} audio: ${newUrl}`, e);
                resolve(currentAudio);
            });
        });
    }

    async playBGM(url) {
        this.activeBGM = await this.crossfade(this.activeBGM, url, "music");
    }

    async playAmbient(url) {
        this.activeAmbient = await this.crossfade(this.activeAmbient, url, "ambient");
    }

    fadeOut(audio) {
        const startVolume = audio.volume;
        const steps = 20;
        const stepTime = this.fadeDuration / steps;
        let currentStep = 0;

        const fade = setInterval(() => {
            currentStep++;
            audio.volume = Math.max(0, startVolume * (1 - (currentStep / steps)));
            if (currentStep >= steps) {
                clearInterval(fade);
                audio.pause();
                audio.src = ""; // Clear memory
            }
        }, stepTime);
    }

    fadeIn(audio, targetVolume) {
        if (targetVolume === 0) return;
        const steps = 20;
        const stepTime = this.fadeDuration / steps;
        let currentStep = 0;

        const fade = setInterval(() => {
            currentStep++;
            audio.volume = Math.min(targetVolume, targetVolume * (currentStep / steps));
            if (currentStep >= steps) {
                clearInterval(fade);
                audio.volume = targetVolume;
            }
        }, stepTime);
    }

    playSound(url, category = "sfx") {
        if (!url || !this.initialized) return;
        
        const audio = new Audio(url);
        audio.volume = this.getRealVolume(category);
        
        const sfxObj = { audio, category };
        this.activeSFX.add(sfxObj);
        
        audio.onended = () => {
            this.activeSFX.delete(sfxObj);
        };
        
        audio.play().catch(e => {
            this.activeSFX.delete(sfxObj);
            console.warn(`Failed to play ${category}: ${url}`, e);
        });
    }

    playUI(name) {
        // Placeholders. Actual files need to be provided by the user.
        const path = `assets/audio/ui/${name}.ogg`;
        this.playSound(path, "ui");
    }

    playSFX(name) {
        const path = `assets/audio/sfx/${name}.ogg`;
        this.playSound(path, "sfx");
    }

    startTyping() {
        if (!this.initialized) return;
        if (!this.typingAudio) {
            this.typingAudio = new Audio("assets/audio/ui/typing.ogg");
            this.typingAudio.loop = true;
        }
        this.typingAudio.volume = this.getRealVolume("ui");
        this.typingAudio.play().catch(()=>{});
    }

    stopTyping() {
        if (this.typingAudio) {
            this.typingAudio.pause();
            this.typingAudio.currentTime = 0;
        }
    }
}
