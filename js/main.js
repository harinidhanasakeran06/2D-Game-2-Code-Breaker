
import { GAME_CONFIG, COLORS } from "./config.js";
import { LEVELS } from "./levels.js";
import { PUZZLES, checkAnswer } from "./puzzles.js";
import { createPlayer, movePlayer } from "./player.js";
import { overlaps, clampPlayer, resolveWalls } from "./collision.js";
import { playTone } from "./audio.js";

import {
    ui,
    updateHUD,
    addLog,
    openPuzzle,
    closePuzzlePanel,
    showEnd
} from "./ui.js";

const ctx = ui.canvas.getContext("2d");

const state = {
    running: false,
    levelIndex: 0,
    score: 0,
    timeLeft: 0,
    player: null,
    unlocked: [],
    activePuzzle: null,
    keys: {},
    lastTime: 0
};

const level = () => LEVELS[state.levelIndex];

function setupLevel(index) {

    state.levelIndex = index;

    const current = level();

    state.player = createPlayer(current.playerStart);

    state.unlocked = current.terminals.map(() => false);

    state.timeLeft = current.timeLimit;

    state.activePuzzle = null;

    closePuzzlePanel();

    ui.endOverlay.classList.add("hidden");

    ui.startOverlay.classList.add("hidden");

    ui.statusText.textContent = "Connected to " + current.name;

    ui.logList.innerHTML = "";

    addLog("Entered " + current.name + ".");

    updateHUD(state, current);

}

function startGame() {

    state.score = 0;

    state.running = true;

    setupLevel(0);

    state.lastTime = performance.now();

}

function finish(won, message) {

    state.running = false;

    closePuzzlePanel();

    showEnd(won, message);

    if (won) playTone("unlock");

}

function interact() {

    if (state.activePuzzle !== null) return;

    const current = level();

    for (const terminal of current.terminals) {

        const box = {
            x: terminal.x - 20,
            y: terminal.y - 20,
            w: 40,
            h: 40
        };

        if (
            overlaps(state.player, box) &&
            !state.unlocked[terminal.id]
        ) {

            state.activePuzzle = terminal.id;

            openPuzzle(PUZZLES[state.levelIndex][terminal.id]);

            ui.statusText.textContent = "Encrypted terminal opened";

            return;

        }

    }

    if (overlaps(state.player, current.exit)) {

        if (state.unlocked.every(Boolean)) {

            if (state.levelIndex === LEVELS.length - 1) {

                finish(
                    true,
                    `Both levels completed. Final score: ${state.score}.`
                );

            } else {

                state.score += 100;

                addLog("Level 1 complete. Loading Level 2.");

                setupLevel(1);

            }

        } else {

            ui.statusText.textContent =
                "Exit locked — unlock all terminals first";

            addLog("Access denied: terminals remain locked.");

        }

        return;

    }

    ui.statusText.textContent =
        "Move close to a terminal or exit, then press E";

}

function submit() {

    if (state.activePuzzle === null) return;

    const index = state.activePuzzle;

    if (
        checkAnswer(
            state.levelIndex,
            index,
            ui.answerInput.value
        )
    ) {

        state.unlocked[index] = true;

        state.score += 100;

        playTone("correct");

        ui.feedbackText.style.color = COLORS.green;

        ui.feedbackText.textContent =
            "Correct code! Terminal unlocked.";

        ui.statusText.textContent =
            "Terminal successfully unlocked";

        addLog(
            PUZZLES[state.levelIndex][index].title + " unlocked."
        );

        state.activePuzzle = null;

        updateHUD(state, level());

        window.setTimeout(() => {

            closePuzzlePanel();

            if (state.unlocked.every(Boolean)) {

                ui.statusText.textContent =
                    "All terminals unlocked — reach the exit";

                addLog("All terminals unlocked. Find the exit.");

            }

        }, 600);

    } else {

        playTone("wrong");

        ui.feedbackText.style.color = COLORS.red;

        ui.feedbackText.textContent =
            "Incorrect code. Try again.";

        if (level().timeLimit) {
            state.timeLeft = Math.max(
                0,
                state.timeLeft - GAME_CONFIG.wrongPenalty
            );
        }

        updateHUD(state, level());

    }

}

