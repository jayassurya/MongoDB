// DAY 8 - SET 1: MONGODB MULTI-DOCUMENT BANK TRANSFER
// Run against a replica set: mongosh "mongodb://localhost:27017/?replicaSet=rs0" --file transaction.js
// This script recreates only the assignment collections in Hexaware_Day8_Bank.

const bank = db.getSiblingDB("Hexaware_Day8_Bank");
bank.accounts.drop();
bank.transactionHistory.drop();

bank.accounts.insertMany([
  { accountId: 1001, holder: "Arun Kumar", balance: 10000, status: "Active" },
  { accountId: 1002, holder: "Priya Sharma", balance: 5000, status: "Active" },
  { accountId: 1003, holder: "Rahul Raj", balance: 8000, status: "Active" },
  { accountId: 1004, holder: "Divya S", balance: 3000, status: "Inactive" }
]);

const session = db.getMongo().startSession();
const txBank = session.getDatabase("Hexaware_Day8_Bank");
const amount = 1000;
try {
  session.startTransaction();
  const source = txBank.accounts.findOne({ accountId: 1001, status: "Active" });
  const target = txBank.accounts.findOne({ accountId: 1002, status: "Active" });
  if (!source || !target) throw new Error("Source or destination account is missing/inactive.");
  if (source.balance < amount) throw new Error("Insufficient funds.");

  const debit = txBank.accounts.updateOne(
    { accountId: 1001, status: "Active", balance: { $gte: amount } },
    { $inc: { balance: -amount } }
  );
  if (debit.modifiedCount !== 1) throw new Error("Debit failed; balance may have changed.");

  const credit = txBank.accounts.updateOne(
    { accountId: 1002, status: "Active" },
    { $inc: { balance: amount } }
  );
  if (credit.modifiedCount !== 1) throw new Error("Credit failed.");

  txBank.transactionHistory.insertMany([
    { accountId: 1001, type: "Debit", amount, description: "Transfer to 1002", createdAt: new Date() },
    { accountId: 1002, type: "Credit", amount, description: "Transfer from 1001", createdAt: new Date() }
  ]);

  session.commitTransaction();
  print("Transfer committed.");
} catch (e) {
  session.abortTransaction();
  print("Transfer aborted: " + e.message);
} finally {
  session.endSession();
}

print("Final accounts:");
bank.accounts.find({}, { _id: 0 }).sort({ accountId: 1 }).forEach(printjson);
print("Transaction history:");
bank.transactionHistory.find({}, { _id: 0 }).forEach(printjson);
