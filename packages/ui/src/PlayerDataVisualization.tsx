import React, { useState } from "react";
import useSWR from "swr";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { Player } from "../../types/player"
import { PlayerStatistics, SplitTypeEnum } from "../../types/statistics";

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface Props {
  playerIds: string[];
}

// Stats to display
const statKeys: (keyof PlayerStatistics)[] = [
  "games_played",
  "average_minutes",
  "field_goal_percentage",
  "three_point_field_goal_percentage",
  "free_throw_percentage",
  "average_rebounds",
  "average_assists",
  "average_steals",
  "average_fouls",
  "average_turnovers",
  "average_points",
];

// Friendly labels
const displayNames = [
  "Games Played",
  "Minutes",
  "FG %",
  "3P %",
  "FT %",
  "Rebounds",
  "Assists",
  "Steals",
  "Fouls",
  "Turnovers",
  "Points",
];

const PlayerDataVisualization: React.FC<Props> = ({ playerIds }) => {
  const [splitType, setSplitType] = useState<SplitTypeEnum>(SplitTypeEnum.HOME);

  const { data: players, error, isLoading } = useSWR<Player[]>(
    playerIds.length === 2 ? `/api/players/compare?ids=${playerIds.join(",")}` : null,
    fetcher
  );

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error loading player data</p>;
  if (!players || players.length < 2) return <p>Not enough data to compare</p>;

  const [player1, player2] = players;

  if (!player1 || !player2) return <p>No statistics available for this just yet.</p>;

  const stats1 = player1.player_stats?.find(s => s.split_type === splitType);
  const stats2 = player2.player_stats?.find(s => s.split_type === splitType);

  if (!stats1 || !stats2) return <p>No statistics available for this split type.</p>;

  // Prepare chart data
  const chartData = statKeys.map((key, idx) => ({
    stat: displayNames[idx],
    [player1.name]: stats1[key] as number,
    [player2.name]: stats2[key] as number,
  }));

  return (
    <div>
      <label htmlFor="splitTypeSelect" style={{ display: "block", marginBottom: "8px" }}>
        Select Split Type:
      </label>
      <select
        id="splitTypeSelect"
        value={splitType}
        onChange={(e) => setSplitType(e.target.value as SplitTypeEnum)}
        style={{ marginBottom: "16px", padding: "4px 8px" }}
      >
        <option value={SplitTypeEnum.HOME}>Home</option>
        <option value={SplitTypeEnum.AWAY}>Away</option>
      </select>

      <ResponsiveContainer width="100%" height={500}>
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="stat" angle={-30} textAnchor="end" height={100} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey={player1.name} fill="#8884d8" />
          <Bar dataKey={player2.name} fill="#82ca9d" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PlayerDataVisualization;
