import "server-only";

import { auth } from "@/auth";
import UserModel, { UserRole } from "@/models/User";
import { NextResponse } from "next/server";
import connectDB from "./mongodb";

export async function requireAuth() {
    const session = await auth();

    if (!session?.user?.id) {
        return {
            authorized: false as const,
            response: NextResponse.json({
                success: false,
                message: "Authentication required"
            }, { status: 401 })
        }
    }

    await connectDB()

    const user = await UserModel.findById(session.user.id)
        .select("_id name email role isActive")
        .lean()

    if (!user || !user.isActive) {
        return {
            authorized: false as const,
            response: NextResponse.json({
                success: false,
                message: "Your account is unavailable"
            }, { status: 401 })
        }
    }

    return {
        authorized: true as const,
        user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        }
    }
}

export async function requireRole(allowedRoles: UserRole[]) {
    const result = await requireAuth()

    if (!result.authorized) {
        return result
    }

    if (!allowedRoles.includes(result.user.role)) {
        return {
            authorized: false as const,
            response: NextResponse.json({
                success: false,
                message: "You do not have permission to perform this action"
            }, { status: 403 })
        }
    }

    return result
}