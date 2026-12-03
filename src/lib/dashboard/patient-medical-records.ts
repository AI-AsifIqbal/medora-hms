import "server-only";

import connectDB from "../mongodb";
import PatientModel from "@/models/Patient";
import MedicalRecordModel from "@/models/MedicalRecord";
import DoctorModel from "@/models/Doctor";
import UserModel from "@/models/User";
import AppointmentModel from "@/models/Appointment";

interface PatientMedicalRecord {
    _id: { toString(): string };
    doctor?: {
        user?: {
            name?: string;
        } | null;
    } | null;
    appointment?: {
        startAt?: Date | null;
    } | null;
    diagnosis?: string;
    symptoms?: string;
    treatment?: string;
    notes?: string;
    followUpDate?: Date | null;
    createdAt?: Date | null;
}

export async function getPatientMedicalRecords(userId: string) {
    await connectDB();

    const patient = await PatientModel.findOne({ user: userId })
        .select("_id")
        .lean();

    if (!patient) {
        return {
            hasProfile: false,
            records: [],
        };
    }

    const records = await MedicalRecordModel
        .find({ patient: patient._id })
        .sort({ createdAt: -1 })
        .populate({
            path: "doctor",
            select: "user",
            model: DoctorModel,
            populate: {
                path: "user",
                select: "name",
                model: UserModel,
            },
        })
        .populate({
            path: "appointment",
            select: "startAt endAt status",
            model: AppointmentModel,
        })
        .lean();

    const medicalRecords = records as unknown as PatientMedicalRecord[];

    const formattedRecords = medicalRecords.map((record) => ({
        id: record._id.toString(),

        doctorName: record.doctor?.user?.name || "Unknown Doctor",

        appointmentDate: record.appointment?.startAt
            ? new Date(record.appointment.startAt).toISOString()
            : null,

        diagnosis: record.diagnosis || "Not specified",
        symptoms: record.symptoms || "",
        treatment: record.treatment || "",
        notes: record.notes || "",

        followUpDate: record.followUpDate
            ? new Date(record.followUpDate).toISOString()
            : null,

        createdAt: record.createdAt
            ? new Date(record.createdAt).toISOString()
            : null,
    }));

    return {
        hasProfile: true,
        records: formattedRecords,
    };
}
