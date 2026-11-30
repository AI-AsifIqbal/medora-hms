import mongoose, { Schema, Types } from "mongoose";

export interface Medicine {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
}

const MedicineSchema = new Schema<Medicine>({
    name: {
        type: String,
        required: [true, "Medicine name is required"],
        trim: true
    },
    dosage: {
        type: String,
        required: [true, "Dosage is required"],
        trim: true
    },
    frequency: {
        type: String,
        required: [true, "Frequency is required"],
        trim: true
    },
    duration: {
        type: String,
        required: [true, "Duration is required"],
        trim: true
    },
    instructions: {
        type: String,
        default: "",
        trim: true
    }
}, { _id: false });

export interface Prescription {
    patient: Types.ObjectId;
    doctor: Types.ObjectId;
    medicalRecord: Types.ObjectId;
    medicines: Medicine[];
    advice: string;
    validUntil: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
}

const PrescriptionSchema = new Schema<Prescription>({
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
    medicalRecord: {
        type: Schema.Types.ObjectId,
        ref: "MedicalRecord",
        required: [true, "Medical Record is required"]
    },
    medicines: {
        type: [MedicineSchema],
        required: true,
        validate: {
            validator: (value: Medicine[]) => value.length > 0,
            message: "At least one medicine is required",
        }
    },
    advice: {
        type: String,
        default: "",
        trim: true
    },
    validUntil: {
        type: Date,
        default: null
    }
}, { timestamps: true });

const PrescriptionModel = (mongoose.models.Prescription as mongoose.Model<Prescription>) || mongoose.model<Prescription>("Prescription", PrescriptionSchema);

export default PrescriptionModel;