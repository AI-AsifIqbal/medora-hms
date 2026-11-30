import mongoose from "mongoose";

type ConnectionObject = {
    isConnected?: number
}

const connection: ConnectionObject = {}

async function connectDB(): Promise<void> {
    if (connection.isConnected === 1) {
        console.log("Already connected to database");
        return;
    }

    if (!process.env.MONGODB_URI) {
        throw new Error("Please define MONGODB_URI in .env.local");
    }

    try {
        const db = await mongoose.connect(process.env.MONGODB_URI)
        connection.isConnected = db.connections[0].readyState
        console.log("DB Connected Successfully");

    } catch (error) {
        connection.isConnected = 0;
        console.error("Database connection failed", error);
        throw error;
    }
}

export default connectDB