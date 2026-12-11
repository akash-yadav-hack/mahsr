import { describe, expect, it } from "vitest";
import { findShortestPath } from "./pathfinding";

describe("Coach Compass Dijkstra pathfinding", () => {
  it("finds the shortest path from entrance to coach_e1", () => {
    const result = findShortestPath("entrance", "coach_e1", false);
    expect(result.path.map((n) => n.id)).toEqual([
      "entrance",
      "concourse",
      "stairs",
      "platform1",
      "coach_e1",
    ]);
    expect(result.totalDistanceMeters).toBe(160);
  });

  it("uses the accessible lift instead of stairs when accessibleOnly is true", () => {
    const result = findShortestPath("entrance", "coach_e1", true);
    expect(result.path.map((n) => n.id)).toEqual([
      "entrance",
      "concourse",
      "lift",
      "platform1",
      "coach_e1",
    ]);
    expect(result.totalDistanceMeters).toBe(175);
  });
});
