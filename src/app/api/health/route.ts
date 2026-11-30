import connectDB from "@/lib/mongodb";
import { NextResponse } from "next/server"

export async function GET() {
    try {
        await connectDB()
        console.log("Database connected successfully");
        return NextResponse.json(
            {
                success: true,
                message: "Database connected successfully"
            }
        )
    } catch (error) {
        console.error("Database connection falied: ", error)
        return NextResponse.json(
            {
                success: false,
                message: "Database connection failed"
            },
            { status: 500 }
        )
    }
}