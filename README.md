# Snake Game

A classic Snake game built with Flask (Python backend) and HTML5 Canvas (JavaScript frontend).

## Project Structure

```
snake-game/
├── app.py              # Flask server and game logic
├── Dockerfile          # Docker configuration for containerization
├── .dockerignore        # Files to exclude from Docker image
├── requirements.txt    # Python dependencies
├── static/
│   ├── index.html      # Main HTML page
│   ├── game.js         # Game rendering and input handling
│   └── style.css       # Styling
└── README.md           # This file
```

## Features

- **Classic gameplay:** Control the snake with arrow keys or WASD
- **Food spawning:** Eat food to grow and increase your score
- **Collision detection:** Game ends when snake hits walls or itself
- **High score tracking:** Stores your best score in browser localStorage
- **Pause/Resume:** Pause the game mid-play and resume when ready
- **Responsive design:** Clean, modern UI with color-coded snake and food

## Prerequisites

- Python 3.7+ installed
- macOS/Linux/Windows terminal access
- A modern web browser (Chrome, Firefox, Safari, Edge)

## Installation & Setup

### Option 1: Run Locally (Without Docker)

#### 1. Navigate to the project directory
```bash
cd snake-game
```

#### 2. Install Python dependencies
```bash
pip install -r requirements.txt
```

This installs Flask, which is the only external dependency needed.

#### 3. Start the Flask server
```bash
python app.py
```

You should see output like:
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

#### 4. Open the game in your browser
Go to `http://localhost:5000` in your web browser.

---

### Option 2: Run with Docker (Containerized)

#### Prerequisites
- Docker installed on your system ([Install Docker](https://www.docker.com/products/docker-desktop))

#### 1. Navigate to the project directory
```bash
cd snake-game
```

#### 2. Build the Docker image
```bash
docker build -t snake-game .
```

This creates a Docker image named `snake-game` based on the Dockerfile.

#### 3. Run the container
```bash
docker run -p 5000:5000 snake-game
```

This starts a container and maps port 5000 from the container to your local machine.

Expected output:
```
 * Running on http://0.0.0.0:5000
 * Press CTRL+C to quit
```

#### 4. Open the game in your browser
Go to `http://localhost:5000` in your web browser.

#### Stopping the Container
Press `Ctrl+C` in your terminal to stop the container.

#### Running in Background
```bash
docker run -d -p 5000:5000 --name snake-game snake-game
```

Then stop with:
```bash
docker stop snake-game
```

---

## How to Play

1. **Click "Start Game"** to begin
2. **Use arrow keys or WASD** to control the snake direction:
   - **↑** or **W** — Move up
   - **↓** or **S** — Move down
   - **←** or **A** — Move left
   - **→** or **D** — Move right
3. **Eat red food** to grow and gain 10 points
4. **Avoid walls and yourself** to keep playing
5. **Click "Pause"** to pause mid-game, or **"Resume"** to continue
6. **When game ends**, click **"Play Again"** to restart

### Input Tips
- **Press keys decisively:** Don't hold down keys, press and release them
- **Look for console feedback:** Open F12 → Console to see "Direction queued: X" messages confirming input
- **Input buffering:** Your inputs are queued, so you can press a direction before the snake moves and it will execute on the next game tick
- **Rapid key presses:** The direction queue prevents duplicate consecutive directions (can't accidentally queue the same direction twice)

## Game Rules

- The snake automatically moves forward in the current direction
- You cannot reverse directly into yourself (prevents accidental death)
- Snake grows by 1 segment each time it eats food
- Score increases by 10 per food eaten
- High score is saved and persists across browser sessions
- Game ends on wall collision or self-collision

## Game Configuration

Edit these constants in `app.py` to customize:

```python
GRID_WIDTH = 20   # Number of cells horizontally
GRID_HEIGHT = 20  # Number of cells vertically
```

Edit game speed in `static/game.js` to change difficulty:

```javascript
const GAME_SPEED = 150; // Milliseconds per move (lower = faster, higher = slower)
```

**Input Responsiveness:**
The game uses a **direction queue** to handle rapid key presses. This means:
- All your keypresses are queued and processed in order
- You can press a direction before the snake has moved yet, and it will execute on the next game tick
- The direction queue clears on game over/new game to avoid lag

**If the snake still feels unresponsive:**
- Try increasing `GAME_SPEED` in `game.js` (e.g., 150 → 200) for slower gameplay with better input feel
- Check browser console (F12) for "Direction queued: X" messages to verify input is registering
- Try pressing keys more deliberately to avoid extra rapid presses

## Stopping the Server

**Local (without Docker):**
Press `Ctrl+C` in your terminal.

**Docker (containerized):**
Press `Ctrl+C` in your terminal, or run:
```bash
docker stop snake-game
```

## Troubleshooting

**Port 5000 already in use? (Local)**
```bash
python app.py --port 5001
```

**Port 5000 already in use? (Docker)**
```bash
docker run -p 5001:5000 snake-game
```
Then access the game at `http://localhost:5001`

**Dependencies not installing?**
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

**Game not loading?**
- Make sure Flask is running (you should see "Running on http://127.0.0.1:5000" or similar)
- Try refreshing your browser
- Check your browser console for errors (F12 → Console tab)
- For Docker: ensure the container is running with `docker ps`

**Docker image won't build?**
Make sure you're in the `snake-game` directory with the Dockerfile present:
```bash
ls -la Dockerfile
docker build -t snake-game .
```

**Want to view running Docker containers?**
```bash
docker ps
```

**Want to remove a Docker image?**
```bash
docker rmi snake-game
```

## Technologies Used

- **Backend:** Flask (Python web framework)
- **Frontend:** HTML5, CSS3, JavaScript
- **Canvas API:** For game rendering
- **REST API:** For communication between backend and frontend
- **LocalStorage:** For persistent high score storage
- **Logging:** Python logging module for debugging and monitoring

## Logging & Debugging

The app includes comprehensive logging for debugging purposes:

**Log Location:**
- Local: `snake_game.log` in the project directory
- Docker: Logs are printed to container stdout (viewable with `docker logs`)

**Log Levels:**
- **DEBUG:** Detailed game movements, direction changes, API requests/responses
- **INFO:** Game start, food eaten, score updates, server startup
- **WARNING:** Invalid inputs, reverse direction attempts
- **ERROR:** Collisions (game over), server errors

**Example Log Output:**
```
2025-03-09 10:23:45,123 - __main__ - INFO - ==================================================
2025-03-09 10:23:45,123 - __main__ - INFO - NEW GAME STARTED
2025-03-09 10:23:45,123 - __main__ - INFO - Game initialized - Grid: 20x20
2025-03-09 10:23:46,234 - __main__ - DEBUG - Move request received - Direction: up
2025-03-09 10:23:46,235 - __main__ - INFO - Food eaten! Score: 10, Snake length: 2
2025-03-09 10:23:48,456 - __main__ - WARNING - GAME OVER: Wall collision at (21, 5)
```

**View Logs:**

Local:
```bash
tail -f snake_game.log
```

Docker:
```bash
docker logs <CONTAINER_ID>
docker logs --follow <CONTAINER_ID>  # Live logs
```

**Debugging Tips:**
- Check logs when game behaves unexpectedly
- Look for "Direction set to X" entries to verify input is being registered
- Watch for collision messages to debug edge cases
- Monitor score updates to verify food spawning logic

## Future Enhancements

- Difficulty levels with increasing snake speed
- Mobile touch controls
- Obstacles in the game area
- Multiplayer support
- Sound effects and animations
- Leaderboard system

---

Enjoy the game!
