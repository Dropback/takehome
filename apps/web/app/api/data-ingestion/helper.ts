import { BasketballStatistics } from "./interfaces";

// Define the order of keys exactly as they appear in stats[]
const statKeys: (keyof BasketballStatistics)[] = [
  "gamesPlayed",
  "avgMinutes",
  "avgFieldGoalsMadeAvgFieldGoalsAttempted",
  "fieldGoalPct",
  "avgThreePointFieldGoalsMadeToAvgThreePointFieldGoalsAttempted",
  "threePointFieldGoalPct",
  "freeThrowsMadeToAttemptedPerGame",
  "freeThrowPercentage",
  "avgOffensiveRebounds",
  "avgDefensiveRebounds",
  "avgRebounds",
  "avgAssists",
  "avgBlocks",
  "avgSteals",
  "avgFouls",
  "avgTurnovers",
  "avgPoints",
];

export const formatStatistics = ({ stats }: { stats: string[] }): BasketballStatistics => {
  const result: Partial<BasketballStatistics> = {};

  statKeys.forEach((key, index) => {
    const value = stats[index];
    result[key] = value
  });

  return result as BasketballStatistics;
};