import { getCurrentUser } from "@/lib/current-user";
import { redirect } from "next/navigation";

const dashboardRoutes = {
    ADMIN: "/admin/dashboard",
    DOCTOR: "/doctor/dashboard",
    RECEPTIONIST: "/receptionist/dashboard",
    PATIENT: "/patient/dashboard",
} as const;

export default async function DashboardRedirectPage() {
    const user = await getCurrentUser()

    if (!user) {
        redirect("/login?error=AccountUnavailable")
    }

    redirect(dashboardRoutes[user.role])
}
