import "server-only";

import connectDB from "../mongodb";
import PatientModel from "@/models/Patient";
import BillModel from "@/models/Bill";
import AppointmentModel from "@/models/Appointment";

interface PatientBillRecord {
    _id: { toString(): string };
    items?: {
        description: string;
        quantity: number;
        unitPrice: number;
    }[];
    totalAmount: number;
    amountPaid: number;
    paymentStatus: string;
    paymentMethod: string;
    paidAt?: Date | null;
    createdAt?: Date | null;
    appointment?: {
        startAt?: Date | null;
    } | null;
}

export async function getPatientBills(userId: string) {
    await connectDB();

    const patient = await PatientModel.findOne({ user: userId })
        .select("_id")
        .lean();

    if (!patient) {
        return {
            hasProfile: false,
            bills: [],
        };
    }

    const bills = await BillModel
        .find({ patient: patient._id })
        .sort({ createdAt: -1 })
        .populate({
            path: "appointment",
            select: "startAt endAt status",
            model: AppointmentModel,
        })
        .lean();

    const billRecords = bills as unknown as PatientBillRecord[];

    const formattedBills = billRecords.map((bill) => ({
        id: bill._id.toString(),

        items: (bill.items ?? []).map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.quantity * item.unitPrice,
        })),

        totalAmount: bill.totalAmount,
        amountPaid: bill.amountPaid,
        balance: Math.max(0, bill.totalAmount - bill.amountPaid),
        paymentStatus: bill.paymentStatus,
        paymentMethod: bill.paymentMethod,

        paidAt: bill.paidAt
            ? new Date(bill.paidAt).toISOString()
            : null,

        appointmentDate: bill.appointment?.startAt
            ? new Date(bill.appointment.startAt).toISOString()
            : null,

        createdAt: bill.createdAt
            ? new Date(bill.createdAt).toISOString()
            : null,
    }));

    return {
        hasProfile: true,
        bills: formattedBills,
    };
}
