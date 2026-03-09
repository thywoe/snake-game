from flask import Flask, jsonify, request, send_from_directory
import random
import logging
from datetime import datetime

app = Flask(__name__)

# Configure logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('snake_game.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Constants
GRID_WIDTH = 20
GRID_HEIGHT = 20

class SnakeGame:
    def __init__(self):
        self.reset()
    
    def reset(self):
        """Initialize a new game"""
        # Snake starts in the middle, moving right
        self.snake = [(GRID_WIDTH // 2, GRID_HEIGHT // 2)]
        self.direction = (1, 0)  # (dx, dy)
        self.next_direction = (1, 0)
        self.food = self.spawn_food()
        self.score = 0
        self.game_over = False
        logger.info(f"Game reset: Snake at {self.snake[0]}, Food at {self.food}")
    
    def spawn_food(self):
        """Spawn food at a random position not on the snake"""
        while True:
            x = random.randint(0, GRID_WIDTH - 1)
            y = random.randint(0, GRID_HEIGHT - 1)
            if (x, y) not in self.snake:
                logger.debug(f"Food spawned at ({x}, {y})")
                return (x, y)
    
    def set_direction(self, direction_str):
        """Set the next direction (prevent reversing into self)"""
        directions = {
            'up': (0, -1),
            'down': (0, 1),
            'left': (-1, 0),
            'right': (1, 0)
        }
        if direction_str in directions:
            new_dir = directions[direction_str]
            # Prevent reversing: check if opposite of current direction
            if (new_dir[0] * -1, new_dir[1] * -1) != self.direction:
                self.next_direction = new_dir
                logger.debug(f"Direction set to {direction_str}")
            else:
                logger.debug(f"Direction change blocked: {direction_str} (would reverse into self)")
        else:
            logger.warning(f"Invalid direction requested: {direction_str}")
    
    def move(self):
        """Move the snake and check for collisions"""
        if self.game_over:
            logger.debug("Move requested but game is already over")
            return
        
        # Update direction
        self.direction = self.next_direction
        
        # Calculate new head position
        head_x, head_y = self.snake[0]
        new_head = (head_x + self.direction[0], head_y + self.direction[1])
        
        # Check wall collision
        if not (0 <= new_head[0] < GRID_WIDTH and 0 <= new_head[1] < GRID_HEIGHT):
            self.game_over = True
            logger.warning(f"GAME OVER: Wall collision at {new_head}")
            return
        
        # Check self collision
        if new_head in self.snake:
            self.game_over = True
            logger.warning(f"GAME OVER: Self collision at {new_head}")
            return
        
        # Add new head
        self.snake.insert(0, new_head)
        
        # Check food collision
        if new_head == self.food:
            self.score += 10
            old_food = self.food
            self.food = self.spawn_food()
            logger.info(f"Food eaten! Score: {self.score}, Snake length: {len(self.snake)}, Old food: {old_food}, New food: {self.food}")
        else:
            # Remove tail if no food eaten (no growth)
            self.snake.pop()
            logger.debug(f"Snake moved to {new_head}, length: {len(self.snake)}")
    
    def get_state(self):
        """Return the current game state as a dictionary"""
        return {
            'snake': self.snake,
            'food': self.food,
            'score': self.score,
            'game_over': self.game_over,
            'grid_width': GRID_WIDTH,
            'grid_height': GRID_HEIGHT
        }

# Global game instance
game = SnakeGame()

# Error handlers
@app.errorhandler(404)
def not_found(error):
    logger.warning(f"404 - Route not found: {request.path}")
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def server_error(error):
    logger.error(f"500 - Server error: {error}", exc_info=True)
    return jsonify({'error': 'Internal server error'}), 500

@app.before_request
def log_request():
    logger.debug(f"Request: {request.method} {request.path}")

@app.after_request
def log_response(response):
    logger.debug(f"Response: {response.status}")
    return response

@app.route('/')
def index():
    """Serve the main HTML page"""
    logger.info("Serving index page")
    return send_from_directory('static', 'index.html')

@app.route('/api/start', methods=['POST'])
def start_game():
    """Start a new game"""
    global game
    logger.info("=" * 50)
    logger.info("NEW GAME STARTED")
    logger.info("=" * 50)
    game = SnakeGame()
    state = game.get_state()
    logger.info(f"Game initialized - Grid: {state['grid_width']}x{state['grid_height']}")
    return jsonify(state)

@app.route('/api/move', methods=['POST'])
def move_game():
    """Move the game forward"""
    direction = request.args.get('direction', 'right')
    logger.debug(f"Move request received - Direction: {direction}")
    game.set_direction(direction)
    game.move()
    state = game.get_state()
    if state['game_over']:
        logger.warning(f"Game Over! Final Score: {state['score']}, Snake Length: {len(state['snake'])}")
    return jsonify(state)

@app.route('/api/state', methods=['GET'])
def get_state():
    """Get the current game state"""
    logger.debug(f"State requested - Score: {game.score}, Snake Length: {len(game.snake)}")
    return jsonify(game.get_state())

if __name__ == '__main__':
    logger.info("=" * 50)
    logger.info("SNAKE GAME SERVER STARTING")
    logger.info("=" * 50)
    logger.info(f"Grid size: {GRID_WIDTH}x{GRID_HEIGHT}")
    logger.info("Server running on http://0.0.0.0:5000")
    logger.info("=" * 50)
    try:
        app.run(debug=True, port=5000, host='0.0.0.0')
    except Exception as e:
        logger.error(f"Server error: {e}", exc_info=True)
        raise
    finally:
        logger.info("SNAKE GAME SERVER STOPPED")
