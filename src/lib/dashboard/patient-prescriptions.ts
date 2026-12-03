import "server-only";

import PatientModel from "@/models/Patient";
import connectDB from "../mongodb";
import PrescriptionModel from "@/models/Prescription";
import UserModel from "@/models/User";
import DoctorModel from "@/models/Doctor";
import MedicalRecordModel from "@/models/MedicalRecord";

interface PatientPrescriptionRecord {
    _id: { toString(): string };
    doctor?: {
        user?: {
            name?: string;
        } | null;
    } | null;
    medicalRecord?: {
        diagnosis?: string;
    } | null;
    medicines?: {
        name: string;
        dosage: string;
        frequency: string;
        duration: string;
        instructions?: string;
    }[];
    advice?: string;
    validUntil?: Date | null;
    createdAt?: Date | null;
}

export async function getPatientPrescriptions(userId: string) {
    await connectDB();

    const patient = await PatientModel.findOne({ user: userId })
        .select("_id")
        .lean();

    if (!patient) {
        return {
            hasProfile: false,
            prescriptions: [],
        };
    }

    const prescriptions = await PrescriptionModel
        .find({ patient: patient._id })
        .sort({ createdAt: -1 })
        .populate({
            path: "doctor",
            select: "user",
            populate: {
                path: "user",
                select: "name",
                model: UserModel,
            },
            model: DoctorModel,
        })
        .populate({
            path: "medicalRecord",
            select: "diagnosis",
            model: MedicalRecordModel,
        })
        .lean();

    const prescriptionRecords =
        prescriptions as unknown as PatientPrescriptionRecord[];

    const formattedPrescriptions = prescriptionRecords.map(
        (prescription) => ({
            id: prescription._id.toString(),

            doctorName:
                prescription.doctor?.user?.name || "Unknown Doctor",

            diagnosis:
                prescription.medicalRecord?.diagnosis || "Not specified",

            medicines: (prescription.medicines ?? []).map((medicine) => ({
                name: medicine.name,
                dosage: medicine.dosage,
                frequency: medicine.frequency,
                duration: medicine.duration,
                instructions: medicine.instructions || "",
            })),

            advice: prescription.advice || "",

            validUntil: prescription.validUntil
                ? new Date(prescription.validUntil).toISOString()
                : null,

            createdAt: prescription.createdAt
                ? new Date(prescription.createdAt).toISOString()
                : null,
        })
    );

    return {
        hasProfile: true,
        prescriptions: formattedPrescriptions,
    };
}
