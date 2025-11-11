import { PlayerStatistics } from "./statistics";

export interface Player {
  id: number;
  espn_player_id: string;
  name: string;
  team?: string;
  position?: string;
  jersey_number?: string;
  height?: number;
  weight?: number;
  year?: string;
  image_url?: string;
  created_at?: string;
  updated_at?: string;
  player_stats?: PlayerStatistics[]
}
