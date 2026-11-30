import "server-only"

import AppointmentModel, { AppointmentStatus } from "@/models/Appointment";
import connectDB from "../mongodb";
import PatientModel from "@/models/Patient";
import DoctorModel from "@/models/Doctor";
import BillModel from "@/models/Bill";
import DepartmentModel from "@/models/Department";

export interface ReceptionistRecentAppointment {
    id: string;
    patientName: string;
    doctorName: string;
    startAt: string;
    status: AppointmentStatus;
}

export interface ReceptionistDashboardStats {
    totalPatients: number;
    totalDoctors: number;
    todayAppointments: number;
    totalAppointments: number;
    pendingAppointments: number;
    collectedRevenue: number;
    totalDepartments: number;
    upcomingAppointments: ReceptionistRecentAppointment[];
}

const activeAppointmentStatuses: AppointmentStatus[] = [
    "PENDING",
    "CONFIRMED",
    "RESCHEDULE_REQUESTED",
]

function getTodayISTRange() {
    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());

    const start = new Date(`${today}T00:00:00+05:30`);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    return { start, end };
}


export async function getReceptionistDashboardStats(): Promise<ReceptionistDashboardStats> {
    await connectDB()

    const now = new Date()
    const { start, end } = getTodayISTRange()

    const [
        totalPatients,
        totalDoctors,
        todayAppointments,
        totalAppointments,
        pendingAppointments,
        revenueResult,
        totalDepartments,
        upcomingDocuments,
    ] = await Promise.all([
        PatientModel.countDocuments(),
        DoctorModel.countDocuments(),

        AppointmentModel.countDocuments({
            startAt: {
                $gte: start,
                $lt: end
            }
        }),

        AppointmentModel.countDocuments(),

        AppointmentModel.countDocuments({
            status: {
                $in: ["PENDING", "RESCHEDULE_REQUESTED"]
            }
        }),

        BillModel.aggregate([
            {
                $match: {
                    paymentStatus: {
                        $in: ["PAID", "PARTIALLY_PAID"]
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    total: {
                        $sum: "$amountPaid"
                    }
                }
            }
        ]),

        DepartmentModel.countDocuments({ isActive: true }),

        AppointmentModel
            .find({
                startAt: { $gte: now },
                status: { $in: activeAppointmentStatuses }
            })
            .sort({ startAt: 1 })
            .limit(5)
            .populate({
                path: "patient",
                select: "user",
                populate: {
                    path: "user",
                    select: "name",
                },
            })
            .populate({
                path: "doctor",
                select: "user",
                populate: {
                    path: "user",
                    select: "name",
                },
            })
            .lean()
    ])

    const upcomingAppointments: ReceptionistRecentAppointment[] = upcomingDocuments.map((appointment) => {
        const patient = appointment.patient as unknown as { user?: { name?: string } | null } | null
        const doctor = appointment.doctor as unknown as { user?: { name?: string } | null } | null

        return {
            id: appointment._id.toString(),
            patientName: patient?.user?.name ?? "Unknown patient",
            doctorName: doctor?.user?.name ?? "Unknown doctor",
            startAt: new Date(appointment.startAt).toISOString(),
            status: appointment.status
        }
    })

    return {
        totalPatients,
        totalDoctors,
        todayAppointments,
        totalAppointments,
        pendingAppointments,
        collectedRevenue: revenueResult[0]?.total ?? 0,
        totalDepartments,
        upcomingAppointments
    }
}