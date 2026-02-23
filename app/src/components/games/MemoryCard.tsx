import { useState, useEffect } from 'react'
import './GameCommon.css'

interface Props {
  onComplete: (score: number, difficulty: number) => void
  onBack: () => void
}

const EMOJIS = ['🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍒', '🍑', '🥝', '🥑', '🍍']

interface Card {
  id: number
  emoji: string
  flipped: boolean
  matched: boolean
}

export default function MemoryCard({ onComplete, onBack }: Props) {
  const [difficulty, setDifficulty] = useState<number>(1)
  const [cards, setCards] = useState<Card[]>([])
  const [flippedIndices, setFlippedIndices] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [matches, setMatches] = useState(0)
  const [gameStarted, setGameStarted] = useState(false)
  const [startTime, setStartTime] = useState<number>(0)
  const [isChecking, setIsChecking] = useState(false)

  const pairCount = difficulty === 1 ? 6 : difficulty === 2 ? 8 : 10

  const initGame = () => {
    const selectedEmojis = EMOJIS.slice(0, pairCount)
    const cardPairs = [...selectedEmojis, ...selectedEmojis]
    const shuffled = cardPairs
      .map((emoji, index) => ({ id: index, emoji, flipped: false, matched: false }))
      .sort(() => Math.random() - 0.5)

    setCards(shuffled)
    setFlippedIndices([])
    setMoves(0)
    setMatches(0)
    setGameStarted(true)
    setStartTime(Date.now())
  }

  useEffect(() => {
    if (flippedIndices.length === 2) {
      setIsChecking(true)
      const [first, second] = flippedIndices
      const firstCard = cards[first]
      const secondCard = cards[second]

      if (firstCard.emoji === secondCard.emoji) {
        setTimeout(() => {
          setCards(prev =>
            prev.map((card, idx) =>
              idx === first || idx === second ? { ...card, matched: true } : card
            )
          )
          setMatches(prev => prev + 1)
          setFlippedIndices([])
          setIsChecking(false)
        }, 500)
      } else {
        setTimeout(() => {
          setCards(prev =>
            prev.map((card, idx) =>
              idx === first || idx === second ? { ...card, flipped: false } : card
            )
          )
          setFlippedIndices([])
          setIsChecking(false)
        }, 1000)
      }
    }
  }, [flippedIndices])

  useEffect(() => {
    if (matches === pairCount && gameStarted) {
      const timeSeconds = Math.floor((Date.now() - startTime) / 1000)
      const score = Math.max(0, 100 - moves * 2 - timeSeconds)
      setTimeout(() => onComplete(score, difficulty), 500)
    }
  }, [matches, pairCount, gameStarted])

  const handleCardClick = (index: number) => {
    if (isChecking || flippedIndices.length >= 2 || cards[index].flipped || cards[index].matched) {
      return
    }

    setCards(prev =>
      prev.map((card, idx) => (idx === index ? { ...card, flipped: true } : card))
    )
    setFlippedIndices(prev => [...prev, index])

    if (flippedIndices.length === 1) {
      setMoves(prev => prev + 1)
    }
  }

  if (!gameStarted) {
    return (
      <div className="game-container">
        <div className="game-header">
          <button onClick={onBack} className="back-btn">← 戻る</button>
          <h2>🎴 カード記憶</h2>
        </div>

        <div className="game-setup">
          <h3>難易度を選択</h3>
          <div className="difficulty-btns">
            <button
              className={difficulty === 1 ? 'active' : ''}
              onClick={() => setDifficulty(1)}
            >
              初級（6ペア）
            </button>
            <button
              className={difficulty === 2 ? 'active' : ''}
              onClick={() => setDifficulty(2)}
            >
              中級（8ペア）
            </button>
            <button
              className={difficulty === 3 ? 'active' : ''}
              onClick={() => setDifficulty(3)}
            >
              上級（10ペア）
            </button>
          </div>
          <button onClick={initGame} className="start-btn">ゲーム開始</button>
        </div>
      </div>
    )
  }

  return (
    <div className="game-container">
      <div className="game-header">
        <button onClick={onBack} className="back-btn">← 戻る</button>
        <h2>🎴 カード記憶</h2>
      </div>

      <div className="game-info">
        <div>手数: {moves}</div>
        <div>マッチ: {matches}/{pairCount}</div>
      </div>

      <div className={`memory-grid grid-${pairCount}`}>
        {cards.map((card, index) => (
          <div
            key={card.id}
            className={`memory-card ${card.flipped || card.matched ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
            onClick={() => handleCardClick(index)}
          >
            <div className="card-front">?</div>
            <div className="card-back">{card.emoji}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
