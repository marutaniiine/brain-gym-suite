import { useState } from 'react'
import './GameCommon.css'

interface Props {
  onComplete: (score: number, difficulty: number) => void
  onBack: () => void
}

export default function FlashCalculation({ onComplete, onBack }: Props) {
  const [difficulty, setDifficulty] = useState<number>(1)
  const [gameStarted, setGameStarted] = useState(false)
  const [phase, setPhase] = useState<'show' | 'input'>('show')
  const [calculation, setCalculation] = useState('')
  const [answer, setAnswer] = useState<number>(0)
  const [userInput, setUserInput] = useState('')
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(1)
  const [questionStartTime, setQuestionStartTime] = useState<number>(0)
  const maxRounds = 15

  const generateCalculation = () => {
    const range = difficulty === 1 ? 10 : difficulty === 2 ? 20 : 50
    const a = Math.floor(Math.random() * range) + 1
    const b = Math.floor(Math.random() * range) + 1
    const ops = ['+', '-', '×']
    const op = ops[Math.floor(Math.random() * ops.length)]

    let ans = 0
    let calc = ''

    switch (op) {
      case '+':
        ans = a + b
        calc = `${a} + ${b}`
        break
      case '-':
        ans = a - b
        calc = `${a} - ${b}`
        break
      case '×':
        const smallA = Math.floor(Math.random() * (difficulty === 1 ? 5 : 10)) + 1
        const smallB = Math.floor(Math.random() * (difficulty === 1 ? 5 : 10)) + 1
        ans = smallA * smallB
        calc = `${smallA} × ${smallB}`
        break
    }

    setCalculation(calc)
    setAnswer(ans)
  }

  const startGame = () => {
    setGameStarted(true)
    setScore(0)
    setRound(1)
    startRound()
  }

  const startRound = () => {
    generateCalculation()
    setPhase('show')
    setUserInput('')

    const showTime = difficulty === 1 ? 1500 : difficulty === 2 ? 1000 : 700
    setTimeout(() => {
      setPhase('input')
      setQuestionStartTime(Date.now())
    }, showTime)
  }

  const handleSubmit = () => {
    const reactionTime = Date.now() - questionStartTime

    const correct = parseInt(userInput) === answer
    const timeBonus = Math.max(0, 20 - Math.floor(reactionTime / 100))
    const points = correct ? 10 + timeBonus : 0

    setScore(prev => prev + points)

    if (round >= maxRounds) {
      onComplete(score + points, difficulty)
    } else {
      setRound(prev => prev + 1)
      startRound()
    }
  }

  if (!gameStarted) {
    return (
      <div className="game-container">
        <div className="game-header">
          <button onClick={onBack} className="back-btn">← 戻る</button>
          <h2>➕ フラッシュ計算</h2>
        </div>

        <div className="game-setup">
          <p className="game-instruction">
            一瞬表示される計算式を解いてください。<br />
            素早く正確に答えるほど高得点！
          </p>
          <h3>難易度を選択</h3>
          <div className="difficulty-btns">
            <button
              className={difficulty === 1 ? 'active' : ''}
              onClick={() => setDifficulty(1)}
            >
              初級（1.5秒表示）
            </button>
            <button
              className={difficulty === 2 ? 'active' : ''}
              onClick={() => setDifficulty(2)}
            >
              中級（1秒表示）
            </button>
            <button
              className={difficulty === 3 ? 'active' : ''}
              onClick={() => setDifficulty(3)}
            >
              上級（0.7秒表示）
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
        <h2>➕ フラッシュ計算</h2>
      </div>

      <div className="game-info">
        <div>問題: {round}/{maxRounds}</div>
        <div>スコア: {score}</div>
      </div>

      <div className="flash-calc-area">
        {phase === 'show' && (
          <div className="flash-display">
            <div className="flash-calc">{calculation}</div>
          </div>
        )}

        {phase === 'input' && (
          <div className="flash-input-area">
            <div className="flash-question">{calculation} = ?</div>
            <input
              type="number"
              className="flash-input"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && userInput && handleSubmit()}
              autoFocus
              placeholder="答え"
            />
            <button
              onClick={handleSubmit}
              className="submit-btn"
              disabled={!userInput}
            >
              回答する
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
