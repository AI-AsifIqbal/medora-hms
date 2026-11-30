import mongoose, { Schema, Types } from "mongoose";

export type PaymentStatus =
    | "UNPAID"
    | "PARTIALLY_PAID"
    | "PAID"
    | "REFUNDED";

export type PaymentMethod =
    | "CASH"
    | "UPI"
    | "CARD"
    | "ONLINE"
    | "OTHER";

export interface BillItem {
    description: string;
    quantity: number;
    unitPrice: number;
}

const BillItemSchema = new Schema<BillItem>({
    description: {
        type: String,
        required: [true, "Item description is required"],
        trim: true
    },
    quantity: {
        type: Number,
        min: [1, "Quantity must be at least 1"],
        default: 1
    },
    unitPrice: {
        type: Number,
        min: [0, "Unit price cannot be negative"],
        required: [true, "Unit price is required"]
    }
}, { _id: false });

export interface Bill {
    patient: Types.ObjectId;
    appointment: Types.ObjectId;
    items: BillItem[];
    totalAmount: number;
    paymentStatus: PaymentStatus;
    paymentMethod: PaymentMethod;
    amountPaid: number;
    paidAt: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
}

const BillSchema = new Schema<Bill>({
    patient: {
        type: Schema.Types.ObjectId,
        ref: "Patient",
        required: [true, "Patient is required"]
    },
    appointment: {
        type: Schema.Types.ObjectId,
        ref: "Appointment",
        required: [true, "Appointment is required"]
    },
    items: {
        type: [BillItemSchema],
        required: true,
        validate: {
            validator: (value: BillItem[]) => value.length > 0,
            message: "At least one bill item is required",
        }
    },
    totalAmount: {
        type: Number,
        min: [0, "Total amount cannot be negative"],
        required: [true, "Total amount is required"],
    },
    paymentStatus: {
        type: String,
        enum: ["UNPAID", "PARTIALLY_PAID", "PAID", "REFUNDED"],
        default: "UNPAID",
    },
    paymentMethod: {
        type: String,
        enum: ["CASH", "UPI", "CARD", "ONLINE", "OTHER"],
        default: "OTHER",
    },
    amountPaid: {
        type: Number,
        min: [0, "Amount paid cannot be negative"],
        default: 0,
    },
    paidAt: {
        type: Date,
        default: null,
    }
}, { timestamps: true });

const BillModel = (mongoose.models.Bill as mongoose.Model<Bill>) || mongoose.model<Bill>("Bill", BillSchema);

export default BillModel;