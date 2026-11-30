import mongoose, { Schema } from "mongoose";

export interface Department {
    name: string;
    description: string;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

const DepartmentSchema = new Schema<Department>({
    name: {
        type: String,
        required: [true, "Department name is required"],
        unique: true,
        trim: true
    },
    description: {
        type: String,
        default: "",
        trim: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true })

const DepartmentModel = (mongoose.models.Department as mongoose.Model<Department>) || mongoose.model<Department>("Department", DepartmentSchema);

export default DepartmentModel;