import mongoose, { Schema, Types } from "mongoose";

export interface MedicalRecord {
    patient: Types.ObjectId;
    doctor: Types.ObjectId;
    appointment: Types.ObjectId;
    diagnosis: string;
    symptoms: string[];
    treatment: string;
    notes: string;
    followUpDate: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
}

const MedicalRecordSchema = new Schema<MedicalRecord>({
    patient: {
        type: Schema.Types.ObjectId,
        ref: "Patient",
        required: [true, "Patient is required"]
    },
    doctor: {
        type: Schema.Types.ObjectId,
        ref: "Doctor",
        required: [true, "Doctor is required"]
    },
    appointment: {
        type: Schema.Types.ObjectId,
        ref: "Appointment",
        required: [true, "Appointment is required"]
    },
    diagnosis: {
        type: String,
        required: [true, "Diagnosis is required"],
        trim: true
    },
    symptoms: {
        type: [String],
        default: []
    },
    treatment: {
        type: String,
        default: "",
        trim: true
    },
    notes: {
        type: String,
        default: "",
        trim: true
    },
    followUpDate: {
        type: Date,
        default: null
    }
}, { timestamps: true });

MedicalRecordSchema.index({ patient: 1, createdAt: -1 })

const MedicalRecordModel = (mongoose.models.MedicalRecord as mongoose.Model<MedicalRecord>) || mongoose.model<MedicalRecord>("MedicalRecord", MedicalRecordSchema);

export default MedicalRecordModel;