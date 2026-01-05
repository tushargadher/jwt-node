import express from "express";
import { MongoClient } from "mongodb";
import { ObjectId } from "mongodb";
import cors from "cors"
const app = express();
const dbName = "todo";
const url = "mongodb://localhost:27017";
const collectionName = "tasks";
const client = new MongoClient(url);

app.use(express.urlencoded());
app.use(express.json());
app.use(cors({
    origin: "http://localhost:4200"
}))

const connection = async () => {
    const connect = await client.connect();
    return await connect.db(dbName)
}
client.connect().then((connection) => {
    console.log("Connected to Database")
})

app.get('/', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.find().toArray();
    resp.send(result)
})

app.post('/add', async (req, resp) => {
    const { title, description } = req.body;
    if (!req.body || !title || !description) {
        resp.send("Please Enter all filed");
    }
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = collection.insertOne(req.body);
    if (result) {
        resp.send({
            success: "true",
            message: "Task Added",
        })
    } else {
        resp.send({
            success: "false",
            message: "something went wrong",
        })
    }
})

app.put('/update/:id', async (req, resp) => {
    const id = req.params.id;
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.updateOne(
        { _id: new ObjectId(id) },
        { $set: req.body }
    );
    if (result) {
        resp.send({
            success: "true",
            message: "Task updated successfully",
        })
    } else {
        resp.send({
            success: "false",
            message: "something went wrong",
        })
    }
})

app.delete('/delete/:id', async (req, resp) => {
    const id = req.params.id;
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.deleteOne({
        _id: new ObjectId(id)
    });
    if (result) {
        resp.send({
            success: "true",
            message: "Task deleted successfully",
        })
    } else {
        resp.send({
            success: "false",
            message: "something went wrong",
        })
    }
})

app.listen(3100);