import mongoose, { Schema, Types } from "mongoose";

export type PatientGender =
    | "MALE"
    | "FEMALE"
    | "OTHER"
    | "UNDISCLOSED";

export type BloodGroup =
    | "O+"
    | "O-"
    | "A+"
    | "A-"
    | "B+"
    | "B-"
    | "AB+"
    | "AB-"
    | "UNKNOWN";

export interface EmergencyContact {
    name: string;
    phone: string;
    relationship: string;
}

export interface Patient {
    user: Types.ObjectId;
    dob: Date;
    gender: PatientGender;
    bloodGroup: BloodGroup;
    phone: string;
    address: string;
    emergencyContact: EmergencyContact;
    createdAt?: Date;
    updatedAt?: Date;
}

const PatientSchema = new Schema<Patient>({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User reference is required"],
        unique: true
    },
    dob: {
        type: Date,
        required: [true, "DOB is required"]
    },
    gender: {
        type: String,
        enum: ["MALE", "FEMALE", "OTHER", "UNDISCLOSED"],
        required: [true, "Gender is required"]
    },
    bloodGroup: {
        type: String,
        enum: ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-", "UNKNOWN"],
        default: "UNKNOWN",
        required: true
    },
    phone: {
        type: String,
        required: [true, "Mobile number is required"],
        trim: true
    },
    address: {
        type: String,
        default: "",
        trim: true
    },
    emergencyContact: {
        name: {
            type: String,
            default: "",
            trim: true
        },
        phone: {
            type: String,
            default: "",
            trim: true
        },
        relationship: {
            type: String,
            default: "",
            trim: true
        }
    }
}, { timestamps: true });

const PatientModel = (mongoose.models.Patient as mongoose.Model<Patient>) || mongoose.model<Patient>("Patient", PatientSchema);

export default PatientModel;