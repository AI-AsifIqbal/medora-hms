"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { LogOut, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface LogoutButtonProps {
    variant?: "default" | "outline" | "ghost" | "secondary";
    showIcon?: boolean;
    className?: string;
}

function LogoutButton({
    variant = "ghost",
    showIcon = true,
    className,
}: LogoutButtonProps) {
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        if (isLoggingOut) return;

        setIsLoggingOut(true);

        try {
            await signOut({
                redirect: false,
                redirectTo: "/login",
            });

            toast.success("Logged out successfully", {
                description: "You have safely signed out of Medora.",
            });

            router.replace("/login");
            router.refresh();
        } catch {
            toast.error("Logout failed", {
                description: "Unable to log out. Please try again.",
            });

            setIsLoggingOut(false);
        }
    };

    return (
        <Button
            type="button"
            variant={variant}
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={className}
        >
            {isLoggingOut ? (
                <Loader2 className="size-4 animate-spin" />
            ) : (
                showIcon && <LogOut className="size-4" />
            )}

            {isLoggingOut ? "Logging out..." : "Logout"}
        </Button>
    );
}


export default LogoutButton;