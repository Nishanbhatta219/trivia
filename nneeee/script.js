const API_URL = "https://opentdb.com/api.php?amount=15&type=multiple";

const home = document.getElementById("homeScreen");
const game = document.getElementById("gameScreen");
const end = document.getElementById("endScreen");
const modal = document.getElementById("modal");
const modalText = document.getElementById("modalText");
const pollModal = document.getElementById("pollModal");
const pollResults = document.getElementById("pollResults");
const closePoll = document.getElementById("closePoll");

const startBtn = document.getElementById("startBtn");
const diffBtns = document.querySelectorAll(".difficulty-btn");
const qText = document.getElementById("questionText");
const optionsBox = document.getElementById("options");
const scoreEl = document.getElementById("score");
const timerText = document.getElementById("timerText");
const timerFill = document.getElementById("timerFill");
const backHomeBtn = document.getElementById("backHomeBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const ladder = document.querySelectorAll(".money-item");
const lifeline5050 = document.getElementById("lifeline5050");
const lifelineTime = document.getElementById("lifelineTime");
const lifelinePoll = document.getElementById("lifelinePoll");
const quitBtn = document.getElementById("quitBtn");
const playerNameInput = document.getElementById("playerName");
const scoreHistory = document.getElementById("scoreHistory");
const historyList = document.getElementById("historyList");
const nameError = document.getElementById("nameError");
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const titleStars = document.getElementById("titleStars");

let difficulty = "easy",
    questions = [],
    current = 0,
    score = 0,
    timer,
    timeLeft = 15,
    usedLifelines = {},
    playerName = "",
    gameHistory = JSON.parse(localStorage.getItem("millionaireHistory")) || [],
    musicPlaying = false;

const moneyLadder = [100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000];

// Create stars around the title
function createTitleStars() {
  const starCount = 8;
  const stars = ['★', '☆', '✦', '✧'];
  for (let i = 0; i < starCount; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.textContent = stars[Math.floor(Math.random() * stars.length)];
    
    // Position stars in a circle around the title
    const angle = (i / starCount) * Math.PI * 2;
    const radius = 120;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    
    star.style.left = `calc(50% + ${x}px)`;
    star.style.top = `calc(50% + ${y}px)`;
    star.style.animationDelay = `${Math.random() * 3}s`;
    
    titleStars.appendChild(star);
  }
}

// Coin Shower Animation
function createCoinShower() {
  const coins = ['💰', '💵', '💴', '💶', '💷', '🪙'];
  for (let i = 0; i < 30; i++) {
    setTimeout(() => {
      const coin = document.createElement('div');
      coin.className = 'coin';
      coin.textContent = coins[Math.floor(Math.random() * coins.length)];
      coin.style.left = Math.random() * 100 + '%';
      coin.style.animationDelay = Math.random() * 0.5 + 's';
      coin.style.animationDuration = (Math.random() * 1 + 1.5) + 's';
      document.body.appendChild(coin);
      setTimeout(() => coin.remove(), 2500);
    }, i * 50);
  }
}

// Music Toggle
musicToggle.onclick = () => {
  if (musicPlaying) {
    bgMusic.pause();
    musicToggle.textContent = "🔇";
    musicPlaying = false;
  } else {
    bgMusic.play().catch(() => {});
    musicToggle.textContent = "🔊";
    musicPlaying = true;
  }
};

// Auto-play music
window.addEventListener("load", () => {
  // Create home page animations
  createTitleStars();
  
  bgMusic.volume = 0.25;
  bgMusic.play()
    .then(() => {
      musicPlaying = true;
      musicToggle.textContent = "🔊";
    })
    .catch(() => {
      musicPlaying = false;
      musicToggle.textContent = "🔇";
    });
});

document.body.addEventListener("click", () => {
  if (!musicPlaying) {
    bgMusic.play()
      .then(() => {
        musicPlaying = true;
        musicToggle.textContent = "🔊";
      })
      .catch(() => {});
  }
}, { once: true });

playerNameInput.addEventListener("input", function() {
  if (this.value.trim().length > 0) {
    hide(nameError);
  }
});

function loadPlayerScoreHistory() {
  if (gameHistory.length > 0) {
    const playerGames = gameHistory.filter(game => game.name === playerName);
    
    if (playerGames.length > 0) {
      show(scoreHistory);
      historyList.innerHTML = "";
      
      const recentGames = playerGames.slice(-5).reverse();
      
      recentGames.forEach(game => {
        const item = document.createElement("div");
        item.className = "history-item";
        
        const date = new Date(game.date).toLocaleDateString();
        
        item.innerHTML = `
          <div>
            <div class="history-name">${game.name}</div>
            <div class="history-difficulty">${game.difficulty}</div>
          </div>
          <div>
            <div class="history-score">${game.score.toLocaleString()}</div>
            <div class="history-date">${date}</div>
          </div>
        `;
        
        historyList.appendChild(item);
      });
    } else {
      hide(scoreHistory);
    }
  } else {
    hide(scoreHistory);
  }
}

function saveGameResult(score) {
  const gameResult = {
    name: playerName,
    score: score,
    difficulty: difficulty,
    date: new Date().toISOString()
  };
  
  gameHistory.push(gameResult);
  
  if (gameHistory.length > 100) {
    gameHistory = gameHistory.slice(-100);
  }
  
  localStorage.setItem("millionaireHistory", JSON.stringify(gameHistory));
}

diffBtns.forEach(btn =>
  btn.onclick = () => {
    diffBtns.forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    difficulty = btn.dataset.diff;
  }
);

startBtn.onclick = startGame;
backHomeBtn.onclick = () => { 
  clearInterval(timer); 
  hide(end); 
  show(home); 
};
playAgainBtn.onclick = () => { 
  clearInterval(timer); 
  hide(end); 
  startGame(); 
};
quitBtn.onclick = () => { 
  clearInterval(timer); 
  hide(game); 
  show(home); 
};
closePoll.onclick = () => {
  hide(pollModal);
};

function show(el) { el.classList.remove("hidden"); }
function hide(el) { el.classList.add("hidden"); }
function shuffle(a) { return a.sort(() => Math.random() - 0.5); }

async function startGame() {
  playerName = playerNameInput.value.trim();
  if (!playerName) {
    show(nameError);
    return;
  }
  
  hide(home); hide(end); show(game);
  score = 0; current = 0; usedLifelines = {};
  [lifeline5050, lifelineTime, lifelinePoll].forEach(l => l.classList.remove("used"));
  scoreEl.textContent = 0;
  hideModal();
  
  qText.innerHTML = "Loading questions...";
  optionsBox.innerHTML = "";
  ladder.forEach(li => li.classList.remove("active"));

  try {
    const res = await fetch(`${API_URL}&difficulty=${difficulty}`);
    const data = await res.json();
    if (!data.results.length) throw new Error("No questions found");

    questions = data.results.map(q => ({
      q: q.question.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, "&"),
      answers: shuffle([...q.incorrect_answers, q.correct_answer].map(a => 
        a.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, "&")
      )),
      correct: q.correct_answer.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, "&")
    }));

    renderQuestion();
  } catch (err) {
    alert("Failed to load questions. Check your internet connection.");
    show(home); hide(game);
  }
}

