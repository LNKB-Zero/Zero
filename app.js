const defaultDeck = [
  {
    title: "甲方急了",
    prompt: "用一句话把一个完全不可能的需求说服团队今晚就做。"
  },
  {
    title: "外星测评",
    prompt: "向第一次到地球的外星人推荐一种人类迷惑行为。"
  },
  {
    title: "地铁名场面",
    prompt: "给早高峰地铁里突然响起的神秘广播补一句台词。"
  },
  {
    title: "老板直播间",
    prompt: "老板第一次直播带货，弹幕让场面彻底失控。"
  },
  {
    title: "古代群聊",
    prompt: "把一个现代网络热梗塞进古代朝堂奏折里。"
  },
  {
    title: "末日便利店",
    prompt: "世界末日前最后一家便利店贴出了一张离谱告示。"
  }
];

const twists = [
  "回答里必须出现一个听起来很贵但没用的东西。",
  "回答必须像短视频标题，越抓马越好。",
  "回答里不能出现“我”“你”“他”。",
  "回答要像客服话术，但内容越离谱越好。",
  "回答必须有一个突然反转。",
  "回答要假装这是一条严肃新闻。"
];

const secretMissions = [
  "偷偷把话题带到美食上。",
  "让回答听起来像广告植入。",
  "尽量制造一个可以被模仿的口头禅。",
  "把自己伪装成最正常的人。",
  "让大家怀疑另一个人更像剪辑鬼才。"
];

const state = {
  players: [],
  deck: loadDeck(),
  round: 0,
  scene: null,
  twist: "",
  secretPlayerId: null,
  secretMission: "",
  roleIndex: 0,
  answerIndex: 0,
  answers: [],
  selectedAnswerId: null,
  selectedSuspectId: null
};

const views = {
  setup: document.querySelector("#setup-view"),
  role: document.querySelector("#role-view"),
  play: document.querySelector("#play-view"),
  vote: document.querySelector("#vote-view"),
  result: document.querySelector("#result-view")
};

const els = {
  phaseLabel: document.querySelector("#phase-label"),
  scoreLeader: document.querySelector("#score-leader"),
  playerForm: document.querySelector("#player-form"),
  playerName: document.querySelector("#player-name"),
  playerList: document.querySelector("#player-list"),
  startGame: document.querySelector("#start-game"),
  cardForm: document.querySelector("#card-form"),
  cardTitle: document.querySelector("#card-title"),
  cardPrompt: document.querySelector("#card-prompt"),
  deckList: document.querySelector("#deck-list"),
  shuffleDeck: document.querySelector("#shuffle-deck"),
  resetDeck: document.querySelector("#reset-deck"),
  rolePlayerName: document.querySelector("#role-player-name"),
  secretCard: document.querySelector("#secret-card"),
  revealRole: document.querySelector("#reveal-role"),
  nextRole: document.querySelector("#next-role"),
  sceneTitle: document.querySelector("#scene-title"),
  scenePrompt: document.querySelector("#scene-prompt"),
  twistText: document.querySelector("#twist-text"),
  answerPlayerName: document.querySelector("#answer-player-name"),
  answerForm: document.querySelector("#answer-form"),
  answerInput: document.querySelector("#answer-input"),
  answerList: document.querySelector("#answer-list"),
  suspectList: document.querySelector("#suspect-list"),
  finishRound: document.querySelector("#finish-round"),
  resultTitle: document.querySelector("#result-title"),
  resultCopy: document.querySelector("#result-copy"),
  scoreboard: document.querySelector("#scoreboard"),
  nextRound: document.querySelector("#next-round"),
  backSetup: document.querySelector("#back-setup")
};

function loadDeck() {
  try {
    const saved = JSON.parse(localStorage.getItem("meme-crash-deck") || "null");
    return Array.isArray(saved) && saved.length ? saved : [...defaultDeck];
  } catch {
    return [...defaultDeck];
  }
}

function saveDeck() {
  localStorage.setItem("meme-crash-deck", JSON.stringify(state.deck));
}

function uid() {
  return globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID()
    : String(Date.now() + Math.random());
}

