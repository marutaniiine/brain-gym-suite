import { useState, useEffect } from 'react'
import './GameCommon.css'

interface Props {
  onComplete: (score: number, difficulty: number) => void
  onBack: () => void
}

const COLORS = [
  { name: '赤', value: '#FF4444', category: 'warm' },
  { name: '青', value: '#4444FF', category: 'cool' },
  { name: '緑', value: '#44DD44', category: 'cool' },
  { name: '黄', value: '#FFDD44', category: 'warm' },
  { name: 'ピンク', value: '#FF88CC', category: 'warm' },
  { name: '紫', value: '#AA44FF', category: 'cool' },
]

export default function ColorSort({ onComplete, onBack }: Props) {
  const [difficulty, setDifficulty] = useState<number>(1)
  const [gameStarted, setGameStarted] = useState(false)
  const [currentColor, setCurrentColor] = useState<typeof COLORS[0] | null>(null)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(30)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)

  const generateColor = () => {
    setCurrentColor(COLORS[Math.floor(Math.random() * COLORS.length)])
  }

  const startGame = () => {
    setGameStarted(true)
    setScore(0)
    setCorrectCount(0)
    setWrongCount(0)
    setTimeLeft(difficulty === 1 ? 40 : difficulty === 2 ? 35 : 30)
    generateColor()
  }

  useEffect(() => {
    if (gameStarted && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000)
      return () => clearTimeout(timer)
    } else if (gameStarted && timeLeft === 0) {
      onComplete(score, difficulty)
    }
  }, [gameStarted, timeLeft])

  const handleAnswer = (category: 'warm' | 'cool') => {
    if (!currentColor) return

    const correct = currentColor.category === category
    if (correct) {
      setScore(prev => prev + 5)
      setCorrectCount(prev => prev + 1)
    } else {
      setScore(prev => Math.max(0, prev - 2))
      setWrongCount(prev => prev + 1)
    }

    generateColor()
  }

  if (!gameStarted) {
    return (
      <div className="game-container">
        <div className="game-header">
          <button onClick={onBack} className="back-btn">← 戻る</button>
          <h2>🌈 色分類</h2>
        </div>

        <div className="game-setup">
          <p className="game-instruction">
            表示される色が<strong>暖色</strong>か<strong>寒色</strong>かを素早く判定してください。<br />
            <br />
            暖色: 赤、黄、ピンクなど<br />
            寒色: 青、緑、紫など
          </p>
          <h3>難易度を選択</h3>
          <div className="difficulty-btns">
            <button
              className={difficulty === 1 ? 'active' : ''}
              onClick={() => setDifficulty(1)}
            >
              初級（40秒）
            </button>
            <button
              className={difficulty === 2 ? 'active' : ''}
              onClick={() => setDifficulty(2)}
            >
              中級（35秒）
            </button>
            <button
              className={difficulty === 3 ? 'active' : ''}
              onClick={() => setDifficulty(3)}
            >
              上級（30秒）
            </button>
          </div>
          <button onClick={startGame} className="start-btn">ゲーム開始</button>
        </div>
      </div>
    )
  }

  return (
    <div className="game-container">
      <div className="game-header">
        <button onClick={onBack} className="back-btn">← 戻る</button>
        <h2>🌈 色分類</h2>
      </div>

      <div className="game-info">
        <div>スコア: {score}</div>
        <div>正解: {correctCount} / 不正解: {wrongCount}</div>
        <div>残り: {timeLeft}秒</div>
      </div>

      <div className="color-sort-area">
        {currentColor && (
          <>
            <div className="color-display-box" style={{ backgroundColor: currentColor.value }}>
              <div className="color-name">{currentColor.name}</div>
            </div>

            <div className="sort-buttons">
              <button
                className="sort-btn warm-btn"
                onClick={() => handleAnswer('warm')}
              >
                🔥 暖色
              </button>
              <button
                className="sort-btn cool-btn"
                onClick={() => handleAnswer('cool')}
              >
                ❄️ 寒色
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
