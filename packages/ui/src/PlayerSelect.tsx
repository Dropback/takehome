"use client";

import React from "react";
import { useState } from "react";
import useSWR from 'swr'
import { Player } from '../../types/player'

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface PlayerSelectProps {
  onSelect: (playerId: string) => void;
}

const PlayerSelect: React.FC<PlayerSelectProps> = ({ onSelect }) => {
  const { data: players, error } = useSWR<Player[]>("/api/players", fetcher);
  const [selectedPlayer, setSelectedPlayer] = useState("");

  if (error) return <div>Failed to load players</div>;
  if (!players) return <div>Loading players...</div>;

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedPlayer(e.target.value);
    onSelect(e.target.value);
  };

  return (
    <select value={selectedPlayer} onChange={handleChange}>
      <option value="">Select a player...</option>
      {players.map((player: Player) => (
        <option key={player.espn_player_id} value={player.espn_player_id}>
          {player.name}
        </option>
      ))}
    </select>
  );
}

export default PlayerSelect
