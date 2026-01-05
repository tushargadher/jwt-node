import express from "express";
import bcrypt from "bcryptjs";
import { MongoClient } from "mongodb";

import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import cors from "cors";
const dbName = "profiles";
const url = "mongodb://localhost:27017";
const collectionName = "user"
const app = express();
const client = new MongoClient(url);

//middleware
import { verifyToken } from "./middleware/verifyToken.js";
app.use(cors({
    origin: "http://localhost:4200",
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;
app.use(cookieParser());


const connection = async () => {
    const connect = await client.connect();
    return await connect.db(dbName);
}
client.connect().then((connection) => {
    console.log("Connected to Database")
})

app.post('/register', async (req, resp) => {
    const { email, password } = req.body;
    if (!req.body || !email || !password) {
        return resp.status(400).json({
            success: false,
            message: "Please enter all field"
        });
    }
    const db = await connection();
    const collection = db.collection(collectionName);

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = collection.insertOne({ email, password: hashedPassword });
    if (result) {
        resp.send({
            success: "true",
            message: "registration successful",
        })
    } else {
        resp.send({
            success: "false",
            message: "something went wrong",
        })
    }
})
app.post('/login', async (req, resp) => {
    const { email, password } = req.body;
    if (!req.body || !email || !password) {
        return resp.status(400).json({
            success: false,
            message: "Please enter email and password",
        });
    }
    const db = await connection();
    const collection = db.collection(collectionName);

    //first find user with email
    const user = await collection.findOne({ email });

    // if user not found 
    if (!user) {
        return resp.status(401).json({
            success: false,
            message: "invaild email or password"
        })
    }

    //compare password

    const isPasswordMatched = await bcrypt.compare(password, user.password);

    if (!isPasswordMatched) {
        return resp.status(401).json({
            success: false,
            message: "Invaild email or password"
        })
    }

    //create jwt token and send to client
    const token = jwt.sign(
        {
            userId: user._id,
            email: user.email,
        },
        JWT_SECRET,
        { expiresIn: "24h" }
    )

    // Store token in cookie
    resp.cookie("access_token", token, {
        httpOnly: true,        // JS cannot access
        secure: false,         // true in production (HTTPS)
        sameSite: "lax",    // CSRF protection
        maxAge: 60 * 60 * 24000 // 1 hour
    });
    //login success 
    resp.json({
        success: true,
        message: 'Login Successful',
    })
})

app.get("/profile", verifyToken, (req, resp) => {
    console.log(req.user);
    resp.send(req.user)
})

app.listen(3100);