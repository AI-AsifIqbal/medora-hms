import "server-only"

import AppointmentModel, { type AppointmentStatus } from "@/models/Appointment";
import connectDB from "../mongodb";
import PatientModel from "@/models/Patient";
import DoctorModel from "@/models/Doctor";
import DepartmentModel from "@/models/Department";
import BillModel from "@/models/Bill";

export interface RecentAppointment {
    id: string
    patientName: string
    doctorName: string
    departmentName: string
    startAt: string
    status: AppointmentStatus
}

export interface AdminDashboardStats {
    totalPatients: number
    totalDoctors: number
    totalAppointments: number
    totalDepartments: number
    pendingAppointments: number
    totalRevenue: number
    appointmentStatusCounts: Record<AppointmentStatus, number>
    recentAppointments: RecentAppointment[]
}

const appointmentStatuses: AppointmentStatus[] = [
    "PENDING",
    "CONFIRMED",
    "REJECTED",
    "RESCHEDULE_REQUESTED",
    "CANCELLED",
    "COMPLETED"
]

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
    await connectDB()

    const [
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalDepartments,
        pendingAppointments,
        revenueResult,
        statusResult,
        recentDocuments,
    ] = await Promise.all([
        PatientModel.countDocuments(),
        DoctorModel.countDocuments(),
        AppointmentModel.countDocuments(),
        DepartmentModel.countDocuments(),
        AppointmentModel.countDocuments({ status: "PENDING" }),

        BillModel.aggregate<{ total: number }>([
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

        AppointmentModel.aggregate<{
            _id: AppointmentStatus
            count: number
        }>([
            {
                $group: {
                    _id: "$status",
                    count: {
                        $sum: 1
                    }
                }
            }
        ]),

        AppointmentModel
            .find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate({
                path: "patient",
                select: "user",
                populate: {
                    path: "user",
                    select: "name"
                }
            })
            .populate({
                path: "doctor",
                select: "user specialization",
                populate: {
                    path: "user",
                    select: "name"
                }
            })
            .populate({
                path: "department",
                select: "name"
            })
            .lean()
    ])

    const appointmentStatusCounts: Record<AppointmentStatus, number> = {
        PENDING: 0,
        CONFIRMED: 0,
        REJECTED: 0,
        RESCHEDULE_REQUESTED: 0,
        CANCELLED: 0,
        COMPLETED: 0
    }

    for (const item of statusResult) {
        appointmentStatusCounts[item._id] = item.count
    }

    const recentAppointments: RecentAppointment[] = recentDocuments.map((appointment) => {
        const patient = appointment.patient as unknown as { user?: { name?: string } | null } | null
        const doctor = appointment.doctor as unknown as { user?: { name?: string } | null } | null
        const department = appointment.department as unknown as { name?: string } | null

        return {
            id: appointment._id.toString(),
            patientName: patient?.user?.name ?? "Unknown patient",
            doctorName: doctor?.user?.name ?? "Unknown doctor",
            departmentName: department?.name ?? "Unknown department",
            startAt: new Date(appointment.startAt).toISOString(),
            status: appointment.status,
        }
    })

    return {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalDepartments,
        pendingAppointments,
        totalRevenue: revenueResult[0]?.total ?? 0,
        appointmentStatusCounts,
        recentAppointments
    }
}