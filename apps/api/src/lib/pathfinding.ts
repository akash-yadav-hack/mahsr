export interface StationNode {
  id: string;
  label: string;
  type: "entrance" | "concourse" | "facility" | "platform" | "coach" | "exit";
  x: number;
  y: number;
}

export interface StationEdge {
  from: string;
  to: string;
  distanceMeters: number;
  accessible: boolean;
}

export const DEFAULT_STATION_NODES: StationNode[] = [
  { id: "entrance", label: "Main Entrance", type: "entrance", x: 60, y: 200 },
  { id: "concourse", label: "Security & Concourse", type: "concourse", x: 180, y: 200 },
  { id: "washroom", label: "Washrooms", type: "facility", x: 180, y: 90 },
  { id: "stairs", label: "Central Stairs", type: "facility", x: 310, y: 140 },
  { id: "lift", label: "Accessible Lift", type: "facility", x: 310, y: 260 },
  { id: "platform1", label: "Platform 1", type: "platform", x: 450, y: 200 },
  { id: "coach_e1", label: "Coach E1 (Executive)", type: "coach", x: 560, y: 120 },
  { id: "coach_c1", label: "Coach C1 (Standard)", type: "coach", x: 560, y: 260 },
  { id: "exit", label: "Station Exit", type: "exit", x: 450, y: 320 },
];

export const DEFAULT_STATION_EDGES: StationEdge[] = [
  { from: "entrance", to: "concourse", distanceMeters: 40, accessible: true },
  { from: "concourse", to: "washroom", distanceMeters: 30, accessible: true },
  { from: "concourse", to: "stairs", distanceMeters: 35, accessible: false },
  { from: "concourse", to: "lift", distanceMeters: 45, accessible: true },
  { from: "stairs", to: "platform1", distanceMeters: 35, accessible: false },
  { from: "lift", to: "platform1", distanceMeters: 40, accessible: true },
  { from: "platform1", to: "coach_e1", distanceMeters: 50, accessible: true },
  { from: "platform1", to: "coach_c1", distanceMeters: 50, accessible: true },
  { from: "platform1", to: "exit", distanceMeters: 60, accessible: true },
];

export function findShortestPath(
  fromId: string,
  toId: string,
  accessibleOnly: boolean
): { path: StationNode[]; totalDistanceMeters: number } {
  const adj = new Map<string, Array<{ node: string; weight: number }>>();
  for (const node of DEFAULT_STATION_NODES) {
    adj.set(node.id, []);
  }

  for (const edge of DEFAULT_STATION_EDGES) {
    if (accessibleOnly && !edge.accessible) continue;
    adj.get(edge.from)?.push({ node: edge.to, weight: edge.distanceMeters });
    adj.get(edge.to)?.push({ node: edge.from, weight: edge.distanceMeters });
  }

  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  const unvisited = new Set<string>(DEFAULT_STATION_NODES.map((n) => n.id));

  for (const id of unvisited) {
    dist.set(id, Infinity);
    prev.set(id, null);
  }
  dist.set(fromId, 0);

  while (unvisited.size > 0) {
    let current: string | null = null;
    let bestDist = Infinity;
    for (const id of unvisited) {
      const d = dist.get(id) ?? Infinity;
      if (d < bestDist) {
        bestDist = d;
        current = id;
      }
    }

    if (!current || bestDist === Infinity || current === toId) break;
    unvisited.delete(current);

    for (const neighbor of adj.get(current) ?? []) {
      if (!unvisited.has(neighbor.node)) continue;
      const alt = bestDist + neighbor.weight;
      if (alt < (dist.get(neighbor.node) ?? Infinity)) {
        dist.set(neighbor.node, alt);
        prev.set(neighbor.node, current);
      }
    }
  }

  const pathIds: string[] = [];
  let curr: string | null = toId;
  while (curr) {
    pathIds.unshift(curr);
    curr = prev.get(curr) ?? null;
  }

  const nodeMap = new Map(DEFAULT_STATION_NODES.map((n) => [n.id, n]));
  const path = pathIds.map((id) => nodeMap.get(id)!).filter(Boolean);

  return {
    path: path.length > 1 ? path : [],
    totalDistanceMeters: dist.get(toId) === Infinity ? 0 : (dist.get(toId) ?? 0),
  };
}
