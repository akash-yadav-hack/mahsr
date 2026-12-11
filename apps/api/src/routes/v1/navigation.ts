import { Router } from "express";
import {
  DEFAULT_STATION_EDGES,
  DEFAULT_STATION_NODES,
  findShortestPath,
} from "../../lib/pathfinding";

const router = Router();

router.get("/map", (_req, res) => {
  res.json({
    nodes: DEFAULT_STATION_NODES,
    edges: DEFAULT_STATION_EDGES,
  });
});

router.get("/route", (req, res) => {
  const from = String(req.query.from ?? "entrance");
  const to = String(req.query.to ?? "coach_e1");
  const accessible = req.query.accessible === "true";

  const result = findShortestPath(from, to, accessible);
  res.json({
    from,
    to,
    accessible,
    ...result,
  });
});

export default router;
