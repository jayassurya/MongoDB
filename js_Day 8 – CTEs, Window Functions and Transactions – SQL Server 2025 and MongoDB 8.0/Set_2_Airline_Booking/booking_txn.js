// DAY 8 - SET 2: MONGODB AIRLINE BOOKING TRANSACTION
// Requires a replica set. Run:
// mongosh "mongodb://localhost:27017/?replicaSet=rs0" --file booking_txn.js
// Recreates only the assignment collections in Hexaware_Day8_Airline.

const airline = db.getSiblingDB("Hexaware_Day8_Airline");
airline.seats.drop();
airline.bookings.drop();
airline.passengers.drop();
airline.seats.insertMany([
  { seatId: 101, flightId: 1, flightNumber: "HX101", seatNumber: "1A", status: "Available" },
  { seatId: 102, flightId: 1, flightNumber: "HX101", seatNumber: "1B", status: "Available" },
  { seatId: 201, flightId: 2, flightNumber: "HX202", seatNumber: "2A", status: "Available" }
]);
airline.passengers.insertMany([
  { passengerId: 1, name: "Arun Kumar" },
  { passengerId: 2, name: "Priya Sharma" }
]);
airline.seats.createIndex({ flightId: 1, seatNumber: 1 }, { unique: true });
airline.bookings.createIndex({ seatId: 1 }, { unique: true });

const session = db.getMongo().startSession();
const tx = session.getDatabase("Hexaware_Day8_Airline");
try {
  session.startTransaction();
  const seat = tx.seats.findOne({ seatId: 101, flightId: 1, status: "Available" });
  if (!seat) throw new Error("Seat is not available.");

  const update = tx.seats.updateOne(
    { seatId: 101, flightId: 1, status: "Available" },
    { $set: { status: "Booked" } }
  );
  if (update.modifiedCount !== 1) throw new Error("Seat was booked by another request.");

  tx.bookings.insertOne({
    flightId: 1, seatId: 101, passengerId: 1,
    passengerName: "Arun Kumar", fare: 5500, bookedAt: new Date()
  });

  session.commitTransaction();
  print("Airline booking committed.");
} catch (e) {
  session.abortTransaction();
  print("Booking aborted: " + e.message);
} finally {
  session.endSession();
}
print("Seats:"); airline.seats.find({}, { _id: 0 }).forEach(printjson);
print("Bookings:"); airline.bookings.find({}, { _id: 0 }).forEach(printjson);
