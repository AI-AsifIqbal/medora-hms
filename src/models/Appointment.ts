import mongoose, { Schema, Types } from "mongoose";

export type AppointmentStatus =
    | "PENDING"
    | "CONFIRMED"
    | "REJECTED"
    | "RESCHEDULE_REQUESTED"
    | "CANCELLED"
    | "COMPLETED";

export interface Appointment {
    patient: Types.ObjectId;
    doctor: Types.ObjectId;
    department: Types.ObjectId;
    startAt: Date;
    endAt: Date;
    status: AppointmentStatus;
    reason: string;
    notes: string;
    createdAt?: Date;
    updatedAt?: Date;
    requestedStartAt?: Date;
    requestedEndAt?: Date;
    rescheduleReason?: string;
}

const AppointmentSchema = new Schema<Appointment>({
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
    department: {
        type: Schema.Types.ObjectId,
        ref: "Department",
        required: [true, "Department is required"]
    },
    startAt: {
        type: Date,
        required: [true, "Appointment start time is required"]
    },
    endAt: {
        type: Date,
        required: [true, "Appointment end time is required"]
    },
    status: {
        type: String,
        enum: ["PENDING", "CONFIRMED", "REJECTED", "RESCHEDULE_REQUESTED", "CANCELLED", "COMPLETED"],
        default: "PENDING",
        required: true
    },
    reason: {
        type: String,
        default: "",
        trim: true
    },
    notes: {
        type: String,
        default: "",
        trim: true
    },
    requestedStartAt: {
        type: Date,
        default: null
    },
    requestedEndAt: {
        type: Date,
        default: null
    },
    rescheduleReason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: null
    }
}, { timestamps: true });

AppointmentSchema.pre("validate", function () {
    if (
        this.startAt &&
        this.endAt &&
        this.endAt <= this.startAt
    ) {
        this.invalidate(
            "endAt",
            "Appointment end time must be after start time"
        );
    }
});

AppointmentSchema.index({ doctor: 1, startAt: 1 })

const AppointmentModel = (mongoose.models.Appointment as mongoose.Model<Appointment>) || mongoose.model<Appointment>("Appointment", AppointmentSchema);

export default AppointmentModel;