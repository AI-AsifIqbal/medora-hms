import { requireRole } from "@/lib/auth-utils";
import { NextResponse } from "next/server";

export async function GET() {
    const result = await requireRole(["ADMIN","RECEPTIONIST"])

    if (!result.authorized) {
        return result.response
    }

    return NextResponse.json({
        success: true,
        message: "You can manage hospital appointments",
        user: result.user
    })
}