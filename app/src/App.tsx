import { useState, useEffect } from 'react'
import type { GameType, GameScore } from './types'
import Dashboard from './components/Dashboard'
import MemoryCard from './components/games/MemoryCard'
import NumberMemory from './components/games/NumberMemory'
import PatternMemory from './components/games/PatternMemory'
import StroopTest from './components/games/StroopTest'
import ChangeDetection from './components/games/ChangeDetection'
import MultiTask from './components/games/MultiTask'
import FlashCalculation from './components/games/FlashCalculation'
import ColorSort from './components/games/ColorSort'
import MentalRotation from './components/games/MentalRotation'
import PathMemory from './components/games/PathMemory'
import './App.css'

function App() {
  const [currentGame, setCurrentGame] = useState<GameType | null>(null)
  const [scores, setScores] = useState<GameScore[]>([])

  useEffect(() => {
    const savedScores = localStorage.getItem('brain-gym-scores')
    if (savedScores) {
      setScores(JSON.parse(savedScores))
    }
  }, [])

  const saveScore = (gameType: GameType, score: number, difficulty: number) => {
    const newScore: GameScore = {
      gameType,
      score,
      difficulty,
      date: new Date().toISOString(),
    }
    const updatedScores = [...scores, newScore]
    setScores(updatedScores)
    localStorage.setItem('brain-gym-scores', JSON.stringify(updatedScores))
  }

  const handleGameComplete = (score: number, difficulty: number) => {
    if (currentGame) {
      saveScore(currentGame, score, difficulty)
      setCurrentGame(null)
    }
  }

  const renderGame = () => {
    switch (currentGame) {
      case 'memory-card':
        return <MemoryCard onComplete={handleGameComplete} onBack={() => setCurrentGame(null)} />
      case 'number-memory':
        return <NumberMemory onComplete={handleGameComplete} onBack={() => setCurrentGame(null)} />
      case 'pattern-memory':
        return <PatternMemory onComplete={handleGameComplete} onBack={() => setCurrentGame(null)} />
      case 'stroop-test':
        return <StroopTest onComplete={handleGameComplete} onBack={() => setCurrentGame(null)} />
      case 'change-detection':
        return <ChangeDetection onComplete={handleGameComplete} onBack={() => setCurrentGame(null)} />
      case 'multi-task':
        return <MultiTask onComplete={handleGameComplete} onBack={() => setCurrentGame(null)} />
      case 'flash-calculation':
        return <FlashCalculation onComplete={handleGameComplete} onBack={() => setCurrentGame(null)} />
      case 'color-sort':
        return <ColorSort onComplete={handleGameComplete} onBack={() => setCurrentGame(null)} />
      case 'mental-rotation':
        return <MentalRotation onComplete={handleGameComplete} onBack={() => setCurrentGame(null)} />
      case 'path-memory':
        return <PathMemory onComplete={handleGameComplete} onBack={() => setCurrentGame(null)} />
      default:
        return null
    }
  }

  return (
    <div className="app">
      {currentGame ? (
        renderGame()
      ) : (
        <Dashboard scores={scores} onSelectGame={setCurrentGame} />
      )}
    </div>
  )
}

export default App