function update(delta) {

    if (
        !state.running ||
        !state.player ||
        !ui.puzzlePanel.classList.contains("hidden")
    ) return;

    const player = state.player;

    const current = level();

    const oldX = player.x;
    const oldY = player.y;

    movePlayer(player, state.keys, delta);

    clampPlayer(
        player,
        GAME_CONFIG.width,
        GAME_CONFIG.height
    );

    resolveWalls(
        player,
        current.walls,
        oldX,
        oldY
    );

    if (current.movingBarriers) {

        for (const barrier of current.movingBarriers) {

            barrier.y +=
                barrier.speed * barrier.direction * delta;

            if (
                barrier.y < barrier.minY ||
                barrier.y + barrier.h > barrier.maxY
            ) {
                barrier.direction *= -1;
            }

            if (overlaps(player, barrier)) {
                player.x = oldX;
                player.y = oldY;
            }

        }

    }

    if (current.timeLimit) {

        state.timeLeft -= delta / 60;

        if (state.timeLeft <= 0) {

            state.timeLeft = 0;

            updateHUD(state, current);

            finish(
                false,
                "Security countdown expired. Restart and try again."
            );

        }

    }

    updateHUD(state, current);

}

function draw() {

    ctx.fillStyle = COLORS.bg;

    ctx.fillRect(0, 0, 960, 540);

    ctx.strokeStyle = COLORS.grid;

    for (let x = 18; x < 960; x += 40) {

        ctx.beginPath();
        ctx.moveTo(x, 18);
        ctx.lineTo(x, 522);
        ctx.stroke();

    }

    for (let y = 18; y < 540; y += 40) {

        ctx.beginPath();
        ctx.moveTo(18, y);
        ctx.lineTo(942, y);
        ctx.stroke();

    }

    if (!state.player) {

        ctx.fillStyle = COLORS.cyan;
        ctx.font = "bold 28px Orbitron";
        ctx.fillText("CODE BREAKER", 350, 270);

        return;

    }

    const current = level();

    ctx.fillStyle = COLORS.wall;

    for (const wall of current.walls) {

        ctx.fillRect(
            wall.x,
            wall.y,
            wall.w,
            wall.h
        );

    }

    if (current.movingBarriers) {

        for (const barrier of current.movingBarriers) {

            ctx.fillStyle = COLORS.red;

            ctx.fillRect(
                barrier.x,
                barrier.y,
                barrier.w,
                barrier.h
            );

        }

    }

    for (const terminal of current.terminals) {

        ctx.fillStyle = state.unlocked[terminal.id]
            ? COLORS.green
            : COLORS.cyan;

        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 14;

        ctx.fillRect(
            terminal.x - 13,
            terminal.y - 13,
            26,
            26
        );

        ctx.shadowBlur = 0;

        ctx.fillStyle = COLORS.white;
        ctx.font = "12px Rajdhani";

        ctx.fillText(
            state.unlocked[terminal.id]
                ? "UNLOCKED"
                : "TERMINAL",
            terminal.x - 28,
            terminal.y - 22
        );

    }

    ctx.fillStyle = state.unlocked.every(Boolean)
        ? COLORS.green
        : "#53647d";

    ctx.fillRect(
        current.exit.x,
        current.exit.y,
        current.exit.w,
        current.exit.h
    );

    ctx.fillStyle = COLORS.white;
    ctx.font = "12px Rajdhani";

    ctx.fillText(
        "EXIT",
        current.exit.x + 6,
        current.exit.y - 8
    );

    const player = state.player;

    ctx.fillStyle = COLORS.blue;
    ctx.shadowColor = COLORS.blue;
    ctx.shadowBlur = 15;

    ctx.fillRect(
        player.x,
        player.y,
        player.w,
        player.h
    );

    ctx.shadowBlur = 0;

    ctx.fillStyle = COLORS.white;

    ctx.fillRect(player.x + 7, player.y + 7, 5, 5);
    ctx.fillRect(player.x + 17, player.y + 7, 5, 5);

    ctx.fillStyle = "#91a6c3";
    ctx.font = "14px Rajdhani";

    ctx.fillText(
        current.name + " • Press E near terminal or exit",
        30,
        42
    );

}

function loop(now) {

    const delta = Math.min(
        (now - state.lastTime) / 16.67 || 1,
        2
    );

    state.lastTime = now;

    update(delta);

    draw();

    requestAnimationFrame(loop);

}

window.addEventListener("keydown", event => {

    if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]
        .includes(event.key)
    ) {
        event.preventDefault();
    }

    state.keys[event.key] = true;

    if (event.key.toLowerCase() === "e" && state.running) {
        interact();
    }

    if (
        event.key === "Enter" &&
        !ui.puzzlePanel.classList.contains("hidden")
    ) {
        submit();
    }

});

window.addEventListener("keyup", event => {
    state.keys[event.key] = false;
});

ui.startButton.addEventListener("click", startGame);

ui.restartButton.addEventListener("click", startGame);

ui.submitAnswer.addEventListener("click", submit);

ui.answerInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        submit();
    }

});

ui.closePuzzle.addEventListener("click", () => {

    state.activePuzzle = null;

    closePuzzlePanel();

    ui.statusText.textContent =
        "Terminal connection closed";

});

setupLevel(0);

state.running = false;

ui.startOverlay.classList.remove("hidden");

requestAnimationFrame(loop);
