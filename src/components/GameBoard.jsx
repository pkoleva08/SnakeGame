import { useState, useEffect, useCallback } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 25;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const GAME_SPEED = 150;

export default function GameBoard() {
  const [playerName, setPlayerName] = useState('');
  const [gameStarted, setGameStarted] = useState(false);
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [applesEaten, setApplesEaten] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [showNewRecord, setShowNewRecord] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

 
  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    setFood(newFood);
  }, []);


  const checkCollision = useCallback((head) => {

    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true;
    }

    for (let segment of snake) {
      if (head.x === segment.x && head.y === segment.y) {
        return true;
      }
    }
    return false;
  }, [snake]);

  const moveSnake = useCallback(() => {
    if (isGameOver || !isMoving) return;

    const newSnake = [...snake];
    const head = { x: newSnake[0].x + direction.x, y: newSnake[0].y + direction.y };

    if (checkCollision(head)) {
      setIsGameOver(true);
      return;
    }

    newSnake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      const newScore = score + 1;
      const newApples = applesEaten + 1;
      setScore(newScore);
      setApplesEaten(newApples);
      generateFood();
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  }, [snake, direction, food, isGameOver, isMoving, checkCollision, generateFood, score, applesEaten]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0 || !isMoving) {
            setDirection({ x: 0, y: -1 });
            setIsMoving(true);
          }
          break;
        case 'ArrowDown':
          if (direction.y === 0 || !isMoving) {
            setDirection({ x: 0, y: 1 });
            setIsMoving(true);
          }
          break;
        case 'ArrowLeft':
          if (direction.x === 0 || !isMoving) {
            setDirection({ x: -1, y: 0 });
            setIsMoving(true);
          }
          break;
        case 'ArrowRight':
          if (direction.x === 0 || !isMoving) {
            setDirection({ x: 1, y: 0 });
            setIsMoving(true);
          }
          break;
        case ' ':
          if (showNewRecord) {
            setShowNewRecord(false);
          } else if (isGameOver) {
            resetGame();
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction, isMoving, showNewRecord, isGameOver]);

  useEffect(() => {
    const gameInterval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameInterval);
  }, [moveSnake]);

  useEffect(() => {
    if (isGameOver && score > 0) {
      if (score > highScore) {
        setHighScore(score);
        setShowNewRecord(true);
      }
    }
  }, [isGameOver, score, highScore]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood({ x: 15, y: 15 });
    setIsGameOver(false);
    setScore(0);
    setApplesEaten(0);
    setShowNewRecord(false);
    setIsMoving(false);
  };

  const startGame = () => {
    if (playerName.trim()) {
      setGameStarted(true);
    }
  };

  if (!gameStarted) {
    return (
      <div className="start-screen">
        <div className="start-container">
          <h1 className="start-title"> Snake Game </h1>
          <div className="start-form">
            <label htmlFor="playerName">Въведи името си:</label>
            <input
              id="playerName"
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && startGame()}
              placeholder="Твоето име..."
              maxLength={20}
              autoFocus
            />
            <button onClick={startGame} className="start-button">
              Start Game
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="game-wrapper">
        <div className="stats-panel">
          <div className="player-info">
            <h3>Играч</h3>
            <p className="player-name">{playerName}</p>
          </div>

          <div className="stats-item">
            <div className="stat-label">Ябълки</div>
            <div className="stat-value">{applesEaten}</div>
          </div>

          <div className="stats-item">
            <div className="stat-label">Точки</div>
            <div className="stat-value">{score}</div>
          </div>

          <div className="stats-item">
            <div className="stat-label"> Рекорд</div>
            <div className="stat-value">{highScore}</div>
          </div>
        </div>

        <div className="game-container">
          <div 
            className="game-board"
            style={{
              width: GRID_SIZE * CELL_SIZE,
              height: GRID_SIZE * CELL_SIZE,
            }}
          >
            {snake.map((segment, index) => (
              <div
                key={index}
                className={index === 0 ? 'snake-head' : 'snake-segment'}
                style={{
                  left: segment.x * CELL_SIZE,
                  top: segment.y * CELL_SIZE,
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                }}
              />
            ))}

            <div
              className="food"
              style={{
                left: food.x * CELL_SIZE,
                top: food.y * CELL_SIZE,
                width: CELL_SIZE,
                height: CELL_SIZE,
              }}
            />

            {isGameOver && (
              <div className="game-over-overlay">
                <div className="game-over-text">GAME OVER</div>
              </div>
            )}
          </div>

          <div className="controls">
            <p>Стрелки за управление{isGameOver ? ' • SPACE за нова игра' : ''}</p>
          </div>
        </div>
      </div>

      {showNewRecord && (
        <div className="new-record-overlay">
          <div className="new-record-content">
            
            <h2 className="new-record-title">НОВ РЕКОРД!</h2>
            <p className="new-record-score">{score} точки</p>
            
          </div>
        </div>
      )}
    </>
  );
}
