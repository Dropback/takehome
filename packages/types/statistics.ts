export enum SplitTypeEnum {
  HOME = 'HOME',
  AWAY = 'AWAY'
}

export interface PlayerStatistics {
  espn_player_id: string;
  split_type: SplitTypeEnum;
  season: string;
  games_played: number;
  average_minutes: number;
  average_field_goals_made_to_attempted: string;
  field_goal_percentage: number;
  average_three_point_field_goals_made_to_attempted: string;
  three_point_field_goal_percentage: number;
  free_throws_made_to_attempted_per_game: string;
  free_throw_percentage: number;
  average_offensive_rebounds: number;
  average_defensive_rebounds: number;
  average_rebounds: number;
  average_assists: number;
  average_steals: number;
  average_fouls: number;
  average_turnovers: number;
  average_points: number;
  created_at?: string; // ISO timestamp
  updated_at?: string; // ISO timestamp
}
