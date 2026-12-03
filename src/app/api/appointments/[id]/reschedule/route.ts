import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/current-user";

import PatientModel from "@/models/Patient";
import DoctorModel from "@/models/Doctor";
import UserModel from "@/models/User";
import DepartmentModel from "@/models/Department";
import AppointmentModel from "@/models/Appointment";
import AppointmentSlotModel from "@/models/AppointmentSlot";

const ACTIVE_STATUSES: AppointmentStatus[] = [
    "PENDING",
    "CONFIRMED",
    "RESCHEDULE_REQUESTED",
];

type AppointmentStatus =
    | "PENDING"
    | "CONFIRMED"
    | "RESCHEDULE_REQUESTED"
    | "REJECTED"
    | "CANCELLED"
    | "COMPLETED";

function getIndianDateParts(date: Date) {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).formatToParts(date);

    const values = Object.fromEntries(
        parts.map((part) => [part.type, part.value])
    );

    return {
        day: values.weekday.toUpperCase(),
        time: `${values.hour}:${values.minute}`,
        minutes:
            Number(values.hour) * 60 +
            Number(values.minute),
    };
}

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await mongoose.startSession();

    try {
        const user = await getCurrentUser();

        if (!user || user.role !== "PATIENT") {
            return NextResponse.json(
                { message: "Unauthorized." },
                { status: 401 }
            );
        }

        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { message: "Invalid appointment ID." },
                { status: 400 }
            );
        }

        const body = await request.json();

        const { startAt, reason } = body;

        if (
            typeof startAt !== "string" ||
            typeof reason !== "string" ||
            !reason.trim() ||
            reason.trim().length > 500
        ) {
            return NextResponse.json(
                {
                    message:
                        "Please provide a valid appointment slot and reason (maximum 500 characters).",
                },
                { status: 400 }
            );
        }

        const requestedStartAt = new Date(startAt);

        if (Number.isNaN(requestedStartAt.getTime())) {
            return NextResponse.json(
                { message: "Invalid requested date and time." },
                { status: 400 }
            );
        }

        if (requestedStartAt.getTime() <= Date.now()) {
            return NextResponse.json(
                { message: "Please select a future time slot." },
                { status: 400 }
            );
        }

        await connectDB();

        const patient = await PatientModel.findOne({
            user: user.id,
        }).select("_id");

        if (!patient) {
            return NextResponse.json(
                { message: "Patient profile not found." },
                { status: 404 }
            );
        }

        const appointment = await AppointmentModel.findOne({
            _id: id,
            patient: patient._id,
        });

        if (!appointment) {
            return NextResponse.json(
                { message: "Appointment not found." },
                { status: 404 }
            );
        }

        if (
            !["PENDING", "CONFIRMED"].includes(
                appointment.status
            )
        ) {
            return NextResponse.json(
                {
                    message:
                        "This appointment cannot be rescheduled.",
                },
                { status: 409 }
            );
        }

        if (appointment.startAt.getTime() <= Date.now()) {
            return NextResponse.json(
                {
                    message:
                        "Past appointments cannot be rescheduled.",
                },
                { status: 409 }
            );
        }

        const doctor = await DoctorModel.findOne({
            _id: appointment.doctor,
            isAvailable: true,
        }).select("user department weeklySchedule");

        if (!doctor) {
            return NextResponse.json(
                { message: "Doctor is not available." },
                { status: 409 }
            );
        }

        const [doctorUser, department] = await Promise.all([
            UserModel.findOne({
                _id: doctor.user,
                role: "DOCTOR",
                isActive: true,
            }).select("_id"),

            DepartmentModel.findOne({
                _id: appointment.department,
                isActive: true,
            }).select("_id"),
        ]);

        if (!doctorUser || !department) {
            return NextResponse.json(
                {
                    message:
                        "Doctor or department is currently unavailable.",
                },
                { status: 409 }
            );
        }

        const requestedParts =
            getIndianDateParts(requestedStartAt);

        const schedule = doctor.weeklySchedule.find(
            (item) => item.day.toUpperCase() === requestedParts.day
        );

        if (!schedule) {
            return NextResponse.json(
                {
                    message:
                        "Doctor is not available on the selected day.",
                },
                { status: 409 }
            );
        }

        const [startHour, startMinute] =
            schedule.startTime.split(":").map(Number);

        const [endHour, endMinute] =
            schedule.endTime.split(":").map(Number);

        const scheduleStartMinutes =
            startHour * 60 + startMinute;

        const scheduleEndMinutes =
            endHour * 60 + endMinute;

        const duration = Number(
            schedule.slotDurationMinutes
        );

        const requestedMinutes = requestedParts.minutes;

        if (
            !Number.isInteger(duration) ||
            duration <= 0 ||
            requestedMinutes < scheduleStartMinutes ||
            requestedMinutes + duration > scheduleEndMinutes ||
            (requestedMinutes - scheduleStartMinutes) %
            duration !==
            0
        ) {
            return NextResponse.json(
                {
                    message:
                        "The selected time is not a valid appointment slot.",
                },
                { status: 400 }
            );
        }

        const requestedEndAt = new Date(
            requestedStartAt.getTime() +
            duration * 60 * 1000
        );

        let conflict = false;

        await session.withTransaction(async () => {
            const currentAppointment =
                await AppointmentModel.findOne({
                    _id: id,
                    patient: patient._id,
                    status: {
                        $in: ["PENDING", "CONFIRMED"],
                    },
                    startAt: { $gt: new Date() },
                }).session(session);

            if (!currentAppointment) {
                throw new Error("APPOINTMENT_CHANGED");
            }

            const overlappingAppointment =
                await AppointmentModel.findOne({
                    _id: { $ne: currentAppointment._id },
                    doctor: doctor._id,
                    status: { $in: ACTIVE_STATUSES },
                    startAt: { $lt: requestedEndAt },
                    endAt: { $gt: requestedStartAt },
                }).session(session);

            const overlappingReservation =
                await AppointmentSlotModel.findOne({
                    doctor: doctor._id,
                    appointment: {
                        $ne: currentAppointment._id,
                    },
                    startAt: { $lt: requestedEndAt },
                    endAt: { $gt: requestedStartAt },
                }).session(session);

            if (
                overlappingAppointment ||
                overlappingReservation
            ) {
                conflict = true;
                throw new Error("SLOT_UNAVAILABLE");
            }

            currentAppointment.status =
                "RESCHEDULE_REQUESTED";

            currentAppointment.requestedStartAt =
                requestedStartAt;

            currentAppointment.requestedEndAt =
                requestedEndAt;

            currentAppointment.rescheduleReason =
                reason.trim();

            await currentAppointment.save({ session });
        });

        if (conflict) {
            return NextResponse.json(
                {
                    message:
                        "This time slot is no longer available. Please select another slot.",
                },
                { status: 409 }
            );
        }

        return NextResponse.json({
            success: true,
            message:
                "Rescheduling request submitted successfully.",
        });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "";

        if (message === "SLOT_UNAVAILABLE") {
            return NextResponse.json(
                {
                    message:
                        "This time slot is no longer available.",
                },
                { status: 409 }
            );
        }

        if (message === "APPOINTMENT_CHANGED") {
            return NextResponse.json(
                {
                    message:
                        "The appointment has changed or is no longer eligible for rescheduling.",
                },
                { status: 409 }
            );
        }

        console.error("Reschedule appointment error:", error);

        return NextResponse.json(
            { message: "Unable to submit rescheduling request." },
            { status: 500 }
        );
    } finally {
        await session.endSession();
    }
}