function sample(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

function show(viewName) {
  Object.entries(views).forEach(([name, element]) => {
    element.classList.toggle("hidden", name !== viewName);
  });
}

function setStatus(phase) {
  els.phaseLabel.textContent = phase;
  if (!state.players.length) {
    els.scoreLeader.textContent = "等待玩家";
    return;
  }
  const leader = [...state.players].sort((a, b) => b.score - a.score)[0];
  els.scoreLeader.textContent = `${leader.name} 领跑 ${leader.score} 分`;
}

function renderPlayers() {
  els.playerList.innerHTML = "";
  state.players.forEach((player) => {
    const chip = document.createElement("div");
    chip.className = "player-chip";
    chip.innerHTML = `<strong>${escapeHtml(player.name)}</strong><span>${player.score} 分</span>`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "mini-button";
    remove.textContent = "移除";
    remove.addEventListener("click", () => {
      state.players = state.players.filter((item) => item.id !== player.id);
      renderPlayers();
      setStatus("准备开局");
    });
    chip.append(remove);
    els.playerList.append(chip);
  });
  els.startGame.disabled = state.players.length < 3;
}

function renderDeck() {
  els.deckList.innerHTML = "";
  state.deck.forEach((card, index) => {
    const item = document.createElement("article");
    item.className = "deck-item";
    item.innerHTML = `<strong>${escapeHtml(card.title)}</strong><p>${escapeHtml(card.prompt)}</p>`;
    if (state.deck.length > 3) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "mini-button";
      remove.textContent = "删掉";
      remove.addEventListener("click", () => {
        state.deck.splice(index, 1);
        saveDeck();
        renderDeck();
      });
      item.append(remove);
    }
    els.deckList.append(item);
  });
}

function startRound() {
  state.round += 1;
  state.scene = sample(state.deck);
  state.twist = sample(twists);
  state.secretMission = sample(secretMissions);
  state.secretPlayerId = sample(state.players).id;
  state.roleIndex = 0;
  state.answerIndex = 0;
  state.answers = [];
  state.selectedAnswerId = null;
  state.selectedSuspectId = null;
  setStatus(`第 ${state.round} 轮`);
  renderRoleStep();
  show("role");
}

function renderRoleStep() {
  const player = state.players[state.roleIndex];
  els.rolePlayerName.textContent = `请 ${player.name} 单独查看`;
  els.secretCard.classList.remove("revealed");
  els.secretCard.innerHTML = `<p>把设备递给 ${escapeHtml(player.name)}，其他人先别偷看。</p>`;
  els.secretCard.append(els.revealRole);
  els.revealRole.classList.remove("hidden");
  els.nextRole.classList.add("hidden");
}

function revealRole() {
  const player = state.players[state.roleIndex];
  const isSecret = player.id === state.secretPlayerId;
  els.secretCard.classList.add("revealed");
  els.secretCard.innerHTML = `
    <div>
      <p class="eyebrow">你的身份</p>
      <div class="role-name">${isSecret ? "剪辑鬼才" : "普通接梗人"}</div>
      <p>${isSecret ? escapeHtml(state.secretMission) : "正常接梗，顺便观察谁在暗中带节奏。"}</p>
    </div>
  `;
  els.nextRole.textContent = state.roleIndex === state.players.length - 1 ? "进入接梗" : "交给下一位";
  els.nextRole.classList.remove("hidden");
}

function nextRole() {
  if (state.roleIndex < state.players.length - 1) {
    state.roleIndex += 1;
    renderRoleStep();
    return;
  }
  startAnswerPhase();
}

function startAnswerPhase() {
  els.sceneTitle.textContent = state.scene.title;
  els.scenePrompt.textContent = state.scene.prompt;
  els.twistText.textContent = state.twist;
  renderAnswerStep();
  show("play");
}

function renderAnswerStep() {
  const player = state.players[state.answerIndex];
  els.answerPlayerName.textContent = `${player.name} 的回合`;
  els.answerInput.value = "";
  els.answerInput.focus();
}

function submitAnswer(event) {
  event.preventDefault();
  const answer = els.answerInput.value.trim();
  if (!answer) return;
  const player = state.players[state.answerIndex];
  state.answers.push({ id: uid(), playerId: player.id, text: answer });
  if (state.answerIndex < state.players.length - 1) {
    state.answerIndex += 1;
    renderAnswerStep();
    return;
  }
  renderVote();
  show("vote");
}

function renderVote() {
  els.answerList.innerHTML = "";
  shuffle(state.answers).forEach((answer, index) => {
    const player = state.players.find((item) => item.id === answer.playerId);
    const card = document.createElement("article");
    card.className = "answer-card";
    card.innerHTML = `<strong>${index + 1}. ${escapeHtml(player.name)}</strong><p>${escapeHtml(answer.text)}</p>`;
    const vote = document.createElement("button");
    vote.type = "button";
    vote.textContent = "投这个爆梗";
    vote.addEventListener("click", () => {
      state.selectedAnswerId = answer.id;
      renderVote();
    });
    card.classList.toggle("selected", state.selectedAnswerId === answer.id);
    card.append(vote);
    els.answerList.append(card);
  });

  els.suspectList.innerHTML = "";
  state.players.forEach((player) => {
    const card = document.createElement("article");
    card.className = "suspect-card";
    card.classList.toggle("selected", state.selectedSuspectId === player.id);
    card.innerHTML = `<strong>${escapeHtml(player.name)}</strong><span>${player.score} 分</span>`;
    const vote = document.createElement("button");
    vote.type = "button";
    vote.textContent = "怀疑 TA";
    vote.addEventListener("click", () => {
      state.selectedSuspectId = player.id;
      renderVote();
    });
    card.append(vote);
    els.suspectList.append(card);
  });
  els.finishRound.disabled = !state.selectedAnswerId || !state.selectedSuspectId;
}

