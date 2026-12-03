import { getCurrentUser } from "@/lib/current-user";
import connectDB from "@/lib/mongodb";
import AppointmentModel from "@/models/Appointment";
import AppointmentSlotModel from "@/models/AppointmentSlot";
import PatientModel from "@/models/Patient";
import mongoose, { Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";


export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const currentUser = await getCurrentUser();

        if (!currentUser || currentUser.role !== "PATIENT") {
            return NextResponse.json(
                { message: "Unauthorized." },
                { status: 401 }
            );
        }

        const { id } = await params;

        if (!Types.ObjectId.isValid(id) || new Types.ObjectId(id).toString() !== id) {
            return NextResponse.json(
                { message: "Invalid appointment ID." },
                { status: 400 }
            );
        }

        await connectDB();

        const patient = await PatientModel.findOne({ user: currentUser.id }).select("_id");

        if (!patient) {
            return NextResponse.json(
                { message: "Patient profile not found." },
                { status: 404 }
            );
        }

        const session = await mongoose.startSession();

        try {
            let cancelled = false;

            await session.withTransaction(async () => {
                const appointment = await AppointmentModel.findOne({
                    _id: id,
                    patient: patient._id
                }).session(session);

                if (!appointment) {
                    throw new Error("APPOINTMENT_NOT_FOUND");
                }

                if (!["PENDING", "CONFIRMED"].includes(appointment.status)) {
                    throw new Error("CANCELLATION_NOT_ALLOWED");
                }

                if (appointment.startAt.getTime() <= Date.now()) {
                    throw new Error("PAST_APPOINTMENT");
                }

                appointment.status = "CANCELLED";

                await appointment.save({ session });

                await AppointmentSlotModel.deleteOne(
                    {
                        appointment: appointment._id,
                        doctor: appointment.doctor,
                    },
                    { session }
                );

                cancelled = true;
            });

            if (!cancelled) {
                throw new Error("CANCELLATION_FAILED");
            }

            return NextResponse.json(
                { message: "Appointment cancelled successfully." },
                { status: 200 }
            );
        } finally {
            await session.endSession();
        }
    } catch (error) {
        if (error instanceof Error) {
            switch (error.message) {
                case "APPOINTMENT_NOT_FOUND":
                    return NextResponse.json(
                        { message: "Appointment not found." },
                        { status: 404 }
                    );

                case "CANCELLATION_NOT_ALLOWED":
                    return NextResponse.json(
                        { message: "This appointment cannot be cancelled because of its current status." },
                        { status: 409 }
                    );

                case "PAST_APPOINTMENT":
                    return NextResponse.json(
                        { message: "Past appointments cannot be cancelled." },
                        { status: 409 }
                    );
            }
        }

        console.error("Appointment cancellation error:", error);

        return NextResponse.json(
            { message: "Unable to cancel appointment." },
            { status: 500 }
        );
    }
}