
import { createClient } from "../supabase";
import { formatStatistics } from "./helper";
import { BasketballStatistics, SplitTypeEnum } from "./interfaces";

// Base URLs for ESPN API
const baseESPNAPIUrl = process.env.NEXT_PUBLIC_ESPN_CORE_API_URL!
const espnPlayerStatsUrl = process.env.NEXT_PUBLIC_ESPN_PLAYER_STATISTICS_API_URL!;

// Initiate Supabase
const supabase = createClient()

// Configuration for the sport we want to fetch
// Assignees will modify this to their chosen sport
const SPORT_CONFIG = {
  sport: "basketball",
  league: "mens-college-basketball",
  season: "2025",
};

/**
 * Fetches player data from ESPN API
 * NOTE: I removed the team id filter because the basketball api didn't have this
 */
async function fetchPlayersFromESPN() {
  try {
    const endpoint = `${baseESPNAPIUrl}/${SPORT_CONFIG.sport}/${SPORT_CONFIG.league}/seasons/${SPORT_CONFIG.season}/athletes?limit=1000`;

    console.log(`Fetching players from: ${endpoint}`);

    const response = await fetch(endpoint);

    if (!response.ok) {
      throw new Error(
        `ESPN API returned ${response.status}: ${response.statusText}`
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching players:", error);
    throw error;
  }
}

/**
 * Fetches player stats for a specific player
 * @param playerId - ESPN player ID
 */
async function fetchPlayerStats(playerId: string) {
  try {
    const endpoint = `${espnPlayerStatsUrl}/${SPORT_CONFIG.sport}/${SPORT_CONFIG.league}/athletes/${playerId}/splits?season=${SPORT_CONFIG.season}`;

    console.log(`Fetching stats for player ${playerId}`);

    const response = await fetch(endpoint);

    if (!response.ok) {
      throw new Error(
        `ESPN API returned ${response.status}: ${response.statusText}`
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching stats for player ${playerId}:`, error);
    throw error;
  }
}

/**
 * Stores player data in Supabase
 * @param players - Array of player data
 */
async function storePlayersInSupabase(players: any[]) {
  try {
    const formattedPlayers = players.map((player) => ({
      espn_player_id: player.id,
      name: player.fullName || `${player.firstName} ${player.lastName}`,
      team: player.team?.displayName || "Unknown",
      position: player.position?.abbreviation || "N/A",
      jersey_number: player.jersey || "N/A",
      height: player.height || null,
      weight: player.weight || null,
      year: player.experience?.displayValue || null,
      image_url: player.headshot?.href || null,
    }));

    // Insert or update players in the database
    const { data, error } = await supabase
      .from("players")
      .upsert(formattedPlayers, { onConflict: "espn_player_id" });

    if (error) {
      throw error;
    }

    console.log(`Successfully stored ${formattedPlayers.length} players`);
    return data;
  } catch (error) {
    console.error("Error storing players in Supabase:", error);
    throw error;
  }
}

/**
 * Stores player stats in Supabase
 * @param playerId - ESPN player ID
 * @param stats - Player stats data
 * @param splitType - Either Home or Away
 */
async function storePlayerStatsInSupabase({
  playerId,
  stats,
  splitType
}: {
  playerId: string, 
  stats: BasketballStatistics, 
  splitType: SplitTypeEnum
}) {
  try {
    const formattedStats = {
      espn_player_id: playerId,
      split_type: splitType,
      season: SPORT_CONFIG.season,
      games_played: Number(stats.gamesPlayed) || 0,
      average_minutes: Number(stats.avgMinutes) || 0,
      average_field_goals_made_to_attempted: stats.avgThreePointFieldGoalsMadeToAvgThreePointFieldGoalsAttempted || '',
      field_goal_percentage: Number(stats.fieldGoalPct) || 0,
      average_three_point_field_goals_made_to_attempted: stats.avgThreePointFieldGoalsMadeToAvgThreePointFieldGoalsAttempted || '',
      three_point_field_goal_percentage: Number(stats.threePointFieldGoalPct) || 0,
      free_throws_made_to_attempted_per_game: Number(stats.freeThrowsMadeToAttemptedPerGame) || 0,
      free_throw_percentage: Number(stats.freeThrowPercentage) || 0,
      average_offensive_rebounds: Number(stats.avgOffensiveRebounds) || 0,
      average_defensive_rebounds: Number(stats.avgDefensiveRebounds) || 0,
      average_rebounds: Number(stats.avgRebounds) || 0,
      average_assists: Number(stats.avgAssists) || 0,
      average_steals: Number(stats.avgSteals) || 0,
      average_fouls: Number(stats.avgFouls) || 0,
      average_turnovers: Number(stats.avgTurnovers) || 0,
      average_points: Number(stats.avgPoints) || 0,
    };

    // Insert or update stats in the database
    const { data, error } = await supabase
      .from("player_stats")
      .upsert(formattedStats, { onConflict: "espn_player_id,split_type,season" });

    if (error) {
      throw error;
    }

    console.log(`Successfully stored stats for player ${playerId}, split_type ${splitType}`);
    return data;
  } catch (error) {
    console.error(`Error storing stats for player ${playerId}, split_type ${splitType}:`, error);
    throw error;
  }
}

// Route handler for GET requests
export async function GET() {
  try {
      // Fetch players from ESPN
      const playersData = await fetchPlayersFromESPN();
      const players = playersData.items || [];
  
      if (players.length === 0) {
        console.warn("No players found");
        return { message: "No players found" };
      }
  
      // Store players in Supabase
      await storePlayersInSupabase(players);
  
      /**
       * For each player, fetch their stats and store them
       * NOTE: for basketball the player has "splits" for Home and Away aka their statistics are typically
       * differentiated by how the players statistics are at home vs away
       */
      const batchLimit = 10
      for (let i = 0; i < players.length; i += batchLimit) {
        const batch = players.slice(i, i + batchLimit);

        await Promise.all(batch.map(async (player: any) => {
          try {
            const statsData = await fetchPlayerStats(player.id);
            if (statsData?.splitCategories[0]?.splits?.length > 0) {
              for (const split of statsData.splitCategories[0].splits) {
                const statistics = formatStatistics({ stats: split.stats });

                await storePlayerStatsInSupabase({
                  playerId: player.id,
                  stats: statistics,
                  splitType: split.displayName?.toUpperCase() == SplitTypeEnum.AWAY ? SplitTypeEnum.AWAY : SplitTypeEnum.HOME,
                });
              }
            }
          } catch (err) {
            console.error(`Error processing player ${player.id}:`, err);
          }
        }));
      }
  
    return new Response(JSON.stringify({
      message: "Players fetched and stored successfully"
    }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
