

// === DOM-referenser ===
const grid = document.getElementById('grid');
const forwardBtn = document.getElementById('forward-btn');
const rightBtn = document.getElementById('right-btn');
const leftBtn = document.getElementById('left-btn');
const resetBtn = document.getElementById('reset-btn');
const startBtn = document.getElementById('start-btn');

const xDisplay = document.getElementById('x-display');
const yDisplay = document.getElementById('y-display');
const directionDisplay = document.getElementById('direction-display');
const scoreDisplay = document.getElementById('score-display');
const itemsDisplay = document.getElementById('items-display');
const timerDisplay = document.getElementById('timer-display');

let robotElement;
let itemElements = [];


// === Grundläggande funktioner ===

function createGrid() {
  for (let i = 0; i < 100; i++) {
    const cell = document.createElement('div');
    cell.className = 'grid-cell bg-gray-800 border border-gray-600';
    grid.appendChild(cell);
  }
  console.log('✅ Rutnät skapat: 100 celler');
}

function createRobot() {
  robotElement = document.createElement('div');
  robotElement.className = 'robot';
  robotElement.textContent = '🧹';
  
  robotElement.style.left = '0%';
  robotElement.style.top = '90%';
  
  grid.style.position = 'relative';
  grid.appendChild(robotElement);
  console.log('✅ Dammsugare skapad');
}


// === Items rendering ===

function renderItems() {
  // Ta bort gamla items
  itemElements.forEach(el => el.remove());
  itemElements = [];

  // Skapa nya items
  game.items.forEach(item => {
    const itemEl = document.createElement('div');
    itemEl.className = 'item';
    
   
    if (item.type === 'trash') {
      itemEl.textContent = '🗑️';
    } else if (item.type === 'obstacle') {
      itemEl.textContent = '🧱';
      itemEl.classList.add('obstacle'); // Extra klass för styling
    } else if (item.type === 'powerup') {
      itemEl.textContent = '⚡';
      itemEl.classList.add('powerup'); // Extra klass för styling
    }
    
    itemEl.style.left = item.x * 10 + '%';
    itemEl.style.top = (9 - item.y) * 10 + '%';
    
    grid.appendChild(itemEl);
    itemElements.push(itemEl);
  });

  console.log('🎨 Ritade', game.items.length, 'items');
}


// === UI uppdatering ===

function updateUI() {
  // Uppdatera spelarens position
  const leftPercent = game.player.x * 10;
  const topPercent = (9 - game.player.y) * 10;
  
  robotElement.style.left = `${leftPercent}%`;
  robotElement.style.top = `${topPercent}%`;
  
  // Uppdatera rotation
  const rotations = { 'NORTH': 0, 'EAST': 90, 'SOUTH': 180, 'WEST': 270 };
  robotElement.style.transform = `rotate(${rotations[game.player.direction]}deg)`;
  
  // Uppdatera status displays
  xDisplay.textContent = game.player.x;
  yDisplay.textContent = game.player.y;
  directionDisplay.textContent = game.player.direction;
  scoreDisplay.textContent = game.score;
  itemsDisplay.textContent = game.items.length;
  
  // Uppdatera timer med färgändring
  timerDisplay.textContent = game.timeLeft;
  
  // Röd text vid låg tid!
  if (game.timeLeft <= 10) {
    timerDisplay.classList.add('text-red-500');
    timerDisplay.classList.remove('text-yellow-400');
  } else {
    timerDisplay.classList.add('text-yellow-400');
    timerDisplay.classList.remove('text-red-500');
  }
  
  // Rita om items
  renderItems();
}


// === Event Listeners ===

// Manuella kontrollknappar
forwardBtn.addEventListener('click', () => {
  game.moveForward();
  updateUI();
  console.log('⬆️ Gick framåt');
});

rightBtn.addEventListener('click', () => {
  game.turnRight();
  updateUI();
  console.log('↪️ Svängde höger');
});

leftBtn.addEventListener('click', () => {
  game.turnLeft();
  updateUI();
  console.log('↩️ Svängde vänster');
});

// Starta nytt spel
startBtn.addEventListener('click', () => {
  console.log('🎮 Start-knapp tryckt!');
  
  // Starta spelet
  game.startGame();
  updateUI();
  
  // Starta UI-update loop (snabbare än game loop för smooth animation)
  const uiInterval = setInterval(() => {
    if (game.gameStatus !== 'playing') {
      clearInterval(uiInterval);
      return;
    }
    updateUI();
  }, 100); // Uppdatera UI varje 100ms (10 gånger per sekund)
});

// Återställ
resetBtn.addEventListener('click', () => {
  game.reset();
  updateUI();
  console.log('🔄 Återställt');
});


// === Initialisering ===

function init() {
  console.log('🚀 Initialiserar Dammsugare Spel - Nivå 5...');
  createGrid();
  createRobot();
  updateUI();
  console.log('✅ Redo att spela!');
  console.log('💡 Tips: Klicka "Starta Spel" för att börja!');
}

init();