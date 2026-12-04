
const $ = id => document.getElementById(id);

export const ui = {

    canvas: $("gameCanvas"),

    startOverlay: $("startOverlay"),
    endOverlay: $("endOverlay"),
    puzzlePanel: $("puzzlePanel"),

    startButton: $("startButton"),
    restartButton: $("restartButton"),
    closePuzzle: $("closePuzzle"),
    submitAnswer: $("submitAnswer"),

    answerInput: $("answerInput"),

    levelValue: $("levelValue"),
    scoreValue: $("scoreValue"),
    timeValue: $("timeValue"),

    objectiveText: $("objectiveText"),
    statusText: $("statusText"),

    progressBar: $("progressBar"),
    progressText: $("progressText"),

    logList: $("logList"),

    puzzleTitle: $("puzzleTitle"),
    puzzleQuestion: $("puzzleQuestion"),
    puzzleHint: $("puzzleHint"),
    feedbackText: $("feedbackText"),

    endEyebrow: $("endEyebrow"),
    endTitle: $("endTitle"),
    endMessage: $("endMessage")

};

export function updateHUD(state, level) {

    ui.levelValue.textContent = state.levelIndex + 1;
    ui.scoreValue.textContent = state.score;

    ui.timeValue.textContent = level.timeLimit
        ? Math.ceil(state.timeLeft) + "s"
        : "--:--";

    ui.objectiveText.textContent = level.description;

    const unlocked = state.unlocked.filter(Boolean).length;

    ui.progressBar.style.width =
        (unlocked / level.terminals.length * 100) + "%";

    ui.progressText.textContent =
        `${unlocked} / ${level.terminals.length} terminals unlocked`;

}

export function addLog(message) {

    const li = document.createElement("li");

    li.textContent = message;

    ui.logList.prepend(li);

    while (ui.logList.children.length > 5) {
        ui.logList.lastElementChild.remove();
    }

}

export function openPuzzle(puzzle) {

    ui.puzzleTitle.textContent = puzzle.title;
    ui.puzzleQuestion.textContent = puzzle.question;
    ui.puzzleHint.textContent = "HINT: " + puzzle.hint;

    ui.answerInput.value = "";
    ui.feedbackText.textContent = "";

    ui.puzzlePanel.classList.remove("hidden");

    ui.answerInput.focus();

}

export function closePuzzlePanel() {

    ui.puzzlePanel.classList.add("hidden");

}

export function showEnd(won, message) {

    ui.endEyebrow.textContent =
        won ? "MISSION COMPLETE" : "SYSTEM FAILURE";

    ui.endTitle.textContent =
        won ? "System Unlocked" : "Access Denied";

    ui.endMessage.textContent = message;

    ui.endOverlay.classList.remove("hidden");

}
