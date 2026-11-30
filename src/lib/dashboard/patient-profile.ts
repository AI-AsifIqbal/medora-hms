import "server-only"

import connectDB from "../mongodb"
import PatientModel from "@/models/Patient";
import UserModel from "@/models/User";

export async function getPatientProfile(userId: string) {
    await connectDB()

    const [patient, user] = await Promise.all([
        PatientModel
            .findOne({ user: userId })
            .select(
                "dob gender bloodGroup phone address emergencyContact createdAt"
            )
            .lean(),

        UserModel
            .findById(userId)
            .select("name email role isActive createdAt")
            .lean()
    ])

    if (!patient || !user || !user.isActive) {
        return null;
    }

    return {
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        dob: patient.dob instanceof Date
            ? patient.dob.toISOString()
            : patient.dob
                ? new Date(patient.dob as string).toISOString()
                : null,
        gender: patient.gender,
        bloodGroup: patient.bloodGroup,
        phone: patient.phone,
        address: patient.address || "",
        emergencyContact: {
            name: patient.emergencyContact?.name || "",
            phone: patient.emergencyContact?.phone || "",
            relationship: patient.emergencyContact?.relationship || ""
        },
        accountCreatedAt: user.createdAt
            ? new Date(user.createdAt).toISOString()
            : null
    }
}