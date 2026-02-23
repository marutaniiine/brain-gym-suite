import { useState, useEffect } from 'react'
import './GameCommon.css'

interface Props {
  onComplete: (score: number, difficulty: number) => void
  onBack: () => void
}

export default function MultiTask({ onComplete, onBack }: Props) {
  const [difficulty, setDifficulty] = useState<number>(1)
  const [gameStarted, setGameStarted] = useState(false)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(30)

  // Task 1: 計算問題
  const [calculation, setCalculation] = useState('')
  const [calcAnswer, setCalcAnswer] = useState<number>(0)
  const [userCalcInput, setUserCalcInput] = useState('')

  // Task 2: 色と文字の一致
  const [colorWord, setColorWord] = useState('')
  const [colorDisplay, setColorDisplay] = useState('')
  const [colorMatch, setColorMatch] = useState(false)

  const COLORS = [
    { name: '赤', value: '#FF4444' },
    { name: '青', value: '#4444FF' },
    { name: '緑', value: '#44DD44' },
  ]

  const generateCalculation = () => {
    const a = Math.floor(Math.random() * (difficulty === 1 ? 10 : difficulty === 2 ? 20 : 30)) + 1
    const b = Math.floor(Math.random() * (difficulty === 1 ? 10 : difficulty === 2 ? 20 : 30)) + 1
    const ops = ['+', '-']
    const op = ops[Math.floor(Math.random() * ops.length)]

    let answer = 0
    let calc = ''
    if (op === '+') {
      answer = a + b
      calc = `${a} + ${b}`
    } else {
      answer = a - b
      calc = `${a} - ${b}`
    }

    setCalculation(calc)
    setCalcAnswer(answer)
  }

  const generateColorTask = () => {
    const word = COLORS[Math.floor(Math.random() * COLORS.length)]
    const display = COLORS[Math.floor(Math.random() * COLORS.length)]
    setColorWord(word.name)
    setColorDisplay(display.value)
    setColorMatch(word.name === COLORS.find(c => c.value === display.value)?.name)
  }

  const startGame = () => {
    setGameStarted(true)
    setScore(0)
    setTimeLeft(difficulty === 1 ? 40 : difficulty === 2 ? 35 : 30)
    setUserCalcInput('')
    generateCalculation()
    generateColorTask()
  }

  useEffect(() => {
    if (gameStarted && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000)
      return () => clearTimeout(timer)
    } else if (gameStarted && timeLeft === 0) {
      onComplete(score, difficulty)
    }
  }, [gameStarted, timeLeft])

  const handleCalcSubmit = () => {
    if (parseInt(userCalcInput) === calcAnswer) {
      setScore(prev => prev + 5)
    }
    setUserCalcInput('')
    generateCalculation()
  }

  const handleColorAnswer = (answer: boolean) => {
    if (answer === colorMatch) {
      setScore(prev => prev + 3)
    }
    generateColorTask()
  }

  if (!gameStarted) {
    return (
      <div className="game-container">
        <div className="game-header">
          <button onClick={onBack} className="back-btn">← 戻る</button>
          <h2>⚡ マルチタスク</h2>
        </div>

        <div className="game-setup">
          <p className="game-instruction">
            <strong>2つのタスクを同時にこなしましょう！</strong><br />
            上：計算問題を解く<br />
            下：文字と色が一致しているか判定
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
        <h2>⚡ マルチタスク</h2>
      </div>

      <div className="game-info">
        <div>スコア: {score}</div>
        <div>残り: {timeLeft}秒</div>
      </div>

      <div className="multitask-area">
        {/* タスク1: 計算 */}
        <div className="task-panel task-calc">
          <h3>計算問題</h3>
          <div className="calc-question">{calculation} = ?</div>
          <div className="calc-input-group">
            <input
              type="number"
              className="calc-input"
              value={userCalcInput}
              onChange={(e) => setUserCalcInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCalcSubmit()}
              placeholder="答え"
            />
            <button onClick={handleCalcSubmit} className="calc-submit">
              回答
            </button>
          </div>
        </div>

        {/* タスク2: 色判定 */}
        <div className="task-panel task-color">
          <h3>文字と色は一致している？</h3>
          <div className="color-word" style={{ color: colorDisplay }}>
            {colorWord}
          </div>
          <div className="color-buttons">
            <button onClick={() => handleColorAnswer(true)} className="yes-btn">
              ⭕ 一致
            </button>
            <button onClick={() => handleColorAnswer(false)} className="no-btn">
              ❌ 不一致
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
