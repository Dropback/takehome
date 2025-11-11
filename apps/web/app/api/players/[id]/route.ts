import { NextResponse } from "next/server";
import { getPlayerWithStats } from "../../actions";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  const data = await getPlayerWithStats(id)

  return NextResponse.json(data);
}