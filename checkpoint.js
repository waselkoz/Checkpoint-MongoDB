const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI;
const client = new MongoClient(uri);

async function runCheckpoint() {
    try {
        await client.connect();
        console.log("Connected to MongoDB");

        const db = client.db('contact');
        const collection = db.collection('contactlist');

        console.log("\n--- Cleaning up old data (if any) ---");
        await collection.deleteMany({});

        const contacts = [
            { lastName: "Ben", firstName: "Moris", email: "ben@gmail.com", age: 26 },
            { lastName: "Kefi", firstName: "Seif", email: "kefi@gmail.com", age: 15 },
            { lastName: "Emilie", firstName: "brouge", email: "emilie.b@gmail.com", age: 40 },
            { lastName: "Alex", firstName: "brown", age: 4 },
            { lastName: "Denzel", firstName: "Washington", age: 3 }
        ];

        console.log("\n--- Inserting Documents ---");
        const insertResult = await collection.insertMany(contacts);
        console.log(`Inserted ${insertResult.insertedCount} documents`);

        console.log("\n--- All Contacts ---");
        const allContacts = await collection.find().toArray();
        console.table(allContacts);

        console.log("\n--- Display One Person by ID (First one) ---");
        const firstId = allContacts[0]._id;
        const onePerson = await collection.findOne({ _id: firstId });
        console.log(onePerson);

        console.log("\n--- Contacts Age > 18 ---");
        const adults = await collection.find({ age: { $gt: 18 } }).toArray();
        console.table(adults);

        console.log("\n--- Contacts Age > 18 AND Name contains 'ah' ---");
        const queryAh = {
            age: { $gt: 18 },
            $or: [
                { firstName: { $regex: 'ah', $options: 'i' } },
                { lastName: { $regex: 'ah', $options: 'i' } }
            ]
        };
        const ahContacts = await collection.find(queryAh).toArray();
        if (ahContacts.length === 0) {
            console.log("No contacts found matching age > 18 and name containing 'ah'.");
        } else {
            console.table(ahContacts);
        }
        console.log("\n--- Updating 'Kefi Seif' to 'Kefi Anis' ---");
        const updateResult = await collection.updateOne(
            { lastName: "Kefi", firstName: "Seif" },
            { $set: { firstName: "Anis" } }
        );
        console.log(`Matched ${updateResult.matchedCount}, Modified ${updateResult.modifiedCount}`);

        console.log("\n--- Deleting Contacts Age < 5 ---");
        const deleteResult = await collection.deleteMany({ age: { $lt: 5 } });
        console.log(`Deleted ${deleteResult.deletedCount} documents`);


        console.log("\n--- Final Contacts List ---");
        const finalContacts = await collection.find().toArray();
        console.table(finalContacts);

    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

runCheckpoint();
