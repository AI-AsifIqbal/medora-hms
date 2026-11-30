import mongoose, { Schema, Types } from "mongoose";

export interface AppointmentSlot {
    doctor: Types.ObjectId;
    appointment: Types.ObjectId;
    startAt: Date;
    endAt: Date;
    createdAt?: Date;
    updatedAt?: Date;
}

const AppointmentSlotSchema = new Schema<AppointmentSlot>({
    doctor: {
        type: Schema.Types.ObjectId,
        ref: "Doctor",
        required: true,
    },
    appointment: {
        type: Schema.Types.ObjectId,
        ref: "Appointment",
        required: true,
    },
    startAt: {
        type: Date,
        required: true,
    },
    endAt: {
        type: Date,
        required: true,
    },
}, { timestamps: true });

AppointmentSlotSchema.index(
    { doctor: 1, startAt: 1 },
    { unique: true, name: "unique_doctor_slot" }
);

AppointmentSlotSchema.pre("validate", function () {
    if (this.endAt <= this.startAt) {
        this.invalidate("endAt", "End time must be after start time.");
    }
});

const AppointmentSlotModel = mongoose.models.AppointmentSlot || mongoose.model<AppointmentSlot>("AppointmentSlot", AppointmentSlotSchema);

export default AppointmentSlotModel;
