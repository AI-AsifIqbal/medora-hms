import { getCurrentUser } from "@/lib/current-user";
import type { UserRole } from "@/models/User";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import DashboardShell from "../dashboard/DashboardShell";

interface RoleGuardProps {
    allowedRole: UserRole;
    children: ReactNode;
}

async function RoleGuard({ allowedRole, children }: RoleGuardProps) {
    const user = await getCurrentUser()

    if (!user) {
        redirect("/login?error=AccountUnavailable")
    }

    if (user.role !== allowedRole) {
        redirect("/dashboard")
    }

    return (
        <DashboardShell role={user.role} userName={user.name}>
            {children}
        </DashboardShell>
    )
}

export default RoleGuard