import mongoose, { Schema } from "mongoose";

export type UserRole =
    | "ADMIN"
    | "DOCTOR"
    | "RECEPTIONIST"
    | "PATIENT";

export interface User {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

const UserSchema = new Schema<User>({
    name: {
        type: String,
        required: [true, "Full name is required"],
        trim: true,
        minlength: [2, "Name must be at least 2 characters"],
        maxlength: [100, "Name cannot exceed 100 characters"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Please use a valid email address",
        ]
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        select: false
    },
    role: {
        type: String,
        enum: ["ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"],
        default: "PATIENT",
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
}, { timestamps: true });

const UserModel = (mongoose.models.User as mongoose.Model<User>) || mongoose.model<User>("User", UserSchema);

export default UserModel;