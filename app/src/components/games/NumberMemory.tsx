import { useState } from 'react'
import './GameCommon.css'

interface Props {
  onComplete: (score: number, difficulty: number) => void
  onBack: () => void
}

export default function NumberMemory({ onComplete, onBack }: Props) {
  const [difficulty, setDifficulty] = useState<number>(1)
  const [gameStarted, setGameStarted] = useState(false)
  const [phase, setPhase] = useState<'show' | 'input' | 'result'>('show')
  const [currentNumber, setCurrentNumber] = useState('')
  const [userInput, setUserInput] = useState('')
  const [level, setLevel] = useState(3)
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(1)
  const maxRounds = 10

  const generateNumber = (length: number) => {
    return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('')
  }

  const startGame = () => {
    setGameStarted(true)
    setLevel(difficulty === 1 ? 3 : difficulty === 2 ? 4 : 5)
    setScore(0)
    setRound(1)
    startRound()
  }

  const startRound = () => {
    const num = generateNumber(level)
    setCurrentNumber(num)
    setPhase('show')
    setUserInput('')

    const showTime = difficulty === 1 ? 3000 : difficulty === 2 ? 2000 : 1500
    setTimeout(() => {
      setPhase('input')
    }, showTime)
  }

  const handleSubmit = () => {
    const correct = userInput === currentNumber
    const points = correct ? level * 10 : 0
    setScore(prev => prev + points)
    setPhase('result')

    setTimeout(() => {
      if (round >= maxRounds) {
        onComplete(score + points, difficulty)
      } else {
        setRound(prev => prev + 1)
        if (correct) {
          setLevel(prev => prev + 1)
        }
        startRound()
      }
    }, 1500)
  }

  if (!gameStarted) {
    return (
      <div className="game-container">
        <div className="game-header">
          <button onClick={onBack} className="back-btn">← 戻る</button>
          <h2>🔢 数字記憶</h2>
        </div>

        <div className="game-setup">
          <p className="game-instruction">
            表示された数字を記憶して、正確に入力してください。<br />
            正解すると桁数が増えます。
          </p>
          <h3>難易度を選択</h3>
          <div className="difficulty-btns">
            <button
              className={difficulty === 1 ? 'active' : ''}
              onClick={() => setDifficulty(1)}
            >
              初級（3桁/3秒）
            </button>
            <button
              className={difficulty === 2 ? 'active' : ''}
              onClick={() => setDifficulty(2)}
            >
              中級（4桁/2秒）
            </button>
            <button
              className={difficulty === 3 ? 'active' : ''}
              onClick={() => setDifficulty(3)}
            >
              上級（5桁/1.5秒）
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
        <h2>🔢 数字記憶</h2>
      </div>

      <div className="game-info">
        <div>ラウンド: {round}/{maxRounds}</div>
        <div>スコア: {score}</div>
        <div>桁数: {level}</div>
      </div>

      <div className="number-memory-area">
        {phase === 'show' && (
          <div className="number-display">
            <div className="big-number">{currentNumber}</div>
            <div className="hint">この数字を覚えてください</div>
          </div>
        )}

        {phase === 'input' && (
          <div className="number-input-area">
            <div className="hint">覚えた数字を入力してください</div>
            <input
              type="text"
              className="number-input"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value.replace(/\D/g, ''))}
              maxLength={level}
              autoFocus
            />
            <button
              onClick={handleSubmit}
              className="submit-btn"
              disabled={userInput.length !== level}
            >
              回答する
            </button>
          </div>
        )}

        {phase === 'result' && (
          <div className="result-display">
            {userInput === currentNumber ? (
              <>
                <div className="result-icon">✅</div>
                <div className="result-text">正解！</div>
                <div className="result-detail">
                  正解: {currentNumber}<br />
                  +{level * 10} ポイント
                </div>
              </>
            ) : (
              <>
                <div className="result-icon">❌</div>
                <div className="result-text">不正解</div>
                <div className="result-detail">
                  正解: {currentNumber}<br />
                  あなたの回答: {userInput}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
