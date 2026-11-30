import mongoose, { Schema, Types } from "mongoose";

export type AvailableDay =
    | "MONDAY"
    | "TUESDAY"
    | "WEDNESDAY"
    | "THURSDAY"
    | "FRIDAY"
    | "SATURDAY"
    | "SUNDAY";

export interface WeeklySchedule {
    day: AvailableDay;
    startTime: string;
    endTime: string;
    slotDurationMinutes: number;
}

export interface Doctor {
    user: Types.ObjectId;
    department: Types.ObjectId;
    specialization: string;
    qualification: string;
    experienceYears: number;
    consultationFee: number;
    availableDays: AvailableDay[];
    weeklySchedule: WeeklySchedule[];
    isAvailable: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

const WeeklyScheduleSchema = new Schema<WeeklySchedule>(
    {
        day: {
            type: String,
            enum: [
                "MONDAY",
                "TUESDAY",
                "WEDNESDAY",
                "THURSDAY",
                "FRIDAY",
                "SATURDAY",
                "SUNDAY"
            ],
            required: true
        },
        startTime: {
            type: String,
            required: true,
            match: [
                /^(?:[01]\d|2[0-3]):[0-5]\d$/,
                "Invalid start time. Use HH:mm format."
            ]
        },
        endTime: {
            type: String,
            required: true,
            match: [
                /^(?:[01]\d|2[0-3]):[0-5]\d$/,
                "Invalid end time. Use HH:mm format."
            ]
        },
        slotDurationMinutes: {
            type: Number,
            required: true,
            min: 10,
            max: 240,
            validate: {
                validator: Number.isInteger,
                message: "Slot duration must be a whole number."
            }
        }
    },
    { _id: false }
);

// Validate that the doctor's working hours are valid.
WeeklyScheduleSchema.pre("validate", function () {
    if (
        this.startTime &&
        this.endTime &&
        this.endTime <= this.startTime
    ) {
        this.invalidate(
            "endTime",
            "End time must be later than start time."
        );
    }
});

const DoctorSchema = new Schema<Doctor>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User reference is required"],
            unique: true
        },
        department: {
            type: Schema.Types.ObjectId,
            ref: "Department",
            required: [true, "Department is required"]
        },
        specialization: {
            type: String,
            required: [true, "Specialization is required"],
            trim: true
        },
        qualification: {
            type: String,
            required: [true, "Qualification is required"],
            trim: true
        },
        experienceYears: {
            type: Number,
            min: [0, "Experience cannot be negative"],
            default: 0
        },
        consultationFee: {
            type: Number,
            min: [0, "Consultation fee cannot be negative"],
            required: [true, "Consultation fee is required"]
        },
        availableDays: {
            type: [String],
            enum: [
                "MONDAY",
                "TUESDAY",
                "WEDNESDAY",
                "THURSDAY",
                "FRIDAY",
                "SATURDAY",
                "SUNDAY"
            ],
            default: []
        },
        weeklySchedule: {
            type: [WeeklyScheduleSchema],
            default: [],
            validate: {
                validator: (schedule: WeeklySchedule[]) => {
                    const days = schedule.map((item) => item.day);
                    return new Set(days).size === days.length;
                },
                message: "A doctor cannot have duplicate schedules for the same day."
            }
        },
        isAvailable: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

const DoctorModel =
    (mongoose.models.Doctor as mongoose.Model<Doctor>) ||
    mongoose.model<Doctor>("Doctor", DoctorSchema);

export default DoctorModel;