function finishRound() {
  const winningAnswer = state.answers.find((answer) => answer.id === state.selectedAnswerId);
  const winner = state.players.find((player) => player.id === winningAnswer.playerId);
  const secret = state.players.find((player) => player.id === state.secretPlayerId);
  const guessed = state.selectedSuspectId === state.secretPlayerId;
  winner.score += 2;
  if (guessed) {
    state.players
      .filter((player) => player.id !== state.secretPlayerId)
      .forEach((player) => {
        player.score += 1;
      });
  } else {
    secret.score += 2;
  }
  els.resultTitle.textContent = guessed ? "剪辑鬼才被抓包" : "剪辑鬼才逃出生天";
  els.resultCopy.textContent = `${winner.name} 拿下本轮爆梗。隐藏身份是 ${secret.name}，任务是：${state.secretMission}`;
  renderScoreboard();
  setStatus(`第 ${state.round} 轮结算`);
  show("result");
}

function renderScoreboard() {
  els.scoreboard.innerHTML = "";
  [...state.players]
    .sort((a, b) => b.score - a.score)
    .forEach((player, index) => {
      const row = document.createElement("div");
      row.className = "score-row";
      row.innerHTML = `<strong>${index + 1}. ${escapeHtml(player.name)}</strong><span>${player.score} 分</span>`;
      els.scoreboard.append(row);
    });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return map[char];
  });
}

els.playerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = els.playerName.value.trim();
  if (!name || state.players.length >= 8) return;
  state.players.push({ id: uid(), name, score: 0 });
  els.playerName.value = "";
  renderPlayers();
  setStatus("准备开局");
});

els.cardForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = els.cardTitle.value.trim();
  const prompt = els.cardPrompt.value.trim();
  if (!title || !prompt) return;
  state.deck.unshift({ title, prompt });
  els.cardTitle.value = "";
  els.cardPrompt.value = "";
  saveDeck();
  renderDeck();
});

els.shuffleDeck.addEventListener("click", () => {
  state.deck = shuffle(state.deck);
  saveDeck();
  renderDeck();
});

els.resetDeck.addEventListener("click", () => {
  state.deck = [...defaultDeck];
  saveDeck();
  renderDeck();
});

els.startGame.addEventListener("click", startRound);
els.revealRole.addEventListener("click", revealRole);
els.nextRole.addEventListener("click", nextRole);
els.answerForm.addEventListener("submit", submitAnswer);
els.finishRound.addEventListener("click", finishRound);
els.nextRound.addEventListener("click", startRound);
els.backSetup.addEventListener("click", () => {
  setStatus("准备开局");
  show("setup");
});

renderPlayers();
renderDeck();
setStatus("准备开局");
show("setup");

const canvas = document.querySelector("#mood-canvas");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth * devicePixelRatio;
  canvas.height = window.innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  particles = Array.from({ length: Math.min(44, Math.floor(window.innerWidth / 22)) }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: 6 + Math.random() * 18,
    vx: -0.25 + Math.random() * 0.5,
    vy: 0.15 + Math.random() * 0.65,
    color: sample(["#ff4f64", "#ffc857", "#32d6c5", "#8bd450", "#f8f5eb"])
  }));
}

function draw() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    if (particle.y > window.innerHeight + particle.r) particle.y = -particle.r;
    if (particle.x < -particle.r) particle.x = window.innerWidth + particle.r;
    if (particle.x > window.innerWidth + particle.r) particle.x = -particle.r;
    ctx.beginPath();
    ctx.fillStyle = particle.color;
    ctx.globalAlpha = 0.28;
    roundedRect(ctx, particle.x, particle.y, particle.r * 2.2, particle.r * 1.2, 5);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
  requestAnimationFrame(draw);
}

function roundedRect(context, x, y, width, height, radius) {
  if (context.roundRect) {
    context.roundRect(x, y, width, height, radius);
    return;
  }
  const right = x + width;
  const bottom = y + height;
  context.moveTo(x + radius, y);
  context.lineTo(right - radius, y);
  context.quadraticCurveTo(right, y, right, y + radius);
  context.lineTo(right, bottom - radius);
  context.quadraticCurveTo(right, bottom, right - radius, bottom);
  context.lineTo(x + radius, bottom);
  context.quadraticCurveTo(x, bottom, x, bottom - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
draw();
