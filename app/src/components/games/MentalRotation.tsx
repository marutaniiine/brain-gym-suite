import { useState } from 'react'
import './GameCommon.css'

interface Props {
  onComplete: (score: number, difficulty: number) => void
  onBack: () => void
}

interface Shape {
  blocks: [number, number][]
  rotation: number
}

const SHAPES: [number, number][][] = [
  [[0, 0], [1, 0], [2, 0], [2, 1]],  // L字
  [[0, 0], [1, 0], [1, 1], [2, 1]],  // Z字
  [[0, 0], [1, 0], [0, 1], [1, 1]],  // 正方形
  [[0, 0], [1, 0], [2, 0], [1, 1]],  // T字
  [[0, 0], [1, 0], [2, 0], [0, 1]],  // 逆L字
]

export default function MentalRotation({ onComplete, onBack }: Props) {
  const [difficulty, setDifficulty] = useState<number>(1)
  const [gameStarted, setGameStarted] = useState(false)
  const [leftShape, setLeftShape] = useState<Shape | null>(null)
  const [rightShape, setRightShape] = useState<Shape | null>(null)
  const [isMatch, setIsMatch] = useState(false)
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(1)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const maxRounds = 10

  const rotateBlocks = (blocks: [number, number][], rotation: number): [number, number][] => {
    let rotated: [number, number][] = [...blocks]
    for (let i = 0; i < rotation; i++) {
      rotated = rotated.map(([x, y]) => [-y, x] as [number, number])
    }
    // 正規化（最小座標を0にする）
    const minX = Math.min(...rotated.map(([x]) => x))
    const minY = Math.min(...rotated.map(([, y]) => y))
    return rotated.map(([x, y]) => [x - minX, y - minY] as [number, number])
  }

  const generateRound = () => {
    const baseShape: [number, number][] = SHAPES[Math.floor(Math.random() * SHAPES.length)]
    const leftRotation = Math.floor(Math.random() * 4)

    let rightRotation: number
    let match: boolean

    if (Math.random() < 0.5) {
      // 一致させる
      rightRotation = Math.floor(Math.random() * 4)
      match = true
    } else {
      // 不一致にする（鏡像反転）
      const mirroredShape: [number, number][] = baseShape.map(([x, y]) => [-x, y] as [number, number])
      const normalizedMirror = rotateBlocks(mirroredShape, 0)
      rightRotation = Math.floor(Math.random() * 4)

      setLeftShape({ blocks: baseShape, rotation: leftRotation })
      setRightShape({ blocks: normalizedMirror, rotation: rightRotation })
      setIsMatch(false)
      setFeedback(null)
      return
    }

    setLeftShape({ blocks: baseShape, rotation: leftRotation })
    setRightShape({ blocks: baseShape, rotation: rightRotation })
    setIsMatch(match)
    setFeedback(null)
  }

  const startGame = () => {
    setGameStarted(true)
    setScore(0)
    setRound(1)
    generateRound()
  }

  const handleAnswer = (answer: boolean) => {
    const correct = answer === isMatch
    setFeedback(correct ? 'correct' : 'wrong')

    if (correct) {
      setScore(prev => prev + (difficulty * 10))
    }

    setTimeout(() => {
      if (round >= maxRounds) {
        onComplete(score + (correct ? difficulty * 10 : 0), difficulty)
      } else {
        setRound(prev => prev + 1)
        generateRound()
      }
    }, 1000)
  }

  const renderShape = (shape: Shape | null, size: number = 50) => {
    if (!shape) return null

    const rotatedBlocks = rotateBlocks(shape.blocks, shape.rotation)
    const maxX = Math.max(...rotatedBlocks.map(([x]) => x))
    const maxY = Math.max(...rotatedBlocks.map(([, y]) => y))
    const width = (maxX + 1) * size
    const height = (maxY + 1) * size

    return (
      <svg width={width} height={height} style={{ margin: '20px' }}>
        {rotatedBlocks.map(([x, y], i) => (
          <rect
            key={i}
            x={x * size}
            y={y * size}
            width={size - 2}
            height={size - 2}
            fill="#667eea"
            stroke="#fff"
            strokeWidth="2"
          />
        ))}
      </svg>
    )
  }

  if (!gameStarted) {
    return (
      <div className="game-container">
        <div className="game-header">
          <button onClick={onBack} className="back-btn">← 戻る</button>
          <h2>🔄 メンタルローテーション</h2>
        </div>

        <div className="game-setup">
          <p className="game-instruction">
            2つの図形を見て、回転させると<strong>同じ形になるか</strong>判定してください。<br />
            鏡像反転（左右反転）は同じ形として扱いません。
          </p>
          <h3>難易度を選択</h3>
          <div className="difficulty-btns">
            <button
              className={difficulty === 1 ? 'active' : ''}
              onClick={() => setDifficulty(1)}
            >
              初級
            </button>
            <button
              className={difficulty === 2 ? 'active' : ''}
              onClick={() => setDifficulty(2)}
            >
              中級
            </button>
            <button
              className={difficulty === 3 ? 'active' : ''}
              onClick={() => setDifficulty(3)}
            >
              上級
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
        <h2>🔄 メンタルローテーション</h2>
      </div>

      <div className="game-info">
        <div>問題: {round}/{maxRounds}</div>
        <div>スコア: {score}</div>
      </div>

      <div className="mental-rotation-area">
        {feedback && (
          <div className={`feedback-banner ${feedback}`}>
            {feedback === 'correct' ? '✅ 正解！' : '❌ 不正解'}
          </div>
        )}

        <div className="shapes-comparison">
          <div className="shape-box">
            {renderShape(leftShape)}
          </div>
          <div className="vs-label">=?</div>
          <div className="shape-box">
            {renderShape(rightShape)}
          </div>
        </div>

        <div className="rotation-buttons">
          <button
            className="rotation-btn same-btn"
            onClick={() => handleAnswer(true)}
            disabled={feedback !== null}
          >
            ⭕ 同じ形
          </button>
          <button
            className="rotation-btn different-btn"
            onClick={() => handleAnswer(false)}
            disabled={feedback !== null}
          >
            ❌ 違う形
          </button>
        </div>
      </div>
    </div>
  )
}
