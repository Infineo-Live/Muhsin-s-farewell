class Animations {
    constructor() {
    }

    fadeOut(elements) {
        return new Promise((resolve) => {
            for (const el of elements) {
                if (el) {
                    el.classList.remove("is-visible");
                    el.classList.remove("is-transitioning-in");
                    el.classList.add("is-transitioning-out");
                }
            }
            
            setTimeout(() => {
                resolve();
            }, 300);
        });
    }

    fadeIn(elements) {
        return new Promise((resolve) => {
            for (const el of elements) {
                if (el) {
                    el.classList.remove("is-transitioning-out");
                    el.classList.remove("is-transitioning-in");
                    void el.offsetWidth; // Trigger reflow
                    el.classList.add("is-visible");
                }
            }
            
            setTimeout(() => {
                resolve();
            }, 300);
        });
    }
}
