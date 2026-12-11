import { NextResponse } from "next/server";
import { DEFAULT_STATION_EDGES, DEFAULT_STATION_NODES, findShortestPath } from "@/server/lib/pathfinding";

export async function GET() {
  return NextResponse.json({
    nodes: DEFAULT_STATION_NODES,
    edges: DEFAULT_STATION_EDGES,
  });
}