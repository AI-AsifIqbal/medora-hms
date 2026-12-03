import { getCurrentUser } from "@/lib/current-user";
import connectDB from "@/lib/mongodb";
import AppointmentModel from "@/models/Appointment";
import AppointmentSlotModel from "@/models/AppointmentSlot";
import DepartmentModel from "@/models/Department";
import DoctorModel from "@/models/Doctor";
import PatientModel from "@/models/Patient";
import UserModel from "@/models/User";
import mongoose, { Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

const ACTIVE_STATUSES = [
    "PENDING",
    "CONFIRMED",
    "RESCHEDULE_REQUESTED",
] as const;

const TIME_ZONE = "Asia/Kolkata";

function getIndianDate(date: Date) {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);

    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

    return `${values.year}-${values.month}-${values.day}`;
}

function getIndianWeekday(date: Date) {
    return new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_ZONE,
        weekday: "long",
    }).format(date).toUpperCase();
}

function createIndianDateTime(date: string, time: string) {
    return new Date(`${date}T${time}:00+05:30`);
}

function isValidObjectId(value: unknown): value is string {
    return (typeof value === "string" && Types.ObjectId.isValid(value) && new Types.ObjectId(value).toString() === value);
}

export async function POST(request: NextRequest) {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "PATIENT") {
        return NextResponse.json(
            { message: "Unauthorized." },
            { status: 401 }
        );
    }

    let body: {
        doctorId?: unknown;
        startAt?: unknown;
        reason?: unknown;
    };

    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { message: "Invalid request body." },
            { status: 400 }
        );
    }

    const { doctorId, startAt, reason } = body;

    if (!isValidObjectId(doctorId)) {
        return NextResponse.json(
            { message: "Please select a valid doctor." },
            { status: 400 }
        );
    }

    if (typeof startAt !== "string") {
        return NextResponse.json(
            { message: "Please select an appointment time." },
            { status: 400 }
        );
    }

    const appointmentStart = new Date(startAt);

    if (
        Number.isNaN(appointmentStart.getTime()) ||
        appointmentStart.toISOString() !== startAt
    ) {
        return NextResponse.json(
            { message: "Invalid appointment date or time." },
            { status: 400 }
        );
    }

    if (
        typeof reason !== "string" ||
        !reason.trim() ||
        reason.trim().length > 1000
    ) {
        return NextResponse.json(
            { message: "Please provide a reason (maximum 1000 characters)." },
            { status: 400 }
        );
    }

    await connectDB();

    const [patient, doctor] = await Promise.all([
        PatientModel.findOne({ user: currentUser.id }).select("_id"),
        DoctorModel.findOne({
            _id: doctorId,
            isAvailable: true,
        }).select(
            "_id user department weeklySchedule consultationFee"
        ),
    ]);

    if (!patient) {
        return NextResponse.json(
            { message: "Patient profile not found." },
            { status: 404 }
        );
    }

    if (!doctor) {
        return NextResponse.json(
            { message: "Doctor is unavailable." },
            { status: 404 }
        );
    }

    const [doctorUser, department] = await Promise.all([
        UserModel.findOne({
            _id: doctor.user,
            role: "DOCTOR",
            isActive: true,
        }).select("_id"),
        DepartmentModel.findOne({
            _id: doctor.department,
            isActive: true,
        }).select("_id"),
    ]);

    if (!doctorUser || !department) {
        return NextResponse.json(
            { message: "Doctor or department is unavailable." },
            { status: 409 }
        );
    }

    const appointmentDate = getIndianDate(appointmentStart);
    const weekday = getIndianWeekday(appointmentStart);

    const schedule = doctor.weeklySchedule?.find(
        (item) => item.day === weekday
    );

    if (!schedule) {
        return NextResponse.json(
            { message: "Doctor does not work on this day." },
            { status: 400 }
        );
    }

    const workingStart = createIndianDateTime(
        appointmentDate,
        schedule.startTime
    );

    const workingEnd = createIndianDateTime(
        appointmentDate,
        schedule.endTime
    );

    const slotDuration = schedule.slotDurationMinutes * 60 * 1000;

    const appointmentEnd = new Date(
        appointmentStart.getTime() + slotDuration
    );

    if (
        appointmentStart < workingStart ||
        appointmentEnd > workingEnd ||
        (appointmentStart.getTime() - workingStart.getTime()) % slotDuration !== 0
    ) {
        return NextResponse.json(
            { message: "Selected time is outside the doctor's available slots." },
            { status: 400 }
        );
    }

    if (appointmentStart.getTime() <= Date.now()) {
        return NextResponse.json(
            { message: "You cannot book a past appointment." },
            { status: 400 }
        );
    }

    const session = await mongoose.startSession();

    try {
        let createdAppointmentId: string | null = null;

        await session.withTransaction(async () => {
            const overlappingAppointment =
                await AppointmentModel.findOne({
                    doctor: doctor._id,
                    status: { $in: ACTIVE_STATUSES },
                    startAt: { $lt: appointmentEnd },
                    endAt: { $gt: appointmentStart },
                }).session(session);

            if (overlappingAppointment) {
                throw new Error("SLOT_UNAVAILABLE");
            }

            const overlappingReservation =
                await AppointmentSlotModel.findOne({
                    doctor: doctor._id,
                    startAt: { $lt: appointmentEnd },
                    endAt: { $gt: appointmentStart },
                }).session(session);

            if (overlappingReservation) {
                throw new Error("SLOT_UNAVAILABLE");
            }

            const appointment = new AppointmentModel({
                patient: patient._id,
                doctor: doctor._id,
                department: doctor.department,
                startAt: appointmentStart,
                endAt: appointmentEnd,
                status: "PENDING",
                reason: reason.trim(),
            });

            await appointment.save({ session });

            const reservation = new AppointmentSlotModel({
                doctor: doctor._id,
                appointment: appointment._id,
                startAt: appointmentStart,
                endAt: appointmentEnd,
            });

            await reservation.save({ session });

            createdAppointmentId = appointment._id.toString();
        });

        return NextResponse.json(
            {
                message: "Appointment booked successfully.",
                appointmentId: createdAppointmentId,
            },
            { status: 201 }
        );
    } catch (error) {
        if (error instanceof Error && (error.message === "SLOT_UNAVAILABLE" || (error as Error & { code?: number }).code === 11000)) {
            return NextResponse.json(
                { message: "This time slot has just been booked. Please select another slot." },
                { status: 409 }
            );
        }

        console.error("Appointment booking error:", error);

        return NextResponse.json(
            { message: "Unable to book appointment. Please try again." },
            { status: 500 }
        );
    } finally {
        await session.endSession();
    }
}
