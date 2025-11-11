import { NextResponse } from "next/server";
import { getPlayers } from "../actions";

export async function GET() {
  const data = await getPlayers()
  return NextResponse.json(data);
}