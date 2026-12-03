import "server-only";

import connectDB from "../mongodb";
import PatientModel from "@/models/Patient";
import UserModel from "@/models/User";
import DepartmentModel from "@/models/Department";
import DoctorModel from "@/models/Doctor";
import AppointmentModel, { type Appointment } from "@/models/Appointment";
import type { Types } from "mongoose";

interface PatientAppointmentRecord extends Omit<Appointment, "doctor" | "department"> {
    _id: Types.ObjectId;

    doctor: {
        _id: Types.ObjectId;
        specialization?: string;
        user?: {
            name?: string;
        } | null;
    } | null;

    department: {
        name?: string;
    } | null;
}

const APPOINTMENT_STATUSES = [
    "PENDING",
    "CONFIRMED",
    "REJECTED",
    "RESCHEDULE_REQUESTED",
    "CANCELLED",
    "COMPLETED",
] as const;

export type AppointmentStatus =
    (typeof APPOINTMENT_STATUSES)[number];

interface PatientAppointmentFilters {
    status?: string;
    q?: string;
    from?: string;
    to?: string;
    page?: number;
}

function escapeRegex(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getDateBoundary(value: string, end = false) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    const date = new Date(
        `${value}T${end ? "23:59:59.999" : "00:00:00.000"}+05:30`
    );

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return date;
}

export async function getPatientAppointments(
    userId: string,
    filters: PatientAppointmentFilters = {}
) {
    await connectDB();

    const patient = await PatientModel.findOne({ user: userId })
        .select("_id")
        .lean();

    if (!patient) {
        return {
            hasProfile: false as const,
            appointments: [],
            totalAppointments: 0,
            currentPage: 1,
            totalPages: 0,
        };
    }

    const pageSize = 10;

    const currentPage = Math.max(
        1,
        Number.isInteger(filters.page) ? filters.page! : 1
    );

    const query: Record<string, unknown> = {
        patient: patient._id,
    };

    if (
        filters.status &&
        APPOINTMENT_STATUSES.includes(
            filters.status as AppointmentStatus
        )
    ) {
        query.status = filters.status;
    }

    if (filters.from || filters.to) {
        const startAtFilter: {
            $gte?: Date;
            $lte?: Date;
        } = {};

        if (filters.from) {
            const startDate = getDateBoundary(filters.from);

            if (startDate) {
                startAtFilter.$gte = startDate;
            }
        }

        if (filters.to) {
            const endDate = getDateBoundary(filters.to, true);

            if (endDate) {
                startAtFilter.$lte = endDate;
            }
        }

        if (Object.keys(startAtFilter).length > 0) {
            query.startAt = startAtFilter;
        }
    }

    if (filters.q?.trim()) {
        const searchRegex = new RegExp(
            escapeRegex(filters.q.trim()),
            "i"
        );

        const [matchingUsers, matchingDepartments] =
            await Promise.all([
                UserModel.find({
                    name: searchRegex,
                    role: "DOCTOR",
                })
                    .select("_id")
                    .lean(),

                DepartmentModel.find({
                    name: searchRegex,
                })
                    .select("_id")
                    .lean(),
            ]);

        const doctorUserIds = matchingUsers.map(
            (user) => user._id
        );

        const matchingDoctors = doctorUserIds.length
            ? await DoctorModel.find({
                user: { $in: doctorUserIds },
            })
                .select("_id")
                .lean()
            : [];

        query.$or = [
            {
                doctor: {
                    $in: matchingDoctors.map(
                        (doctor) => doctor._id
                    ),
                },
            },
            {
                department: {
                    $in: matchingDepartments.map(
                        (department) => department._id
                    ),
                },
            },
        ];
    }

    const [totalAppointments, appointments] =
        await Promise.all([
            AppointmentModel.countDocuments(query),

            AppointmentModel.find(query)
                .sort({ startAt: -1 })
                .skip((currentPage - 1) * pageSize)
                .limit(pageSize)
                .populate({
                    path: "doctor",
                    select: "_id specialization user",
                    populate: {
                        path: "user",
                        select: "name",
                    },
                })
                .populate({
                    path: "department",
                    select: "name",
                })
                .lean<PatientAppointmentRecord[]>(),
        ]);

    return {
        hasProfile: true as const,
        totalAppointments,
        currentPage,
        totalPages: Math.ceil(
            totalAppointments / pageSize
        ),

        appointments: appointments.map(
            (appointment) => ({
                id: appointment._id.toString(),

                doctorId:
                    appointment.doctor?._id?.toString() ?? "",

                doctorName:
                    appointment.doctor?.user?.name ?? "Doctor",

                specialization:
                    appointment.doctor?.specialization ?? "",

                departmentName:
                    appointment.department?.name ?? "N/A",

                startAt: new Date(
                    appointment.startAt
                ).toISOString(),

                endAt: new Date(
                    appointment.endAt
                ).toISOString(),

                status: appointment.status,

                reason: appointment.reason ?? "",

                requestedStartAt:
                    appointment.requestedStartAt
                        ? new Date(
                            appointment.requestedStartAt
                        ).toISOString()
                        : null,

                requestedEndAt:
                    appointment.requestedEndAt
                        ? new Date(
                            appointment.requestedEndAt
                        ).toISOString()
                        : null,

                rescheduleReason:
                    appointment.rescheduleReason ?? null,

                // Date.now() runs in the server-side data service,
                // not during React component rendering.
                isUpcoming:
                    new Date(appointment.startAt).getTime() >
                    Date.now(),
            })
        ),
    };
}
