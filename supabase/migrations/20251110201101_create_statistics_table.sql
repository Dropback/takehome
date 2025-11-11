CREATE TYPE split_type_enum AS ENUM ('HOME', 'AWAY');

-- Create player_stats table
-- NOTE: if player is deleted, their statistics should also be deleted
CREATE TABLE IF NOT EXISTS player_stats (
  espn_player_id TEXT REFERENCES players (espn_player_id) ON DELETE CASCADE,
  split_type split_type_enum,
  season TEXT,
  games_played NUMERIC,
  average_minutes NUMERIC,
  average_field_goals_made_to_attempted TEXT,
  field_goal_percentage NUMERIC,
  average_three_point_field_goals_made_to_attempted TEXT,
  three_point_field_goal_percentage NUMERIC,
  free_throws_made_to_attempted_per_game TEXT,
  free_throw_percentage NUMERIC,
  average_offensive_rebounds NUMERIC,
  average_defensive_rebounds NUMERIC,
  average_rebounds NUMERIC,
  average_assists NUMERIC,
  average_steals NUMERIC,
  average_fouls NUMERIC,
  average_turnovers NUMERIC,
  average_points NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (espn_player_id, season, split_type)
);

-- Index for fast filtering by multiple players
CREATE INDEX idx_player_stats_comparison
ON player_stats (season, split_type);
