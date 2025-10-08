

const game = {
  // PLAYER STATE
  player: {
    x: 0,
    y: 0,
    direction: "NORTH",
  },

  // GAME STATE
  score: 0,
  items: [],
  timeLeft: 30,
  gameStatus: "ready", 
  gameInterval: null,

  // PLAYER ACTIONS
  
  moveForward() {
    // 1. Beräkna nästa position (utan att faktiskt flytta än)
    let nextX = this.player.x;
    let nextY = this.player.y;

    if (this.player.direction === 'NORTH' && this.player.y < 9) {
      nextY++;
    } else if (this.player.direction === 'EAST' && this.player.x < 9) {
      nextX++;
    } else if (this.player.direction === 'SOUTH' && this.player.y > 0) {
      nextY--;
    } else if (this.player.direction === 'WEST' && this.player.x > 0) {
      nextX--;
    } else {
      console.log('🚫 Kant av rutnätet!');
      return; // Utanför rutnätet
    }

    // 2.Kolla om nästa position har ett hinder
    const isObstacle = this.items.some(item =>
      item.x === nextX && item.y === nextY && item.type === 'obstacle'
    );

    if (isObstacle) {
      console.log('⚠️ Hinder i vägen! Kan inte gå!');
      return; // STOPPA - gå inte
    }

    // 3. Om allt OK: NU flyttar vi faktiskt
    this.player.x = nextX;
    this.player.y = nextY;

    // 4. Kolla kollision (för trash och powerups)
    this.checkCollision();
  },

  turnRight() {
    const turns = {
      NORTH: "EAST",
      EAST: "SOUTH",
      SOUTH: "WEST",
      WEST: "NORTH",
    };
    this.player.direction = turns[this.player.direction];
  },

  turnLeft() {
    const turns = {
      NORTH: "WEST",
      WEST: "SOUTH",
      SOUTH: "EAST",
      EAST: "NORTH",
    };
    this.player.direction = turns[this.player.direction];
  },

  reset() {
    this.player.x = 0;
    this.player.y = 0;
    this.player.direction = "NORTH";
    this.score = 0;
    this.items = [];
    this.timeLeft = 30;
    this.gameStatus = "ready";
    
    // Stoppa timer om den körs
    if (this.gameInterval) {
      clearInterval(this.gameInterval);
      this.gameInterval = null;
    }
    
    console.log('🔄 Spelet återställt');
  },

  getPosition() {
    return `x:${this.player.x}, y:${this.player.y}, ${this.player.direction}`;
  },

  // GAME LOGIC

  spawnItems(trashCount, obstacleCount, powerupCount) {
    // Töm items
    this.items = [];

    // Hjälpfunktion för att kolla om position är ledig
    const isPositionFree = (x, y) => {
      // Kolla om det är spelarens position
      if (x === this.player.x && y === this.player.y) return false;
      // Kolla om det redan finns ett item här
      return !this.items.some(item => item.x === x && item.y === y);
    };

    // Skapa skräp (trash)
    for (let i = 0; i < trashCount; i++) {
      let x, y;
      do {
        x = Math.floor(Math.random() * 10);
        y = Math.floor(Math.random() * 10);
      } while (!isPositionFree(x, y));

      this.items.push({ x, y, type: 'trash' });
      console.log(`🗑️ Spawnade skräp på (${x}, ${y})`);
    }

    // Skapa hinder (obstacles)
    for (let i = 0; i < obstacleCount; i++) {
      let x, y;
      do {
        x = Math.floor(Math.random() * 10);
        y = Math.floor(Math.random() * 10);
      } while (!isPositionFree(x, y));

      this.items.push({ x, y, type: 'obstacle' });
      console.log(`🧱 Spawnade hinder på (${x}, ${y})`);
    }

    // Skapa power-ups
    for (let i = 0; i < powerupCount; i++) {
      let x, y;
      do {
        x = Math.floor(Math.random() * 10);
        y = Math.floor(Math.random() * 10);
      } while (!isPositionFree(x, y));

      this.items.push({ x, y, type: 'powerup' });
      console.log(`⚡ Spawnade power-up på (${x}, ${y})`);
    }

    console.log(`✅ Spawnade totalt ${this.items.length} items`);
  },

  collectItem(index) {
    const item = this.items[index];
    console.log('📦 Interagerade med:', item.type, 'på', item.x, item.y);

    // Hantera olika item-typer med switch
    switch(item.type) {
      case 'trash':
        // Skräp: +10 poäng och försvinner
        this.score += 10;
        this.items.splice(index, 1);
        console.log('🗑️ Samlade skräp! +10p. Score:', this.score);
        break;

      case 'powerup':
        // Power-up: +5 sekunder och försvinner
        this.timeLeft += 5;
        this.items.splice(index, 1);
        console.log('⚡ Power-up! +5 sekunder! Tid:', this.timeLeft);
        break;

      case 'obstacle':
        // Hinder
        console.log('🧱 Det här är ett hinder! Kan inte samlas.');
        break;
    }

    // Kolla win condition
    this.checkGameOver();
  },

  checkCollision() {
    // Loopa genom alla items
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];

      // Är spelaren på samma position?
      if (this.player.x === item.x && this.player.y === item.y) {
        console.log('💥 Kollision på position:', item.x, item.y);
        
        // Anropa collectItem istället för att hantera direkt
        this.collectItem(i);
        return true;
      }
    }
    return false;
  },

  startGame() {
    console.log('🚀 Startar spelet...');

    // Stoppa eventuellt pågående spel först
    if (this.gameInterval) {
      clearInterval(this.gameInterval);
    }

    // Återställ state
    this.gameStatus = 'playing';
    this.score = 0;
    this.timeLeft = 30;
    this.player.x = 0;
    this.player.y = 0;
    this.player.direction = 'NORTH';

    // Spawna items: 5 skräp, 3 hinder, 2 power-ups
    this.spawnItems(5, 3, 2);

    // Starta game loop
    this.gameInterval = setInterval(() => {
      if (this.gameStatus !== 'playing') {
        clearInterval(this.gameInterval);
        return;
      }

      // Minska tid
      this.timeLeft--;
      console.log('⏱️ Tid kvar:', this.timeLeft);

      // Kolla game over
      this.checkGameOver();
    }, 1000); // Varje sekund
  },

  checkGameOver() {
    // LOSE: Tiden är slut
    if (this.timeLeft <= 0) {
      this.gameStatus = 'lost';
      clearInterval(this.gameInterval);
      alert(`⏰ TIDEN ÄR UTE! Score: ${this.score}`);
      return;
    }

    // WIN: Allt SKRÄP är samlat (ignorera hinder och power-ups!)
    const trashLeft = this.items.filter(item => item.type === 'trash').length;

    if (trashLeft === 0) {
      this.gameStatus = 'won';
      clearInterval(this.gameInterval);
      alert(`🎉 DU VANN! Score: ${this.score} | Tid kvar: ${this.timeLeft}s`);
      return;
    }
  }
};

window.game = game;