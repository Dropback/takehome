"use server";

import { NextResponse } from "next/server";
import { createClient } from "../supabase";

const supabase = createClient();

/**
 * Fetches all players from the database
 */
export async function getPlayers() {
  try {
    const { data, error } = await supabase
      .from("players")
      .select("*")
      .order("name");

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error fetching players:", error);
    return NextResponse.json({ error }, { status: 500 });
  }
}

/**
 * Fetches player stats for specific players
 * @param playerIds - Array of player IDs to fetch stats for
 */
export async function getPlayerStats(playerIds: string[]) {
  try {
    const { data, error } = await supabase
      .from("player_stats")
      .select("*")
      .in("player_id", playerIds);

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error fetching player stats:", error);
    return [];
  }
}

/**
 * Fetches player data with stats combined
 * @param playerId - Player ID to fetch data for
 */
export async function getPlayerWithStats(playerId: string) {
  try {
    const { data: player, error: playerError } = await supabase
      .from("players")
      .select("*")
      .eq("espn_player_id", playerId)
      .single();
  
    if (playerError) {
      return NextResponse.json(
        { error: playerError.message },
        { status: 500 }
      );
    }
  
    const { data: stats, error: statsError } = await supabase
      .from("player_stats")
      .select("*")
      .eq("espn_player_id", playerId);
  
    if (statsError) {
      return NextResponse.json(
        { error: statsError.message },
        { status: 500 }
      );
    }

    return {
      ...player,
      statistics: stats ?? [],
    }
  } catch (error) {
    console.error(`Error fetching player data for ${playerId}:`, error);
    return null;
  }
}

/**
 * Compares two players
 * @param player1Id - First player ID
 * @param player2Id - Second player ID
 */
export async function comparePlayers(player1Id: string, player2Id: string) {
  try {
    const player1 = await getPlayerWithStats(player1Id);
    const player2 = await getPlayerWithStats(player2Id);

    return { player1, player2 };
  } catch (error) {
    console.error("Error comparing players:", error);
    return { player1: null, player2: null };
  }
}
