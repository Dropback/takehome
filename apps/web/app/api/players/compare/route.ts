import { NextResponse } from "next/server";
import { createClient } from "../../supabase"; // adjust the path if needed

const supabase = createClient();

/**
 * GET /api/players/compare?ids=123,456,789
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const idsParam = searchParams.get("ids");

  if (!idsParam) {
    return NextResponse.json(
      { error: "Missing 'ids' query parameter" },
      { status: 400 }
    );
  }

  const ids = idsParam.split(",").map((id) => id.trim()).filter(Boolean);

  if (ids.length === 0) {
    return NextResponse.json(
      { error: "No valid player IDs provided" },
      { status: 400 }
    );
  }

  try {
    // Fetch all player stats for the provided IDs
    const { data, error } = await supabase
      .from("players")
      .select(`
        id,
        espn_player_id,
        name,
        player_stats (*)
      `)
      .in("espn_player_id", ids);

    if (error) throw error;
    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: "No statistics found for given players" },
        { status: 404 }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error comparing player stats:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}