function renderQuestion() {
  clearInterval(timer);
  if (current >= questions.length) return winGame();

  const cur = questions[current];
  qText.innerHTML = cur.q;
  optionsBox.innerHTML = "";
  cur.answers.forEach(ans => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = ans;
    btn.onclick = () => checkAnswer(btn, ans);
    optionsBox.appendChild(btn);
  });

  highlightLadder();
  startTimer(30);
}

function checkAnswer(btn, ans) {
  clearInterval(timer);
  document.querySelectorAll(".option-btn").forEach(b => b.disabled = true);

  const correct = questions[current].correct;
  if (ans === correct) {
    btn.classList.add("correct");
    score++;
    scoreEl.textContent = getMoney(current).toLocaleString();
    
    // Coin shower animation for correct answer
    createCoinShower();
    
    setTimeout(() => {
      showModal(`🎉 Correct! You won ${getMoney(current).toLocaleString()}`);
      setTimeout(() => { hideModal(); current++; renderQuestion(); }, 2000);
    }, 2000);
  } else {
    btn.classList.add("incorrect");
    document.querySelectorAll(".option-btn").forEach(b => {
      if (b.textContent === correct) b.classList.add("correct");
    });
    const moneyWon = current === 0 ? 0 : getMoney(current - 1);
    
    setTimeout(() => {
      showModal(`❌ Wrong! You won ${moneyWon.toLocaleString()}`);
      setTimeout(() => { hideModal(); endGame(moneyWon); }, 2000);
    }, 2500);
  }
}

