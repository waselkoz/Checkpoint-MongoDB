const { MongoClient, ObjectId } = require('mongodb');

// Connection string
const uri = 'mongodb+srv://wassim:waselkoz@cluster0.yhghcqk.mongodb.net/?appName=Cluster0';
const client = new MongoClient(uri);

async function runCheckpoint() {
    try {
        await client.connect();
        console.log("Connected to MongoDB");

        // 1. Create a database called "contact"
        // 2. Create a collection called "contactlist"
        // In MongoDB, the DB and Collection are created automatically when you insert data.
        const db = client.db('contact');
        const collection = db.collection('contactlist');

        console.log("\n--- Cleaning up old data (if any) ---");
        await collection.deleteMany({});

        // 3. Insert documents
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

        // 4. Display all of the contacts list
        console.log("\n--- All Contacts ---");
        const allContacts = await collection.find().toArray();
        console.table(allContacts);

        // 5. Display all the information about only one person using his ID
        console.log("\n--- Display One Person by ID (First one) ---");
        const firstId = allContacts[0]._id;
        const onePerson = await collection.findOne({ _id: firstId });
        console.log(onePerson);

        // 6. Display all the contacts with an age > 18
        console.log("\n--- Contacts Age > 18 ---");
        const adults = await collection.find({ age: { $gt: 18 } }).toArray();
        console.table(adults);

        // 7. Display all the contacts with an age > 18 and name containing "ah"
        // "name" implies first name OR last name.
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

        // 8. Change the contact's first name from "Kefi Seif" to "Kefi Anis"
        console.log("\n--- Updating 'Kefi Seif' to 'Kefi Anis' ---");
        const updateResult = await collection.updateOne(
            { lastName: "Kefi", firstName: "Seif" },
            { $set: { firstName: "Anis" } }
        );
        console.log(`Matched ${updateResult.matchedCount}, Modified ${updateResult.modifiedCount}`);

        // 9. Delete the contacts that are aged under < 5
        console.log("\n--- Deleting Contacts Age < 5 ---");
        const deleteResult = await collection.deleteMany({ age: { $lt: 5 } });
        console.log(`Deleted ${deleteResult.deletedCount} documents`);

        // 10. Display all of the contacts list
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
