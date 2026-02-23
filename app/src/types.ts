export type GameType =
  | 'memory-card'
  | 'number-memory'
  | 'pattern-memory'
  | 'stroop-test'
  | 'change-detection'
  | 'multi-task'
  | 'flash-calculation'
  | 'color-sort'
  | 'mental-rotation'
  | 'path-memory'

export type GameCategory = 'memory' | 'attention' | 'speed' | 'spatial'

export interface GameScore {
  gameType: GameType
  score: number
  difficulty: number
  date: string
}

export interface GameInfo {
  id: GameType
  name: string
  category: GameCategory
  description: string
  icon: string
}

export interface DailyStats {
  date: string
  gamesPlayed: number
  totalScore: number
  categories: Record<GameCategory, number>
}
