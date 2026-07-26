class UserInterface {
    constructor(audioManager) {
        this.audioManager = audioManager;
        this.gameScene = document.getElementById("game-scene");
        this.slideImageCurrent = document.getElementById("slide-image-current");
        this.slideImageNext = document.getElementById("slide-image-next");
        this.storyControls = document.getElementById("story-controls");
        this.storyNextButton = document.getElementById("story-next-button");
        this.chapterQuestion = document.getElementById("chapter-question");
        this.chapterQuestionText = document.getElementById("chapter-question-text");
        this.noButton = document.getElementById("no-button");
        this.yesButton = document.getElementById("yes-button");
        
    }

    showChapterQuestion(questionText, noText, yesText) {
        this.storyNextButton.hidden = true;
        this.chapterQuestion.hidden = false;
        
        this.chapterQuestionText.textContent = questionText || "Decision Time";
        this.noButton.textContent = noText;
        this.yesButton.textContent = yesText;
    }

    hideChapterQuestion() {
        this.chapterQuestion.hidden = true;
    }
}
