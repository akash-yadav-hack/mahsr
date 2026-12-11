import "dotenv/config";
import { db, pool } from "./index";
import {
  stations,
  trains,
  schedules,
  coaches,
  seats,
  restaurants,
  menuItems,
} from "./schema";

async function seed() {
  console.log("Seeding MAHSR Connect database...");

  // 1. Stations along Mumbai - Ahmedabad High-Speed Rail Corridor
  const stationData = [
    { code: "BKC", name: "Mumbai BKC", city: "Mumbai", state: "Maharashtra", latitude: 19.0653, longitude: 72.8682, sequenceOrder: 1, platformsCount: 6 },
    { code: "THN", name: "Thane", city: "Thane", state: "Maharashtra", latitude: 19.186, longitude: 72.9759, sequenceOrder: 2, platformsCount: 4 },
    { code: "VPR", name: "Vapi", city: "Vapi", state: "Gujarat", latitude: 20.3718, longitude: 72.9052, sequenceOrder: 3, platformsCount: 4 },
    { code: "SUR", name: "Surat", city: "Surat", state: "Gujarat", latitude: 21.2049, longitude: 72.8411, sequenceOrder: 4, platformsCount: 6 },
    { code: "BRC", name: "Vadodara", city: "Vadodara", state: "Gujarat", latitude: 22.3106, longitude: 73.1812, sequenceOrder: 5, platformsCount: 4 },
    { code: "ADI", name: "Ahmedabad", city: "Ahmedabad", state: "Gujarat", latitude: 23.0268, longitude: 72.6004, sequenceOrder: 6, platformsCount: 6 },
    { code: "SBT", name: "Sabarmati", city: "Ahmedabad", state: "Gujarat", latitude: 23.0815, longitude: 72.5855, sequenceOrder: 7, platformsCount: 4 },
  ];

  const insertedStations = await db
    .insert(stations)
    .values(stationData)
    .onConflictDoNothing()
    .returning();

  const allStations = insertedStations.length > 0 ? insertedStations : await db.select().from(stations);
  const stationByCode = new Map(allStations.map((s) => [s.code, s.id]));

  // 2. Trains
  const trainData = [
    { trainNumber: "MAHSR-101", name: "Shinkansen Rapid", type: "Rapid", totalCoaches: 10, maxSpeedKmh: 320, status: "active" },
    { trainNumber: "MAHSR-102", name: "Sabarmati Express", type: "Express", totalCoaches: 10, maxSpeedKmh: 320, status: "active" },
    { trainNumber: "MAHSR-201", name: "Mumbai Bullet", type: "Rapid", totalCoaches: 10, maxSpeedKmh: 320, status: "active" },
  ];

  const insertedTrains = await db
    .insert(trains)
    .values(trainData)
    .onConflictDoNothing()
    .returning();

  const allTrains = insertedTrains.length > 0 ? insertedTrains : await db.select().from(trains);

  // 3. Coaches & Seats (for each train, create 3 sample coaches: E1 Executive, B1 Business, C1 Standard)
  for (const train of allTrains) {
    const existingCoaches = await db.query.coaches?.findMany?.() ?? [];
    if (existingCoaches.length === 0) {
      const coachDefs = [
        { trainId: train.id, coachNumber: "E1", coachClass: "executive", totalSeats: 20 },
        { trainId: train.id, coachNumber: "B1", coachClass: "business", totalSeats: 30 },
        { trainId: train.id, coachNumber: "C1", coachClass: "standard", totalSeats: 40 },
      ];
      const insertedCoaches = await db.insert(coaches).values(coachDefs).returning();

      for (const coach of insertedCoaches) {
        const seatDefs = [];
        for (let row = 1; row <= 5; row++) {
          for (const col of ["A", "B", "C", "D"]) {
            seatDefs.push({
              coachId: coach.id,
              seatNumber: `${row}${col}`,
              seatType: col === "A" || col === "D" ? "window" : "aisle",
              isAccessible: row === 1 && col === "A",
            });
          }
        }
        await db.insert(seats).values(seatDefs);
      }
    }
  }

  // 4. Schedules
  const bkcId = stationByCode.get("BKC");
  const adiId = stationByCode.get("ADI");
  const surId = stationByCode.get("SUR");

  if (bkcId && adiId && surId && allTrains[0] && allTrains[1] && allTrains[2]) {
    await db
      .insert(schedules)
      .values([
        {
          trainId: allTrains[0].id,
          originStationId: bkcId,
          destinationStationId: adiId,
          departureTime: "06:30",
          arrivalTime: "08:37",
          baseFareInr: 3000,
          platformNumber: 1,
          status: "on_time",
          delayMinutes: 0,
        },
        {
          trainId: allTrains[1].id,
          originStationId: bkcId,
          destinationStationId: surId,
          departureTime: "09:15",
          arrivalTime: "10:25",
          baseFareInr: 1800,
          platformNumber: 2,
          status: "on_time",
          delayMinutes: 0,
        },
        {
          trainId: allTrains[2].id,
          originStationId: adiId,
          destinationStationId: bkcId,
          departureTime: "17:00",
          arrivalTime: "19:07",
          baseFareInr: 3000,
          platformNumber: 3,
          status: "on_time",
          delayMinutes: 0,
        },
      ])
      .onConflictDoNothing();
  }

  // 5. Restaurants & Menu Items
  const insertedRestaurants = await db
    .insert(restaurants)
    .values([
      { name: "RailBite Express", stationId: bkcId ?? null, cuisine: "Indian & Continental", isOnboard: true, rating: 4.6 },
      { name: "Gujarat Thali House", stationId: surId ?? null, cuisine: "Gujarati", isOnboard: false, rating: 4.7 },
    ])
    .returning();

  if (insertedRestaurants[0] && insertedRestaurants[1]) {
    await db.insert(menuItems).values([
      { restaurantId: insertedRestaurants[0].id, name: "Executive Veg Meal Box", description: "Paneer curry, dal, jeera rice, 2 rotis, gulab jamun", priceInr: 280, isVeg: true },
      { restaurantId: insertedRestaurants[0].id, name: "Masala Chai & Samosa", description: "2 crispy samosas with hot masala chai", priceInr: 110, isVeg: true },
      { restaurantId: insertedRestaurants[1].id, name: "Mini Gujarati Thali", description: "Dhokla, undhiyu,rotli, dal, rice, chaas", priceInr: 240, isVeg: true },
    ]);
  }

  console.log("Database seed completed!");
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
