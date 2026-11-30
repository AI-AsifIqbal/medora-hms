import "server-only";

import UserModel, { type UserRole } from "@/models/User";
import { auth } from "@/auth";
import connectDB from "./mongodb";

interface CurrentUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
    const session = await auth()

    if (!session?.user?.id) {
        return null
    }

    await connectDB()

    const user = await UserModel.findById(session.user.id)
        .select("_id name email role isActive")
        .lean()

    if (!user || !user.isActive) {
        return null
    }

    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
    }
}