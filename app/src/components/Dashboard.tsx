import { useMemo } from 'react'
import type { GameType, GameScore, GameInfo, GameCategory } from '../types'
import './Dashboard.css'

interface Props {
  scores: GameScore[]
  onSelectGame: (game: GameType) => void
}

const GAMES: GameInfo[] = [
  { id: 'memory-card', name: 'カード記憶', category: 'memory', description: 'カードをめくって同じ絵柄を見つけよう', icon: '🎴' },
  { id: 'number-memory', name: '数字記憶', category: 'memory', description: '表示された数字を覚えて入力', icon: '🔢' },
  { id: 'pattern-memory', name: 'パターン記憶', category: 'memory', description: '光った順番を記憶して再現', icon: '✨' },
  { id: 'stroop-test', name: 'ストループテスト', category: 'attention', description: '文字の色を素早く答えよう', icon: '🎨' },
  { id: 'change-detection', name: '変化検出', category: 'attention', description: '2つの画像から違いを見つけよう', icon: '🔍' },
  { id: 'multi-task', name: 'マルチタスク', category: 'attention', description: '2つのタスクを同時にこなそう', icon: '⚡' },
  { id: 'flash-calculation', name: 'フラッシュ計算', category: 'speed', description: '瞬間的に表示される計算問題を解く', icon: '➕' },
  { id: 'color-sort', name: '色分類', category: 'speed', description: '色を素早く分類しよう', icon: '🌈' },
  { id: 'mental-rotation', name: 'メンタルローテーション', category: 'spatial', description: '図形を回転させて一致を判定', icon: '🔄' },
  { id: 'path-memory', name: '経路記憶', category: 'spatial', description: '通った道を記憶しよう', icon: '🗺️' },
]

const CATEGORY_INFO: Record<GameCategory, { name: string; color: string }> = {
  memory: { name: '記憶力', color: '#FF6B6B' },
  attention: { name: '注意力', color: '#4ECDC4' },
  speed: { name: '処理速度', color: '#FFE66D' },
  spatial: { name: '空間認識', color: '#95E1D3' },
}

export default function Dashboard({ scores, onSelectGame }: Props) {
  const stats = useMemo(() => {
    const today = new Date().toDateString()
    const todayScores = scores.filter(s => new Date(s.date).toDateString() === today)

    const categoryScores: Record<GameCategory, number[]> = {
      memory: [],
      attention: [],
      speed: [],
      spatial: [],
    }

    scores.forEach(score => {
      const game = GAMES.find(g => g.id === score.gameType)
      if (game) {
        categoryScores[game.category].push(score.score)
      }
    })

    const categoryAverages: Record<GameCategory, number> = {
      memory: categoryScores.memory.length > 0 ? Math.round(categoryScores.memory.reduce((a, b) => a + b, 0) / categoryScores.memory.length) : 0,
      attention: categoryScores.attention.length > 0 ? Math.round(categoryScores.attention.reduce((a, b) => a + b, 0) / categoryScores.attention.length) : 0,
      speed: categoryScores.speed.length > 0 ? Math.round(categoryScores.speed.reduce((a, b) => a + b, 0) / categoryScores.speed.length) : 0,
      spatial: categoryScores.spatial.length > 0 ? Math.round(categoryScores.spatial.reduce((a, b) => a + b, 0) / categoryScores.spatial.length) : 0,
    }

    return {
      todayGames: todayScores.length,
      totalGames: scores.length,
      categoryAverages,
    }
  }, [scores])

  const getDailyRecommendation = (): GameType => {
    const { categoryAverages } = stats
    const lowestCategory = (Object.entries(categoryAverages) as [GameCategory, number][])
      .sort((a, b) => a[1] - b[1])[0][0]

    const gamesInCategory = GAMES.filter(g => g.category === lowestCategory)
    return gamesInCategory[Math.floor(Math.random() * gamesInCategory.length)].id
  }

  const recommendedGame = scores.length > 0 ? getDailyRecommendation() : 'memory-card'

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🧠 Brain Gym Suite</h1>
        <p>認知能力を総合的に鍛えるトレーニング</p>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.todayGames}</div>
          <div className="stat-label">今日のゲーム</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalGames}</div>
          <div className="stat-label">累計プレイ数</div>
        </div>
      </div>

      {scores.length > 0 && (
        <div className="category-stats">
          <h2>カテゴリ別平均スコア</h2>
          <div className="category-bars">
            {(Object.entries(CATEGORY_INFO) as [GameCategory, typeof CATEGORY_INFO[GameCategory]][]).map(([category, info]) => (
              <div key={category} className="category-bar">
                <div className="category-bar-label">
                  <span>{info.name}</span>
                  <span className="category-bar-value">{stats.categoryAverages[category]}</span>
                </div>
                <div className="category-bar-track">
                  <div
                    className="category-bar-fill"
                    style={{
                      width: `${Math.min(stats.categoryAverages[category], 100)}%`,
                      backgroundColor: info.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {scores.length > 0 && (
        <div className="recommendation">
          <h3>🎯 今日のおすすめ</h3>
          <p>スコアが低めの分野を重点的にトレーニングしましょう！</p>
          <button
            className="recommended-game-btn"
            onClick={() => onSelectGame(recommendedGame)}
          >
            {GAMES.find(g => g.id === recommendedGame)?.name} をプレイ
          </button>
        </div>
      )}

      <div className="games-section">
        <h2>ゲーム一覧</h2>
        {(Object.entries(CATEGORY_INFO) as [GameCategory, typeof CATEGORY_INFO[GameCategory]][]).map(([category, info]) => (
          <div key={category} className="category-section">
            <h3 style={{ color: info.color }}>{info.name}</h3>
            <div className="games-grid">
              {GAMES.filter(g => g.category === category).map(game => (
                <button
                  key={game.id}
                  className="game-card"
                  onClick={() => onSelectGame(game.id)}
                  style={{ borderColor: info.color }}
                >
                  <div className="game-icon">{game.icon}</div>
                  <div className="game-name">{game.name}</div>
                  <div className="game-description">{game.description}</div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
