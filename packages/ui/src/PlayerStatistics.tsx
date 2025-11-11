"use client"

import React from "react";
import useSWR from "swr";
import { Player } from "../../types/player";
import { PlayerStatistics, SplitTypeEnum } from "../../types/statistics";

interface PlayerStatsComparisonProps {
  playerIds: string[];
}

const fetcher = (url: string) => fetch(url).then(res => res.json());

export const PlayerStatsComparison: React.FC<PlayerStatsComparisonProps> = ({ playerIds }) => {
  const { data, error, isLoading } = useSWR<Player[]>(
    playerIds.length ? `/api/players/compare?ids=${playerIds.join(",")}` : null,
    fetcher
  );

  if (isLoading) return <p>Loading player statistics...</p>;
  if (error) return <p>Error loading data: {error.message}</p>;
  if (!data || data.length === 0) return <p>No data available</p>;

  const statKeys: (keyof PlayerStatistics)[] = [
    "games_played",
    "average_minutes",
    "average_field_goals_made_to_attempted",
    "field_goal_percentage",
    "average_three_point_field_goals_made_to_attempted",
    "three_point_field_goal_percentage",
    "free_throws_made_to_attempted_per_game",
    "free_throw_percentage",
    "average_offensive_rebounds",
    "average_defensive_rebounds",
    "average_rebounds",
    "average_assists",
    "average_steals",
    "average_fouls",
    "average_turnovers",
    "average_points",
  ];

  const displayNames = [
    "Games Played",
    "Minutes Per Game",
    "Field Goals Made-Attempted Per Game",
    "Field Goal Percentage",
    "3-Point Field Goals Made-Attempted Per Game",
    "3-Point Field Goal Percentage",
    "Free Throws Made-Attempted Per Game",
    "Free Throw Percentage",
    "Offensive Rebounds Per Game",
    "Defensive Rebounds Per Game",
    "Rebounds Per Game",
    "Assists Per Game",
    "Steals Per Game",
    "Fouls Per Game",
    "Turnovers Per Game",
    "Points Per Game",
  ];

  const renderTable = (splitType: SplitTypeEnum) => (
    <table className="table-auto border-collapse border border-gray-300 w-full mb-8 mt-8">
      <thead>
        <tr>
          <th className="border px-2 py-1">Player Name</th>
          <th className="border px-2 py-1">ESPN Player ID</th>
          {displayNames.map(name => (
            <th key={`${splitType}-${name}`} className="border px-2 py-1">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map(player => {
          const stats = player.player_stats?.find(s => s.split_type === splitType);
          return (
            <tr key={`${splitType}-${player.espn_player_id}`}>
              <td className="border px-2 py-1">{player.name}</td>
              <td className="border px-2 py-1">{player.espn_player_id}</td>
              {statKeys.map(stat => (
                <td key={`${splitType}-${player.espn_player_id}-${stat}`} className="border px-2 py-1">
                  {stats?.[stat] ?? "-"}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );

  return (
    <div>
      <h2 style={{ marginTop: '1rem' }}>Home Statistics</h2>
      {renderTable(SplitTypeEnum.HOME)}

      <h2 style={{ marginTop: '1rem' }}>Away Statistics</h2>
      {renderTable(SplitTypeEnum.AWAY)}
    </div>
  );
};

export default PlayerStatsComparison;