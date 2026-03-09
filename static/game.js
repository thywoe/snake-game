// Game constants
const CELL_SIZE = 20;
const GAME_SPEED = 150; // ms per tick (increased from 100 for better responsiveness)

// DOM elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const gameOverMessage = document.getElementById('gameOverMessage');
const finalScoreDisplay = document.getElementById('finalScore');
const replayBtn = document.getElementById('replayBtn');

// Game state
let gameState = null;
let isGameRunning = false;
let isPaused = false;
let gameLoopId = null;
let nextDirection = 'right';
let directionQueue = []; // Queue to handle rapid direction changes
let lastSentDirection = 'right';

// Load high score from localStorage
function loadHighScore() {
    const stored = localStorage.getItem('snakeHighScore');
    return stored ? parseInt(stored) : 0;
}

function saveHighScore(score) {
    const currentHigh = loadHighScore();
    if (score > currentHigh) {
        localStorage.setItem('snakeHighScore', score.toString());
        updateHighScoreDisplay();
    }
}

function updateHighScoreDisplay() {
    highScoreDisplay.textContent = loadHighScore();
}

// Initialize high score on page load
updateHighScoreDisplay();

// Start a new game
async function startGame() {
    try {
        const response = await fetch('/api/start', { method: 'POST' });
        gameState = await response.json();
        isGameRunning = true;
        isPaused = false;
        nextDirection = 'right';
        lastSentDirection = 'right';
        directionQueue = []; // Clear direction queue on new game
        
        startBtn.textContent = 'Restart';
        pauseBtn.disabled = false;
        gameOverMessage.classList.add('hidden');
        
        console.log('Game started - Ready for input');
        
        // Start game loop
        if (gameLoopId) clearInterval(gameLoopId);
        gameLoopId = setInterval(updateGame, GAME_SPEED);
        
        draw();
    } catch (error) {
        console.error('Failed to start game:', error);
    }
}

// Update game state
async function updateGame() {
    if (!isGameRunning || isPaused) return;
    
    try {
        // Use queued direction, or fall back to nextDirection
        let directionToSend = nextDirection;
        if (directionQueue.length > 0) {
            directionToSend = directionQueue.shift();
            nextDirection = directionToSend; // Update nextDirection for next tick
        }
        
        lastSentDirection = directionToSend;
        const response = await fetch(`/api/move?direction=${directionToSend}`, { method: 'POST' });
        gameState = await response.json();
        
        updateScoreDisplay();
        draw();
        
        // Check if game is over
        if (gameState.game_over) {
            endGame();
        }
    } catch (error) {
        console.error('Failed to update game:', error);
    }
}

function updateScoreDisplay() {
    scoreDisplay.textContent = gameState.score;
}

// Draw the game
function draw() {
    if (!gameState) return;
    
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid (optional, light grid)
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= gameState.grid_width; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
    }
    for (let i = 0; i <= gameState.grid_height; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }
    
    // Draw snake
    gameState.snake.forEach((segment, index) => {
        if (index === 0) {
            // Head - green
            ctx.fillStyle = '#00ff00';
        } else {
            // Body - lighter green
            ctx.fillStyle = '#00cc00';
        }
        ctx.fillRect(
            segment[0] * CELL_SIZE + 1,
            segment[1] * CELL_SIZE + 1,
            CELL_SIZE - 2,
            CELL_SIZE - 2
        );
    });
    
    // Draw food
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(
        gameState.food[0] * CELL_SIZE + 1,
        gameState.food[1] * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
    );
}

function endGame() {
    isGameRunning = false;
    if (gameLoopId) clearInterval(gameLoopId);
    
    saveHighScore(gameState.score);
    finalScoreDisplay.textContent = gameState.score;
    gameOverMessage.classList.remove('hidden');
    
    pauseBtn.disabled = true;
}

// Keyboard controls with improved input handling
document.addEventListener('keydown', (event) => {
    if (!isGameRunning || gameState.game_over) return;
    
    const key = event.key.toLowerCase();
    let direction = null;
    
    switch (key) {
        case 'arrowup':
        case 'w':
            event.preventDefault();
            direction = 'up';
            break;
        case 'arrowdown':
        case 's':
            event.preventDefault();
            direction = 'down';
            break;
        case 'arrowleft':
        case 'a':
            event.preventDefault();
            direction = 'left';
            break;
        case 'arrowright':
        case 'd':
            event.preventDefault();
            direction = 'right';
            break;
    }
    
    // Queue direction change if valid and not duplicate
    if (direction && direction !== nextDirection && direction !== lastSentDirection) {
        directionQueue.push(direction);
        console.log(`Direction queued: ${direction}, Queue:`, directionQueue);
    }
});

// Button event listeners
startBtn.addEventListener('click', startGame);

pauseBtn.addEventListener('click', () => {
    if (!isGameRunning) return;
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
});

replayBtn.addEventListener('click', startGame);

// Initial draw (empty canvas)
draw();
