import { useState, useEffect } from 'react'
import './GameCommon.css'

interface Props {
  onComplete: (score: number, difficulty: number) => void
  onBack: () => void
}

export default function PathMemory({ onComplete, onBack }: Props) {
  const [difficulty, setDifficulty] = useState<number>(1)
  const [gameStarted, setGameStarted] = useState(false)
  const [phase, setPhase] = useState<'show' | 'input'>('show')
  const [path, setPath] = useState<number[]>([])
  const [userPath, setUserPath] = useState<number[]>([])
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(3)
  const [round, setRound] = useState(1)
  const [highlightedCell, setHighlightedCell] = useState<number | null>(null)
  const [showAnimation, setShowAnimation] = useState(false)
  const maxRounds = 8

  const gridSize = difficulty === 1 ? 4 : difficulty === 2 ? 5 : 6
  const totalCells = gridSize * gridSize

  const generatePath = (length: number) => {
    const newPath: number[] = []
    let current = Math.floor(Math.random() * totalCells)
    newPath.push(current)

    for (let i = 1; i < length; i++) {
      const neighbors = getNeighbors(current)
      current = neighbors[Math.floor(Math.random() * neighbors.length)]
      newPath.push(current)
    }

    return newPath
  }

  const getNeighbors = (index: number): number[] => {
    const row = Math.floor(index / gridSize)
    const col = index % gridSize
    const neighbors: number[] = []

    if (row > 0) neighbors.push((row - 1) * gridSize + col) // 上
    if (row < gridSize - 1) neighbors.push((row + 1) * gridSize + col) // 下
    if (col > 0) neighbors.push(row * gridSize + (col - 1)) // 左
    if (col < gridSize - 1) neighbors.push(row * gridSize + (col + 1)) // 右

    return neighbors
  }

  const startGame = () => {
    setGameStarted(true)
    setLevel(3)
    setScore(0)
    setRound(1)
    startRound()
  }

  const startRound = () => {
    const newPath = generatePath(level)
    setPath(newPath)
    setUserPath([])
    setPhase('show')
    setShowAnimation(true)
  }

  useEffect(() => {
    if (phase === 'show' && showAnimation) {
      let index = 0
      const interval = setInterval(() => {
        if (index < path.length) {
          setHighlightedCell(path[index])
          setTimeout(() => setHighlightedCell(null), 400)
          index++
        } else {
          clearInterval(interval)
          setTimeout(() => {
            setPhase('input')
            setShowAnimation(false)
          }, 500)
        }
      }, 600)

      return () => clearInterval(interval)
    }
  }, [phase, showAnimation, path])

  const handleCellClick = (index: number) => {
    if (phase !== 'input') return

    const newUserPath = [...userPath, index]
    setUserPath(newUserPath)

    setHighlightedCell(index)
    setTimeout(() => setHighlightedCell(null), 200)

    // 間違ったパスをクリックした場合
    if (path[newUserPath.length - 1] !== index) {
      setTimeout(() => {
        if (round >= maxRounds) {
          onComplete(score, difficulty)
        } else {
          setRound(prev => prev + 1)
          startRound()
        }
      }, 800)
      return
    }

    // 正解のパスを完了した場合
    if (newUserPath.length === path.length) {
      const points = level * 15
      setScore(prev => prev + points)

      setTimeout(() => {
        if (round >= maxRounds) {
          onComplete(score + points, difficulty)
        } else {
          setRound(prev => prev + 1)
          setLevel(prev => prev + 1)
          startRound()
        }
      }, 800)
    }
  }

  if (!gameStarted) {
    return (
      <div className="game-container">
        <div className="game-header">
          <button onClick={onBack} className="back-btn">← 戻る</button>
          <h2>🗺️ 経路記憶</h2>
        </div>

        <div className="game-setup">
          <p className="game-instruction">
            光るマスの経路を記憶して、同じ順番でタップしてください。<br />
            正解すると経路が長くなります。
          </p>
          <h3>難易度を選択</h3>
          <div className="difficulty-btns">
            <button
              className={difficulty === 1 ? 'active' : ''}
              onClick={() => setDifficulty(1)}
            >
              初級（4×4）
            </button>
            <button
              className={difficulty === 2 ? 'active' : ''}
              onClick={() => setDifficulty(2)}
            >
              中級（5×5）
            </button>
            <button
              className={difficulty === 3 ? 'active' : ''}
              onClick={() => setDifficulty(3)}
            >
              上級（6×6）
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
        <h2>🗺️ 経路記憶</h2>
      </div>

      <div className="game-info">
        <div>ラウンド: {round}/{maxRounds}</div>
        <div>スコア: {score}</div>
        <div>長さ: {level}</div>
      </div>

      <div className="path-memory-area">
        {phase === 'show' && (
          <div className="phase-label">経路を見てください</div>
        )}
        {phase === 'input' && (
          <div className="phase-label">
            同じ順番でタップ ({userPath.length}/{path.length})
          </div>
        )}

        <div className={`path-grid grid-${gridSize}`}>
          {Array.from({ length: totalCells }).map((_, index) => (
            <div
              key={index}
              className={`path-cell ${highlightedCell === index ? 'highlighted' : ''} ${userPath.includes(index) ? 'visited' : ''}`}
              onClick={() => handleCellClick(index)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
