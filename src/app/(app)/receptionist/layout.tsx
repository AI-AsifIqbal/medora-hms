import RoleGuard from "@/components/auth/RoleGuard";
import type { ReactNode } from "react";

export default function ReceptionistLayout({children}: {children: ReactNode}) {
    return (
        <RoleGuard allowedRole="RECEPTIONIST">
            {children}
        </RoleGuard>
    )
}
