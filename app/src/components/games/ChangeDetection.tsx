import { useState } from 'react'
import './GameCommon.css'

interface Props {
  onComplete: (score: number, difficulty: number) => void
  onBack: () => void
}

interface Shape {
  x: number
  y: number
  color: string
  size: number
  shape: 'circle' | 'square' | 'triangle'
}

const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2']

export default function ChangeDetection({ onComplete, onBack }: Props) {
  const [difficulty, setDifficulty] = useState<number>(1)
  const [gameStarted, setGameStarted] = useState(false)
  const [phase, setPhase] = useState<'first' | 'blank' | 'second'>('first')
  const [firstShapes, setFirstShapes] = useState<Shape[]>([])
  const [secondShapes, setSecondShapes] = useState<Shape[]>([])
  const [changedIndex, setChangedIndex] = useState<number>(-1)
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(1)
  const [startTime, setStartTime] = useState<number>(0)
  const maxRounds = 8

  const shapeCount = difficulty === 1 ? 4 : difficulty === 2 ? 6 : 8

  const generateShapes = (): Shape[] => {
    const shapes: Shape[] = []
    const shapeTypes: Array<'circle' | 'square' | 'triangle'> = ['circle', 'square', 'triangle']

    for (let i = 0; i < shapeCount; i++) {
      shapes.push({
        x: 10 + (i % 3) * 30 + Math.random() * 10,
        y: 10 + Math.floor(i / 3) * 30 + Math.random() * 10,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: 40 + Math.random() * 20,
        shape: shapeTypes[Math.floor(Math.random() * shapeTypes.length)],
      })
    }
    return shapes
  }

  const createChangedShapes = (original: Shape[]): [Shape[], number] => {
    const changed = [...original]
    const changeIdx = Math.floor(Math.random() * original.length)
    const changeType = Math.floor(Math.random() * 3)

    switch (changeType) {
      case 0: // 色変更
        let newColor = COLORS[Math.floor(Math.random() * COLORS.length)]
        while (newColor === changed[changeIdx].color) {
          newColor = COLORS[Math.floor(Math.random() * COLORS.length)]
        }
        changed[changeIdx] = { ...changed[changeIdx], color: newColor }
        break
      case 1: // サイズ変更
        changed[changeIdx] = { ...changed[changeIdx], size: changed[changeIdx].size + 30 }
        break
      case 2: // 形変更
        const shapes: Array<'circle' | 'square' | 'triangle'> = ['circle', 'square', 'triangle']
        const currentShape = changed[changeIdx].shape
        const newShapes = shapes.filter(s => s !== currentShape)
        changed[changeIdx] = { ...changed[changeIdx], shape: newShapes[Math.floor(Math.random() * newShapes.length)] }
        break
    }

    return [changed, changeIdx]
  }

  const startGame = () => {
    setGameStarted(true)
    setScore(0)
    setRound(1)
    startRound()
  }

  const startRound = () => {
    const shapes = generateShapes()
    const [changedShapes, idx] = createChangedShapes(shapes)

    setFirstShapes(shapes)
    setSecondShapes(changedShapes)
    setChangedIndex(idx)
    setPhase('first')
    setStartTime(Date.now())

    setTimeout(() => {
      setPhase('blank')
      setTimeout(() => {
        setPhase('second')
      }, 500)
    }, difficulty === 1 ? 3000 : difficulty === 2 ? 2000 : 1500)
  }

  const handleShapeClick = (index: number) => {
    if (phase !== 'second') return

    const correct = index === changedIndex
    const timeBonus = Math.max(0, 50 - Math.floor((Date.now() - startTime) / 100))
    const points = correct ? 20 + timeBonus : 0

    setScore(prev => prev + points)

    if (round >= maxRounds) {
      onComplete(score + points, difficulty)
    } else {
      setRound(prev => prev + 1)
      startRound()
    }
  }

  const renderShape = (shape: Shape, index: number, clickable: boolean) => {
    const style: React.CSSProperties = {
      position: 'absolute',
      left: `${shape.x}%`,
      top: `${shape.y}%`,
      width: shape.size,
      height: shape.size,
      cursor: clickable ? 'pointer' : 'default',
    }

    if (shape.shape === 'circle') {
      return (
        <div
          key={index}
          style={{ ...style, borderRadius: '50%', backgroundColor: shape.color }}
          onClick={() => clickable && handleShapeClick(index)}
        />
      )
    } else if (shape.shape === 'square') {
      return (
        <div
          key={index}
          style={{ ...style, backgroundColor: shape.color }}
          onClick={() => clickable && handleShapeClick(index)}
        />
      )
    } else {
      return (
        <div
          key={index}
          style={{
            ...style,
            width: 0,
            height: 0,
            borderLeft: `${shape.size / 2}px solid transparent`,
            borderRight: `${shape.size / 2}px solid transparent`,
            borderBottom: `${shape.size}px solid ${shape.color}`,
            backgroundColor: 'transparent',
          }}
          onClick={() => clickable && handleShapeClick(index)}
        />
      )
    }
  }

  if (!gameStarted) {
    return (
      <div className="game-container">
        <div className="game-header">
          <button onClick={onBack} className="back-btn">← 戻る</button>
          <h2>🔍 変化検出</h2>
        </div>

        <div className="game-setup">
          <p className="game-instruction">
            最初に表示される図形を覚えてください。<br />
            次に表示される図形で<strong>変化した部分</strong>をクリックしましょう。
          </p>
          <h3>難易度を選択</h3>
          <div className="difficulty-btns">
            <button
              className={difficulty === 1 ? 'active' : ''}
              onClick={() => setDifficulty(1)}
            >
              初級（4個/3秒）
            </button>
            <button
              className={difficulty === 2 ? 'active' : ''}
              onClick={() => setDifficulty(2)}
            >
              中級（6個/2秒）
            </button>
            <button
              className={difficulty === 3 ? 'active' : ''}
              onClick={() => setDifficulty(3)}
            >
              上級（8個/1.5秒）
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
        <h2>🔍 変化検出</h2>
      </div>

      <div className="game-info">
        <div>ラウンド: {round}/{maxRounds}</div>
        <div>スコア: {score}</div>
      </div>

      <div className="change-detection-area">
        {phase === 'first' && (
          <div className="phase-label">図形を覚えてください</div>
        )}
        {phase === 'blank' && (
          <div className="phase-label">...</div>
        )}
        {phase === 'second' && (
          <div className="phase-label">変化した図形をクリック！</div>
        )}

        <div className="shapes-canvas">
          {phase === 'first' && firstShapes.map((shape, idx) => renderShape(shape, idx, false))}
          {phase === 'second' && secondShapes.map((shape, idx) => renderShape(shape, idx, true))}
        </div>
      </div>
    </div>
  )
}
