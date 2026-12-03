import { getCurrentUser } from "@/lib/current-user";
import connectDB from "@/lib/mongodb";
import AppointmentModel, { type Appointment, type AppointmentStatus } from "@/models/Appointment";
import DepartmentModel from "@/models/Department";
import DoctorModel from "@/models/Doctor";
import UserModel from "@/models/User";
import mongoose from "mongoose";
import { NextRequest } from "next/server";

const BLOCKING_STATUSES: AppointmentStatus[] = [
    "PENDING",
    "CONFIRMED",
    "RESCHEDULE_REQUESTED"
]

const DAY_NAMES = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY"
]

function isValidDateString(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return (
        !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    )
}

function istDateTime(date: string, time: string) {
    return new Date(`${date}T${time}:00+05:30`);
}

function formatTime(date: Date) {
    return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    }).format(date)
}

export async function GET(request: NextRequest) {
    try {
        const currentUser = await getCurrentUser()

        if (!currentUser) {
            return Response.json(
                { message: "Authentication required." },
                { status: 401 }
            )
        }

        if (currentUser.role !== "PATIENT") {
            return Response.json(
                { message: "Only patients can check appointment availability." },
                { status: 403 }
            )
        }

        const doctorId = request.nextUrl.searchParams.get("doctorId")
        const date = request.nextUrl.searchParams.get("date")

        if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId) || !date || !isValidDateString(date)) {
            return Response.json(
                { message: "A valid doctor and appointment date are required." },
                { status: 400 }
            )
        }

        await connectDB()

        const doctor = await DoctorModel.findOne({
            _id: doctorId,
            isAvailable: true
        }).lean()

        if (!doctor) {
            return Response.json(
                { message: "Doctor is not available." },
                { status: 404 }
            )
        }

        const activeDoctorUser = await UserModel.exists({
            _id: doctor.user,
            isActive: true,
            role: "DOCTOR"
        })

        if (!activeDoctorUser) {
            return Response.json(
                { message: "Doctor account is inactive." },
                { status: 404 }
            )
        }

        const activeDepartment = await DepartmentModel.exists({
            _id: doctor.department,
            isActive: true
        })

        if (!activeDepartment) {
            return Response.json(
                { message: "Doctor's department is inactive." },
                { status: 404 }
            )
        }

        const selectedDate = new Date(`${date}T00:00:00.000Z`)
        const dayName = DAY_NAMES[selectedDate.getUTCDay()]
        const schedule = (doctor.weeklySchedule || []).find((item) => item.day === dayName)

        if (!schedule) {
            return Response.json({
                slots: [],
                message: "Doctor does not work on this day."
            })
        }

        const { startTime, endTime, slotDurationMinutes } = schedule
        const workingStart = istDateTime(date, startTime)
        const workingEnd = istDateTime(date, endTime)
        const duration = slotDurationMinutes * 60 * 1000

        if (!Number.isInteger(slotDurationMinutes) || slotDurationMinutes < 10 || !Number.isFinite(workingStart.getTime()) || !Number.isFinite(workingEnd.getTime()) || workingEnd <= workingStart) {
            return Response.json(
                { message: "Doctor schedule is invalid." },
                { status: 500 }
            )
        }

        const existingAppointments = await AppointmentModel.find({
            doctor: doctor._id,
            status: { $in: BLOCKING_STATUSES },
            startAt: { $lt: workingEnd },
            endAt: { $gt: workingStart },
        })
            .select("startAt endAt")
            .lean<Array<Pick<Appointment, "startAt" | "endAt">>>();

        const now = new Date()
        const slots = []

        for (let start = workingStart.getTime(); start + duration <= workingEnd.getTime(); start += duration) {
            const slotStart = new Date(start)
            const slotEnd = new Date(start + duration)

            if (slotStart <= now) {
                continue
            }

            const isBooked = existingAppointments.some((appointment) => {
                const existingStart = new Date(appointment.startAt).getTime()
                const existingEnd = new Date(appointment.endAt).getTime()

                return (
                    slotStart.getTime() < existingEnd && slotEnd.getTime() > existingStart
                )
            })

            if (!isBooked) {
                slots.push({
                    startAt: slotStart.toISOString(),
                    endAt: slotEnd.toISOString(),
                    label: formatTime(slotStart)
                })
            }
        }

        return Response.json({
            slots,
            message: slots.length > 0 ? "Available appointment slots retrieved." : "No available slots for this date."
        })
    } catch (error) {
        console.error("Appointment availability error:", error);

        return Response.json(
            { message: "Unable to retrieve appointment availability." },
            { status: 500 }
        )
    }
}