function showModal(txt) {
  modalText.textContent = txt;
  modal.classList.remove("hidden");
}

function hideModal() {
  modal.classList.add("hidden");
}

function startTimer(sec) {
  timeLeft = sec;
  timerText.textContent = `${timeLeft}s`;
  timerFill.style.width = "100%";
  timerFill.classList.remove("warning");
  
  timer = setInterval(() => {
    timeLeft--;
    timerText.textContent = `${timeLeft}s`;
    timerFill.style.width = `${(timeLeft / sec) * 100}%`;
    
    if (timeLeft <= 5) {
      timerFill.classList.add("warning");
    }
    
    if (timeLeft <= 0) { 
      clearInterval(timer); 
      endGame(getMoney(current - 1)); 
    }
  }, 1000);
}

function getMoney(index) { return moneyLadder[index] || 0; }

function highlightLadder() {
  ladder.forEach(li => li.classList.remove("active"));
  if (current < ladder.length) ladder[ladder.length - 1 - current]?.classList.add("active");
}

function endGame(moneyWon) {
  saveGameResult(moneyWon);
  hide(game); show(end);
  document.getElementById("endText").textContent =
    moneyWon ? `Game Over! You won ${moneyWon.toLocaleString()}!` : "Game Over! You didn't win any money.";
  loadPlayerScoreHistory();
}

function winGame() {
  const moneyWon = getMoney(current);
  saveGameResult(moneyWon);
  hide(game); show(end);
  document.getElementById("endText").textContent = `🎊 Congratulations! You are a Millionaire! 💰`;
  loadPlayerScoreHistory();
  createCoinShower();
}

/* Lifelines */
lifeline5050.onclick = () => {
  if (usedLifelines["5050"]) return;
  usedLifelines["5050"] = true;
  lifeline5050.classList.add("used");
  
  const cur = questions[current];
  const wrong = Array.from(document.querySelectorAll(".option-btn")).filter(b => b.textContent !== cur.correct);
  shuffle(wrong).slice(0, 2).forEach(b => {
    b.style.opacity = "0";
    b.style.transform = "scale(0.8)";
    setTimeout(() => { b.style.display = "none"; }, 300);
  });
};

lifelineTime.onclick = () => {
  if (usedLifelines["time"]) return;
  usedLifelines["time"] = true;
  lifelineTime.classList.add("used");
  
  timeLeft += 10;
  timerText.textContent = `${timeLeft}s`;
  timerFill.style.width = `${(timeLeft / 15) * 100}%`;
};

lifelinePoll.onclick = () => {
  if (usedLifelines["poll"]) return;
  usedLifelines["poll"] = true;
  lifelinePoll.classList.add("used");
  
  generatePollResults();
};

function generatePollResults() {
  const cur = questions[current];
  const answers = cur.answers;
  const correctAnswer = cur.correct;
  
  let percentages = [];
  let remaining = 100;
  
  const correctPercent = Math.floor(Math.random() * 31) + 40;
  percentages.push({ answer: correctAnswer, percentage: correctPercent });
  remaining -= correctPercent;
  
  const otherAnswers = answers.filter(a => a !== correctAnswer);
  for (let i = 0; i < otherAnswers.length; i++) {
    let percent;
    if (i === otherAnswers.length - 1) {
      percent = remaining;
    } else {
      percent = Math.floor(Math.random() * remaining / 2) + 1;
    }
    percentages.push({ answer: otherAnswers[i], percentage: percent });
    remaining -= percent;
  }
  
  percentages = shuffle(percentages);
  displayPollResults(percentages);
}

function displayPollResults(percentages) {
  pollResults.innerHTML = "";
  
  percentages.forEach((item, index) => {
    const pollItem = document.createElement("div");
    pollItem.className = "poll-item";
    
    pollItem.innerHTML = `
      <div class="poll-header">
        <span class="poll-answer">${item.answer}</span>
        <span class="poll-percentage">${item.percentage}%</span>
      </div>
      <div class="poll-bar-bg">
        <div class="poll-bar-fill" style="width: 0%"></div>
      </div>
    `;
    
    pollResults.appendChild(pollItem);
    
    const bar = pollItem.querySelector(".poll-bar-fill");
    setTimeout(() => {
      bar.style.width = `${item.percentage}%`;
    }, 100 + (index * 150));
  });
  
  show(pollModal);
}