import { useState, useEffect } from 'react'
import './GameCommon.css'

interface Props {
  onComplete: (score: number, difficulty: number) => void
  onBack: () => void
}

const COLORS = [
  { name: '赤', value: '#FF4444' },
  { name: '青', value: '#4444FF' },
  { name: '緑', value: '#44DD44' },
  { name: '黄', value: '#FFDD44' },
]

export default function StroopTest({ onComplete, onBack }: Props) {
  const [difficulty, setDifficulty] = useState<number>(1)
  const [gameStarted, setGameStarted] = useState(false)
  const [currentWord, setCurrentWord] = useState('')
  const [currentColor, setCurrentColor] = useState('')
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(1)
  const [timeLeft, setTimeLeft] = useState<number>(0)
  const [reactionTimes, setReactionTimes] = useState<number[]>([])
  const [questionStartTime, setQuestionStartTime] = useState<number>(0)
  const maxRounds = difficulty === 1 ? 15 : difficulty === 2 ? 20 : 25

  const generateQuestion = () => {
    const wordColor = COLORS[Math.floor(Math.random() * COLORS.length)]
    const displayColor = COLORS[Math.floor(Math.random() * COLORS.length)]
    setCurrentWord(wordColor.name)
    setCurrentColor(displayColor.value)
    setQuestionStartTime(Date.now())
  }

  const startGame = () => {
    setGameStarted(true)
    setScore(0)
    setRound(1)
    setReactionTimes([])
    setTimeLeft(difficulty === 1 ? 45 : difficulty === 2 ? 40 : 35)
    generateQuestion()
  }

  useEffect(() => {
    if (gameStarted && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000)
      return () => clearTimeout(timer)
    } else if (gameStarted && timeLeft === 0) {
      const avgReactionTime = reactionTimes.length > 0
        ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
        : 0
      const finalScore = score + Math.max(0, 100 - Math.floor(avgReactionTime / 10))
      onComplete(finalScore, difficulty)
    }
  }, [gameStarted, timeLeft])

  const handleAnswer = (colorName: string) => {
    const correct = colorName === COLORS.find(c => c.value === currentColor)?.name
    const reactionTime = Date.now() - questionStartTime
    setReactionTimes(prev => [...prev, reactionTime])

    if (correct) {
      setScore(prev => prev + 10)
    } else {
      setScore(prev => Math.max(0, prev - 3))
    }

    if (round >= maxRounds) {
      const avgReactionTime = [...reactionTimes, reactionTime].reduce((a, b) => a + b, 0) / (reactionTimes.length + 1)
      const finalScore = score + (correct ? 10 : -3) + Math.max(0, 100 - Math.floor(avgReactionTime / 10))
      onComplete(finalScore, difficulty)
    } else {
      setRound(prev => prev + 1)
      generateQuestion()
    }
  }

  if (!gameStarted) {
    return (
      <div className="game-container">
        <div className="game-header">
          <button onClick={onBack} className="back-btn">← 戻る</button>
          <h2>🎨 ストループテスト</h2>
        </div>

        <div className="game-setup">
          <p className="game-instruction">
            表示された<strong>文字の色</strong>を答えてください。<br />
            文字が示す色ではなく、表示されている色を選びましょう。
          </p>
          <div className="stroop-example">
            <div style={{ color: '#4444FF', fontSize: '2rem', fontWeight: 'bold' }}>赤</div>
            <div style={{ fontSize: '0.9rem', marginTop: '8px' }}>
              この場合、正解は「青」です（文字の色が青）
            </div>
          </div>
          <h3>難易度を選択</h3>
          <div className="difficulty-btns">
            <button
              className={difficulty === 1 ? 'active' : ''}
              onClick={() => setDifficulty(1)}
            >
              初級（45秒）
            </button>
            <button
              className={difficulty === 2 ? 'active' : ''}
              onClick={() => setDifficulty(2)}
            >
              中級（40秒）
            </button>
            <button
              className={difficulty === 3 ? 'active' : ''}
              onClick={() => setDifficulty(3)}
            >
              上級（35秒）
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
        <h2>🎨 ストループテスト</h2>
      </div>

      <div className="game-info">
        <div>問題: {round}/{maxRounds}</div>
        <div>スコア: {score}</div>
        <div>残り: {timeLeft}秒</div>
      </div>

      <div className="stroop-area">
        <div className="stroop-question">
          <div className="stroop-instruction">この文字の色は？</div>
          <div className="stroop-word" style={{ color: currentColor }}>
            {currentWord}
          </div>
        </div>

        <div className="stroop-buttons">
          {COLORS.map(color => (
            <button
              key={color.name}
              className="stroop-btn"
              style={{ backgroundColor: color.value }}
              onClick={() => handleAnswer(color.name)}
            >
              {color.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
