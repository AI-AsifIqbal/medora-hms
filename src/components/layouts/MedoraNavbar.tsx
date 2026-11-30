import { auth } from "@/auth";
import type { UserRole } from "@/models/User";
import { LayoutDashboard, LogIn, UserPlus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "../ui/button";
import LogoutButton from "../auth/LogoutButton";

const roleLabels: Record<UserRole, string> = {
    ADMIN: "Administrator",
    DOCTOR: "Doctor",
    RECEPTIONIST: "Receptionist",
    PATIENT: "Patient",
};

async function MedoraNavbar() {
    const session = await auth()
    const user = session?.user
    const role = user?.role

    const dashboardUrl = role ? "/dashboard" : null;

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                {/* Brand */}
                <Link href='/' className="flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-xl border-2 shadow-sm">
                        {/* <Activity className="size-5" /> */}
                        <Image
                            src="/favicon.ico"
                            alt="Medora Logo"
                            width={20}
                            height={20}
                            className="size-5 object-contain"
                        />
                    </div>

                    <div className="flex flex-col">
                        <span className="text-xl font-bold tracking-tight">
                            Medora
                        </span>
                        <span className="-mt-1 text-[10px] tracking-wider text-muted-foreground">
                            HEALTHCARE MANAGEMENT
                        </span>
                    </div>
                </Link>

                {/* Navigation */}
                <nav className="flex items-center gap-2">
                    {user && dashboardUrl && role ? (
                        <>
                            {/* Dashboard link */}
                            <Button
                                variant="ghost"
                                size="sm"
                                render={<Link href={dashboardUrl} />}
                                nativeButton={false}
                            >
                                <LayoutDashboard className="mr-2 size-4" />
                                <span className="hidden sm:inline">
                                    Dashboard
                                </span>
                            </Button>

                            {/* User information */}
                            <div className="hidden items-center gap-2 border-l pl-3 sm:flex">
                                <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                    {(user.name || "U").charAt(0).toUpperCase()}
                                </div>

                                <div className="flex flex-col">
                                    <span className="max-w-32 truncate text-sm font-medium">
                                        {user.name || "User"}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {roleLabels[role]}
                                    </span>
                                </div>
                            </div>

                            {/* Logout */}
                            <LogoutButton variant="outline" className="ml-1" />
                        </>
                    ) : user ? (
                        <LogoutButton variant="outline" />
                    ) : (
                        <>
                            <Button
                                variant="ghost"
                                size="sm"
                                render={<Link href="/login" />}
                                nativeButton={false}
                            >
                                <LogIn className="mr-2 size-4" />
                                Login
                            </Button>

                            <Button
                                size="sm"
                                render={<Link href="/register" />}
                                nativeButton={false}
                            >
                                <UserPlus className="mr-2 size-4" />
                                Register
                            </Button>
                        </>
                    )}
                </nav>
            </div>
        </header>
    )
}

export default MedoraNavbar