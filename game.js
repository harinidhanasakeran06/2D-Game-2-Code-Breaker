
(() => {
  "use strict";

  // PHASE 1 — Canvas, constants, and game configuration

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;

  const $ = (id) => document.getElementById(id);

  const ui = {
    level: $("levelValue"),
    score: $("scoreValue"),
    time: $("timeValue"),
    nodes: $("nodesValue"),
    status: $("statusText"),
    toast: $("toast"),
    start: $("startScreen"),
    puzzle: $("puzzlePanel"),
    end: $("endScreen")
  };

  const LEVELS = [
    {
      name: "TRAINING DECK",
      time: 0,
      nodeCount: 3,
      exit: {x:875,y:260,w:42,h:78},

      terminals: [
        {
          x:205,y:145,solved:false,
          title:"Binary Sequence",
          prompt:"Complete the binary count. What number comes next?",
          code:"01  →  10  →  11  →  100  →  ?",
          answer:"101",
          hint:"Count upward in binary."
        },
        {
          x:485,y:365,solved:false,
          title:"Logic Gate",
          prompt:"The output is 1 only when BOTH inputs are 1. Name the gate.",
          code:"A = 1   B = 1\nA AND B = ?",
          answer:"AND",
          hint:"It is a two-input logic gate."
        },
        {
          x:735,y:145,solved:false,
          title:"Access Key",
          prompt:"Find the next number in the pattern.",
          code:"2,  4,  8,  16,  ?",
          answer:"32",
          hint:"Each number is doubled."
        }
      ],

      walls: [
        {x:0,y:0,w:W,h:18},
        {x:0,y:H-18,w:W,h:18},
        {x:0,y:0,w:18,h:H},
        {x:W-18,y:0,w:18,h:H},
        {x:330,y:95,w:24,h:235},
        {x:580,y:235,w:24,h:220}
      ]
    },

    {
      name: "SHIFTING CORE",
      time: 90,
      nodeCount: 3,
      exit: {x:875,y:260,w:42,h:78},

      terminals: [
        {
          x:170,y:105,solved:false,
          title:"Checksum",
          prompt:"A code is valid when its digits add to 9. Which value completes the checksum?",
          code:"4 + ? = 9",
          answer:"5",
          hint:"Subtract 4 from 9."
        },
        {
          x:490,y:435,solved:false,
          title:"Boolean Override",
          prompt:"What is the output of NOT 0 in Boolean logic?",
          code:"NOT 0  →  ?",
          answer:"1",
          hint:"NOT reverses the bit."
        },
        {
          x:760,y:110,solved:false,
          title:"Sequence Lock",
          prompt:"Complete the sequence of square numbers.",
          code:"1, 4, 9, 16, ?",
          answer:"25",
          hint:"These are 1², 2², 3², 4²…"
        }
      ],

      walls: [
        {x:0,y:0,w:W,h:18},
        {x:0,y:H-18,w:W,h:18},
        {x:0,y:0,w:18,h:H},
        {x:W-18,y:0,w:18,h:H}
      ]
    }
  ];

  // PHASE 2 — Runtime state and player controls

  let levelIndex = 0;
  let score = 0;
  let timeLeft = 0;
  let running = false;

  let lastFrame = 0;
  let elapsed = 0;
  let activePuzzle = null;
  let toastTimer = 0;

  let keys = {};

  const player = {
    x:65,
    y:260,
    w:24,
    h:30,
    speed:220
  };

  let movingBlocks = [];

  function currentLevel() {
    return LEVELS[levelIndex];
  }

  function resetPlayer() {
    player.x = 65;
    player.y = 260;
  }

  function resetMovingBlocks() {
    movingBlocks = levelIndex === 1 ? [
      {
        x:285,y:80,w:24,h:150,
        baseY:80,amp:90,speed:1.3,phase:0
      },
      {
        x:590,y:300,w:150,h:22,
        baseY:300,amp:105,speed:1.05,phase:2
      }
    ] : [];
  }

  function setStatus(message) {
    ui.status.textContent = message;
  }

  function showToast(message) {
    ui.toast.textContent = message;
    ui.toast.classList.add("show");
    toastTimer = 1.8;
  }

  function updateHUD() {
    ui.level.textContent =
      String(levelIndex+1).padStart(2,"0");

    ui.score.textContent =
      String(score).padStart(4,"0");

    ui.time.textContent =
      levelIndex === 0 ? "∞" : formatTime(timeLeft);

    const solved = currentLevel().terminals
      .filter(t => t.solved).length;

    ui.nodes.textContent =
      `${solved} / ${currentLevel().nodeCount}`;
  }

  function formatTime(t) {
    const s = Math.max(0,Math.ceil(t));

    return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
  }

  // PHASE 3 — Collision detection and movement

  function overlaps(a,b) {
    return (
      a.x < b.x+b.w &&
      a.x+a.w > b.x &&
      a.y < b.y+b.h &&
      a.y+a.h > b.y
    );
  }

  function blocked(rect) {
    const level = currentLevel();

    return (
      level.walls.some(w => overlaps(rect,w)) ||
      movingBlocks.some(b => overlaps(rect,b))
    );
  }

  function movePlayer(dt) {
    if(activePuzzle || !running) return;

    let dx = 0;
    let dy = 0;

    if(keys.ArrowLeft || keys.a || keys.A) dx--;
    if(keys.ArrowRight || keys.d || keys.D) dx++;

    if(keys.ArrowUp || keys.w || keys.W) dy--;
    if(keys.ArrowDown || keys.s || keys.S) dy++;

    if(dx && dy) {
      dx *= Math.SQRT1_2;
      dy *= Math.SQRT1_2;
    }

    const distance = player.speed * dt;

    const nextX = {
      ...player,
      x:player.x + dx*distance
    };

    if(!blocked(nextX)) {
      player.x = nextX.x;
    }

    const nextY = {
      ...player,
      y:player.y + dy*distance
    };

    if(!blocked(nextY)) {
      player.y = nextY.y;
    }

    player.x = Math.max(
      20,
      Math.min(W-player.w-20,player.x)
    );

    player.y = Math.max(
      22,
      Math.min(H-player.h-22,player.y)
    );
  }

  // PHASE 4 — Puzzle interaction and answer validation

  function nearestTerminal() {
    return currentLevel().terminals.find(t =>
      !t.solved &&
      Math.hypot(
        (t.x+14)-(player.x+player.w/2),
        (t.y+14)-(player.y+player.h/2)
      ) < 62
    );
  }

  function openPuzzle(terminal) {
    activePuzzle = terminal;

    $("puzzleNode").textContent =
      `NODE ${String(
        currentLevel().terminals.indexOf(terminal)+1
      ).padStart(2,"0")}`;

    $("puzzleTitle").textContent = terminal.title;
    $("puzzlePrompt").textContent = terminal.prompt;
    $("codeFragment").textContent = terminal.code;

    $("answerInput").value = "";
    $("puzzleFeedback").textContent = "";

    ui.puzzle.classList.remove("hidden");

    $("answerInput").focus();

    setStatus(
      "Terminal connected — solve the logic fragment."
    );
  }

  function closePuzzle() {
    ui.puzzle.classList.add("hidden");
    activePuzzle = null;

    setStatus(
      "Explore the room and locate the next terminal."
    );
  }

  function submitAnswer() {
    if(!activePuzzle) return;

    const value = $("answerInput").value
      .trim()
      .toUpperCase()
      .replace(/\s+/g,"");

    const answer = activePuzzle.answer
      .toUpperCase()
      .replace(/\s+/g,"");

    if(value === answer) {

      activePuzzle.solved = true;

      score += levelIndex === 0 ? 100 : 150;

      $("puzzleFeedback").textContent =
        "ACCESS ACCEPTED — NODE DECRYPTED";

      $("puzzleFeedback").style.color = "#68ead2";

      updateHUD();

      setTimeout(() => {

        closePuzzle();

        if(
          currentLevel().terminals.every(t => t.solved)
        ) {
          showToast(
            "ALL SECURITY NODES CLEARED — EXIT UNLOCKED"
          );

          setStatus(
            "All nodes cleared. Reach the exit portal."
          );

        } else {

          showToast(
            "NODE DECRYPTED  +" +
            (levelIndex === 0 ? 100 : 150) +
            " POINTS"
          );

        }

      },650);

    } else {

      $("puzzleFeedback").textContent =
        "ACCESS DENIED — " + activePuzzle.hint;

      $("puzzleFeedback").style.color = "#ffbd69";

      if(levelIndex === 1) {
        timeLeft = Math.max(0,timeLeft-5);
        updateHUD();
      }
    }
  }

  function interact() {
    if(!running || activePuzzle) return;

    const terminal = nearestTerminal();

    if(terminal) {
      openPuzzle(terminal);
      return;
    }

    const allSolved = currentLevel().terminals
      .every(t => t.solved);

    if(
      allSolved &&
      overlaps(player,currentLevel().exit)
    ) {
      completeLevel();
      return;
    }

    setStatus(
      "Move close to a glowing terminal and press E."
    );
  }

  // PHASE 5 — Level progression, timer, and win/lose states

  function startGame() {
    levelIndex = 0;
    score = 0;

    startLevel();

    ui.start.classList.add("hidden");
    ui.end.classList.add("hidden");

    running = true;
    lastFrame = performance.now();

    setStatus(
      "Training deck active. Find the glowing terminals."
    );
  }

  function startLevel() {
    const level = currentLevel();

    level.terminals.forEach(t => t.solved = false);

    timeLeft = level.time;
    elapsed = 0;
    activePuzzle = null;

    ui.puzzle.classList.add("hidden");

    resetPlayer();
    resetMovingBlocks();
    updateHUD();
  }

  function completeLevel() {
    if(levelIndex === 0) {

      levelIndex = 1;
      startLevel();

      showToast("LEVEL 02 — SHIFTING CORE");

      setStatus(
        "Countdown started. Avoid moving barriers and solve all nodes."
      );

    } else {

      running = false;
      showEnd(true);

    }
  }

  function loseGame() {
    running = false;
    showEnd(false);
  }

  function showEnd(won) {
    ui.end.classList.remove("hidden");

    $("endKicker").textContent =
      won ? "MISSION COMPLETE" : "MISSION FAILED";

    $("endTitle").textContent =
      won ? "SYSTEM UNLOCKED" : "ACCESS TIMEOUT";

    $("endMessage").textContent = won
      ? `Excellent work, operator. Both levels cleared with a final score of ${score}. The system is now secure.`
      : `The countdown expired before all security nodes were decrypted. Final score: ${score}. Reboot and try again.`;

    $("playAgainButton").textContent =
      won ? "PLAY AGAIN" : "RETRY MISSION";

    setStatus(
      won
        ? "All systems unlocked."
        : "Mission ended — restart to try again."
    );
  }

  // PHASE 6 — Drawing and animation

  function drawBackground() {
    ctx.fillStyle = "#0a1522";
    ctx.fillRect(0,0,W,H);

    ctx.strokeStyle = "#14283a";
    ctx.lineWidth = 1;

    for(let x=18;x<W;x+=40) {
      ctx.beginPath();
      ctx.moveTo(x,18);
      ctx.lineTo(x,H-18);
      ctx.stroke();
    }

    for(let y=18;y<H;y+=40) {
      ctx.beginPath();
      ctx.moveTo(18,y);
      ctx.lineTo(W-18,y);
      ctx.stroke();
    }

    ctx.strokeStyle = "#1e3c4c";
    ctx.strokeRect(18,18,W-36,H-36);

    ctx.fillStyle = "#6d879b";
    ctx.font = "11px monospace";

    ctx.fillText(
      currentLevel().name,
      34,
      42
    );
  }

  function drawWalls() {
    currentLevel().walls.forEach(w => {

      ctx.fillStyle = "#1b3042";
      ctx.fillRect(w.x,w.y,w.w,w.h);

      ctx.strokeStyle = "#36556a";
      ctx.strokeRect(w.x,w.y,w.w,w.h);

    });
  }

  function drawTerminals() {
    currentLevel().terminals.forEach((t,i) => {

      const color = t.solved
        ? "#4f927f"
        : "#52e5e0";

      ctx.save();

      ctx.shadowBlur = t.solved ? 5 : 18;
      ctx.shadowColor = color;

      ctx.fillStyle = color;
      ctx.fillRect(t.x,t.y,28,28);

      ctx.fillStyle = "#09202a";
      ctx.fillRect(t.x+6,t.y+6,16,16);

      ctx.fillStyle = color;
      ctx.fillRect(t.x+10,t.y+10,8,8);

      ctx.restore();

      ctx.fillStyle = "#8ca2b8";
      ctx.font = "10px monospace";

      ctx.fillText(
        "N"+(i+1),
        t.x-1,
        t.y-8
      );
    });
  }

  function drawExit() {
    const unlocked = currentLevel().terminals
      .every(t => t.solved);

    const e = currentLevel().exit;

    ctx.save();

    ctx.shadowBlur = unlocked ? 22 : 5;

    ctx.shadowColor = unlocked
      ? "#ffbd69"
      : "#52687a";

    ctx.strokeStyle = unlocked
      ? "#ffbd69"
      : "#52687a";

    ctx.lineWidth = 3;

    ctx.strokeRect(e.x,e.y,e.w,e.h);

    ctx.fillStyle = unlocked
      ? "#ffbd6940"
      : "#52687a22";

    ctx.fillRect(e.x,e.y,e.w,e.h);

    ctx.restore();

    ctx.fillStyle = unlocked
      ? "#ffcf8c"
      : "#7c8d9b";

    ctx.font = "10px monospace";

    ctx.fillText(
      unlocked ? "EXIT OPEN" : "LOCKED",
      e.x-2,
      e.y-9
    );
  }

  function drawPlayer() {
    ctx.save();

    ctx.shadowBlur = 14;
    ctx.shadowColor = "#68e9ff";

    ctx.fillStyle = "#d8faff";

    ctx.fillRect(
      player.x,
      player.y,
      player.w,
      player.h
    );

    ctx.fillStyle = "#2b9fb1";

    ctx.fillRect(
      player.x+5,
      player.y+7,
      14,
      7
    );

    ctx.fillStyle = "#0d2533";

    ctx.fillRect(
      player.x+7,
      player.y+9,
      3,
      3
    );

    ctx.fillRect(
      player.x+15,
      player.y+9,
      3,
      3
    );

    ctx.restore();
  }

  function drawMovingBlocks() {
    movingBlocks.forEach(b => {

      ctx.fillStyle = "#bd6b54";
      ctx.shadowBlur = 12;
      ctx.shadowColor = "#ff8060";

      ctx.fillRect(
        b.x,
        b.y,
        b.w,
        b.h
      );

      ctx.shadowBlur = 0;

      ctx.strokeStyle = "#ffd0a0";

      ctx.strokeRect(
        b.x,
        b.y,
        b.w,
        b.h
      );

    });
  }

  function drawPrompt() {
    if(activePuzzle || !running) return;

    const near = nearestTerminal();

    const all = currentLevel().terminals
      .every(t => t.solved);

    const atExit =
      all && overlaps(player,currentLevel().exit);

    if(near || atExit) {

      const msg = atExit
        ? "PRESS E TO ENTER EXIT"
        : "PRESS E TO DECRYPT";

      ctx.fillStyle = "#d9ffff";
      ctx.font = "12px monospace";
      ctx.textAlign = "center";

      ctx.fillText(
        msg,
        player.x+player.w/2,
        player.y-14
      );

      ctx.textAlign = "left";
    }
  }

  function render() {
    drawBackground();
    drawWalls();
    drawMovingBlocks();
    drawExit();
    drawTerminals();
    drawPlayer();
    drawPrompt();
  }

  // PHASE 7 — Main update loop and keyboard bindings

  function update(dt) {
    if(!running) return;

    elapsed += dt;

    if(levelIndex === 1 && !activePuzzle) {

      timeLeft -= dt;

      if(timeLeft <= 0) {
        timeLeft = 0;
        updateHUD();
        loseGame();
        return;
      }
    }

    movingBlocks.forEach(b => {

      b.phase += dt*b.speed;

      if(b.w < 40) {
        b.y = b.baseY + Math.sin(b.phase)*b.amp;
      } else {
        b.x = 590 + Math.sin(b.phase)*b.amp;
      }

    });

    movePlayer(dt);

    if(toastTimer > 0) {
      toastTimer -= dt;

      if(toastTimer <= 0) {
        ui.toast.classList.remove("show");
      }
    }

    updateHUD();
  }

  function loop(now) {
    const dt = Math.min(
      (now-lastFrame)/1000,
      0.04
    );

    lastFrame = now;

    update(dt);
    render();

    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown",e => {

    if([
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      " "
    ].includes(e.key)) {
      e.preventDefault();
    }

    keys[e.key] = true;

    if(e.key.toLowerCase() === "e") {
      interact();
    }

    if(e.key === "Enter" && activePuzzle) {
      submitAnswer();
    }
  });

  window.addEventListener("keyup",e => {
    keys[e.key] = false;
  });

  // Button event listeners

  $("startButton").addEventListener(
    "click",
    startGame
  );

  $("restartButton").addEventListener("click",() => {

    if(confirm("Restart the mission from Level 1?")) {

      ui.puzzle.classList.add("hidden");
      activePuzzle = null;

      startGame();
    }
  });

  $("playAgainButton").addEventListener(
    "click",
    startGame
  );

  $("submitAnswer").addEventListener(
    "click",
    submitAnswer
  );

  $("answerInput").addEventListener(
    "keydown",
    e => {
      if(e.key === "Enter") {
        submitAnswer();
      }
    }
  );

  $("closePuzzle").addEventListener(
    "click",
    closePuzzle
  );

  // Initial game screen

  render();
  updateHUD();

  requestAnimationFrame(loop);

})();
