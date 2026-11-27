// DAY 8 - SET 3: SINGLE-DOCUMENT ATOMIC STOCK UPDATE
// Run: mongosh "mongodb://localhost:27017" --file stock_update.js
// This example demonstrates a conditional $inc on one product document.
// It recreates only the assignment products collection.

const retail = db.getSiblingDB("Hexaware_Day8_Retail");
retail.products.drop();
retail.products.insertMany([
  { productId: 101, productName: "Laptop", category: "Electronics", stock: 20 },
  { productId: 102, productName: "Monitor", category: "Electronics", stock: 35 },
  { productId: 103, productName: "Keyboard", category: "Accessories", stock: 8 }
]);

const productId = 101;
const quantityToReserve = 2;
const result = retail.products.updateOne(
  { productId: productId, stock: { $gte: quantityToReserve } },
  { $inc: { stock: -quantityToReserve } }
);

if (result.modifiedCount === 1) {
  print("Stock reserved successfully using a single-document atomic update.");
} else {
  print("Reservation rejected: product missing or insufficient stock.");
}
retail.products.find({}, { _id: 0 }).sort({ productId: 1 }).forEach(printjson);

// A multi-document transaction is required if stock reservation must be atomic
// together with writes to separate order and order-line documents/collections.
// If all required state is embedded in one product/order document, a single
// atomic document update may be sufficient.
