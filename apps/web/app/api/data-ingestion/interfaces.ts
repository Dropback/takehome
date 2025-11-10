export interface BasketballStatistics {
  gamesPlayed: string
  avgMinutes: string
  avgFieldGoalsMadeAvgFieldGoalsAttempted: string
  fieldGoalPct: string
  avgThreePointFieldGoalsMadeToAvgThreePointFieldGoalsAttempted: string
  threePointFieldGoalPct: string
  freeThrowsMadeToAttemptedPerGame: string
  freeThrowPercentage: string
  avgOffensiveRebounds: string
  avgDefensiveRebounds: string
  avgRebounds: string
  avgAssists: string
  avgBlocks: string
  avgSteals: string
  avgFouls: string
  avgTurnovers: string
  avgPoints: string
}

export enum SplitTypeEnum {
  HOME = 'Home',
  AWAY = 'Away'
}
