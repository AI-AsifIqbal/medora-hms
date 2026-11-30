import connectDB from "@/lib/mongodb";
import { hashPassword } from "@/lib/password";
import { patientRegisterSchema } from "@/lib/validations/auth";
import PatientModel from "@/models/Patient";
import UserModel from "@/models/User";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    let session: mongoose.ClientSession | null = null

    try {
        await connectDB()

        const body = await request.json()
        const validation = patientRegisterSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json({
                success: false,
                message: "Validation failed",
                errors: validation.error.flatten().fieldErrors,
            }, { status: 400 })
        }

        const { name, email, password, ...patientData } = validation.data

        const existingUser = await UserModel.findOne({ email })

        if (existingUser) {
            return NextResponse.json({
                success: false,
                message: "An account with this email already exists"
            }, { status: 409 })
        }

        const hashedPassword = await hashPassword(password)

        session = await mongoose.startSession()
        let registeredPatientId: string | null = null

        await session.withTransaction(async () => {
            const [user] = await UserModel.create([
                {
                    name,
                    email,
                    password: hashedPassword,
                    role: "PATIENT"
                }
            ], { session })

            const [patient] = await PatientModel.create([
                {
                    user: user._id,
                    ...patientData
                }
            ], { session })

            registeredPatientId = patient._id.toString()
        })

        return NextResponse.json({
            success: true,
            message: "Patient registered successfully",
            patientId: registeredPatientId
        }, { status: 201 })

    } catch (error: unknown) {
        console.error("Patient registration error: ", error);
        
        if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
            return NextResponse.json({
                success: false,
                message: "An account with this email already exists"
            }, { status: 409 })
        }

        return NextResponse.json({
            success: false,
            message: "Unable to register patient"
        }, { status: 500 })
    } finally {
        if (session) {
            await session.endSession()
        }
    }
}