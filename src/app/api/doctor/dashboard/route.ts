import { requireRole } from "@/lib/auth-utils";
import { NextResponse } from "next/server";

export async function GET() {
    const result = await requireRole(["DOCTOR"])

    if (!result.authorized) {
        return result.response
    }

    return NextResponse.json({
        success: true,
        message: "Welcome to the Doctor Dashboard",
        user: result.user
    })
}