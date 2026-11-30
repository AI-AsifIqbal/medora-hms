import AppointmentModel, { type AppointmentStatus } from "@/models/Appointment";
import connectDB from "../mongodb";
import DoctorModel from "@/models/Doctor";
import DepartmentModel from "@/models/Department";

export interface DoctorRecentAppointment {
    id: string;
    patientName: string;
    startAt: string;
    status: AppointmentStatus;
}

export interface DoctorDashboardStats {
    totalPatients: number;
    totalAppointments: number;
    upcomingAppointments: number;
    completedAppointments: number;
    pendingRequests: number;
    departmentName: string;
    specialization: string;
    recentAppointments: DoctorRecentAppointment[];
}

const emptyStats: DoctorDashboardStats = {
    totalPatients: 0,
    totalAppointments: 0,
    upcomingAppointments: 0,
    completedAppointments: 0,
    pendingRequests: 0,
    departmentName: "Not assigned",
    specialization: "Not specified",
    recentAppointments: []
}

const upcomingStatuses: AppointmentStatus[] = [
    "PENDING",
    "CONFIRMED",
    "RESCHEDULE_REQUESTED"
]

export default async function getDoctorDashboardStats(userId: string): Promise<DoctorDashboardStats> {
    await connectDB()

    const doctor = await DoctorModel.findOne({ user: userId })
        .select("_id department specialization")
        .populate({
            path: "department",
            select: "name",
            model: DepartmentModel
        })
        .lean()

    if (!doctor) {
        return emptyStats
    }

    const doctorId = doctor._id
    const now = new Date()

    const [
        totalPatients,
        totalAppointments,
        upcomingAppointments,
        completedAppointments,
        pendingRequests,
        recentDocuments,
    ] = await Promise.all([
        AppointmentModel.distinct("patient", {
            doctor: doctorId
        }),

        AppointmentModel.countDocuments({
            doctor: doctorId
        }),

        AppointmentModel.countDocuments({
            doctor: doctorId,
            startAt: { $gte: now },
            status: { $in: upcomingStatuses }
        }),

        AppointmentModel.countDocuments({
            doctor: doctorId,
            status: "COMPLETED"
        }),

        AppointmentModel.countDocuments({
            doctor: doctorId,
            status: {
                $in: ["PENDING", "RESCHEDULE_REQUESTED"]
            }
        }),

        AppointmentModel
            .find({
                doctor: doctorId,
                startAt: { $gte: now },
                status: { $in: upcomingStatuses }
            })
            .sort({ startAt: 1 })
            .limit(5)
            .populate({
                path: "patient",
                select: "user",
                populate: {
                    path: "user",
                    select: "name"
                }
            })
            .lean()
    ])

    const department = doctor.department as unknown as { name?: string } | null

    const recentAppointments: DoctorRecentAppointment[] = recentDocuments.map((appointment) => {
        const patient = appointment.patient as unknown as { user?: { name?: string } | null } | null

        return {
            id: appointment._id.toString(),
            patientName: patient?.user?.name ?? "Unknown patient",
            startAt: new Date(appointment.startAt).toISOString(),
            status: appointment.status
        }
    })

    return {
        totalPatients: totalPatients.length,
        totalAppointments,
        upcomingAppointments,
        completedAppointments,
        pendingRequests,
        departmentName: department?.name ?? "Not assigned",
        specialization: doctor.specialization ?? "Not specified",
        recentAppointments
    }
}