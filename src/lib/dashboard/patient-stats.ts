import "server-only";

import PatientModel from "@/models/Patient";
import connectDB from "../mongodb";
import AppointmentModel from "@/models/Appointment";
import PrescriptionModel from "@/models/Prescription";
import MedicalRecordModel from "@/models/MedicalRecord";

const UPCOMING_STATUSES = [
    "PENDING",
    "CONFIRMED",
    "RESCHEDULE_REQUESTED",
] as const;

const PENDING_STATUSES = [
    "PENDING",
    "RESCHEDULE_REQUESTED",
] as const;

const appointmentPopulate = [
    {
        path: "doctor",
        select: "specialization user",
        populate: {
            path: "user",
            select: "name",
        },
    },
    {
        path: "department",
        select: "name",
    },
];

export async function getPatientDashboardStats(userId: string) {
    await connectDB();

    const patient = await PatientModel.findOne({ user: userId })
        .select("_id")
        .lean();

    if (!patient) {
        return {
            hasProfile: false,
            totalAppointments: 0,
            upcomingAppointments: 0,
            completedAppointments: 0,
            pendingAppointments: 0,
            totalPrescriptions: 0,
            nextAppointment: null,
            recentAppointments: [],
            recentMedicalRecords: [],
        };
    }

    const patientId = patient._id;
    const now = new Date();

    const [
        totalAppointments,
        upcomingAppointments,
        completedAppointments,
        pendingAppointments,
        totalPrescriptions,
        appointments,
        medicalRecords,
        nextAppointment,
    ] = await Promise.all([
        AppointmentModel.countDocuments({
            patient: patientId,
        }),

        AppointmentModel.countDocuments({
            patient: patientId,
            startAt: { $gte: now },
            status: { $in: UPCOMING_STATUSES },
        }),

        AppointmentModel.countDocuments({
            patient: patientId,
            status: "COMPLETED",
        }),

        AppointmentModel.countDocuments({
            patient: patientId,
            status: { $in: PENDING_STATUSES },
        }),

        PrescriptionModel.countDocuments({
            patient: patientId,
        }),

        AppointmentModel.find({
            patient: patientId,
        })
            .sort({ startAt: -1 })
            .limit(5)
            .populate(appointmentPopulate)
            .lean(),

        MedicalRecordModel.find({
            patient: patientId,
        })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate({
                path: "doctor",
                select: "user",
                populate: {
                    path: "user",
                    select: "name",
                },
            })
            .lean(),

        // Find the nearest future appointment.
        AppointmentModel.findOne({
            patient: patientId,
            startAt: { $gte: now },
            status: { $in: UPCOMING_STATUSES },
        })
            .sort({ startAt: 1 })
            .populate(appointmentPopulate)
            .lean(),
    ]);

    return {
        hasProfile: true,
        totalAppointments,
        upcomingAppointments,
        completedAppointments,
        pendingAppointments,
        totalPrescriptions,

        nextAppointment: nextAppointment
            ? {
                id: nextAppointment._id.toString(),
                doctorName:
                    (nextAppointment as any).doctor?.user?.name ?? "Doctor",
                specialization:
                    (nextAppointment as any).doctor?.specialization ?? "",
                departmentName:
                    (nextAppointment as any).department?.name ?? "N/A",
                startAt: new Date(nextAppointment.startAt).toISOString(),
                endAt: new Date(nextAppointment.endAt).toISOString(),
                status: nextAppointment.status,
            }
            : null,

        recentAppointments: appointments.map((appointment: any) => ({
            id: appointment._id.toString(),
            doctorName: appointment.doctor?.user?.name ?? "Doctor",
            specialization: appointment.doctor?.specialization ?? "",
            departmentName: appointment.department?.name ?? "N/A",
            startAt: new Date(appointment.startAt).toISOString(),
            status: appointment.status,
        })),

        recentMedicalRecords: medicalRecords.map((record: any) => ({
            id: record._id.toString(),
            diagnosis: record.diagnosis,
            doctorName: record.doctor?.user?.name ?? "Doctor",
            createdAt: new Date(record.createdAt).toISOString(),
        })),
    };
}
