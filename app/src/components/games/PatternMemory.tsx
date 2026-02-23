import { useState, useEffect } from 'react'
import './GameCommon.css'

interface Props {
  onComplete: (score: number, difficulty: number) => void
  onBack: () => void
}

export default function PatternMemory({ onComplete, onBack }: Props) {
  const [difficulty, setDifficulty] = useState<number>(1)
  const [gameStarted, setGameStarted] = useState(false)
  const [phase, setPhase] = useState<'show' | 'input' | 'result'>('show')
  const [pattern, setPattern] = useState<number[]>([])
  const [userPattern, setUserPattern] = useState<number[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(3)
  const [round, setRound] = useState(1)
  const [highlightedCell, setHighlightedCell] = useState<number | null>(null)
  const maxRounds = 8

  const gridSize = 9

  const generatePattern = (length: number) => {
    return Array.from({ length }, () => Math.floor(Math.random() * gridSize))
  }

  const startGame = () => {
    setGameStarted(true)
    setLevel(difficulty === 1 ? 3 : difficulty === 2 ? 4 : 5)
    setScore(0)
    setRound(1)
    startRound()
  }

  const startRound = () => {
    const newPattern = generatePattern(level)
    setPattern(newPattern)
    setUserPattern([])
    setPhase('show')
    setCurrentIndex(0)
  }

  useEffect(() => {
    if (phase === 'show' && currentIndex < pattern.length) {
      const interval = difficulty === 1 ? 800 : difficulty === 2 ? 600 : 500
      setHighlightedCell(pattern[currentIndex])

      const timer = setTimeout(() => {
        setHighlightedCell(null)
        setTimeout(() => {
          setCurrentIndex(prev => prev + 1)
        }, 200)
      }, interval)

      return () => clearTimeout(timer)
    } else if (phase === 'show' && currentIndex === pattern.length) {
      setTimeout(() => {
        setPhase('input')
      }, 500)
    }
  }, [phase, currentIndex, pattern, difficulty])

  const handleCellClick = (index: number) => {
    if (phase !== 'input') return

    const newUserPattern = [...userPattern, index]
    setUserPattern(newUserPattern)

    setHighlightedCell(index)
    setTimeout(() => setHighlightedCell(null), 200)

    if (newUserPattern.length === pattern.length) {
      checkAnswer(newUserPattern)
    }
  }

  const checkAnswer = (answer: number[]) => {
    const correct = answer.every((val, idx) => val === pattern[idx])
    const points = correct ? level * 15 : 0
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

  const isCorrect = userPattern.length === pattern.length && userPattern.every((val, idx) => val === pattern[idx])

  if (!gameStarted) {
    return (
      <div className="game-container">
        <div className="game-header">
          <button onClick={onBack} className="back-btn">← 戻る</button>
          <h2>✨ パターン記憶</h2>
        </div>

        <div className="game-setup">
          <p className="game-instruction">
            光る順番を記憶して、同じ順番でタップしてください。<br />
            正解すると長さが増えます。
          </p>
          <h3>難易度を選択</h3>
          <div className="difficulty-btns">
            <button
              className={difficulty === 1 ? 'active' : ''}
              onClick={() => setDifficulty(1)}
            >
              初級（ゆっくり）
            </button>
            <button
              className={difficulty === 2 ? 'active' : ''}
              onClick={() => setDifficulty(2)}
            >
              中級（普通）
            </button>
            <button
              className={difficulty === 3 ? 'active' : ''}
              onClick={() => setDifficulty(3)}
            >
              上級（速い）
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
        <h2>✨ パターン記憶</h2>
      </div>

      <div className="game-info">
        <div>ラウンド: {round}/{maxRounds}</div>
        <div>スコア: {score}</div>
        <div>長さ: {level}</div>
      </div>

      <div className="pattern-memory-area">
        {phase === 'show' && (
          <div className="phase-label">パターンを見てください</div>
        )}
        {phase === 'input' && (
          <div className="phase-label">
            同じ順番でタップ ({userPattern.length}/{pattern.length})
          </div>
        )}
        {phase === 'result' && (
          <div className={`result-label ${isCorrect ? 'correct' : 'incorrect'}`}>
            {isCorrect ? '✅ 正解！' : '❌ 不正解'}
          </div>
        )}

        <div className="pattern-grid">
          {Array.from({ length: gridSize }).map((_, index) => (
            <div
              key={index}
              className={`pattern-cell ${highlightedCell === index ? 'highlighted' : ''}`}
              onClick={() => handleCellClick(index)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
