"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { loginSchema } from "@/lib/validations/auth";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginFormData = z.infer<typeof loginSchema>;

const dashboardRoutes = {
    ADMIN: "/admin/dashboard",
    DOCTOR: "/doctor/dashboard",
    RECEPTIONIST: "/receptionist/dashboard",
    PATIENT: "/patient/dashboard",
} as const;

function LoginForm() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = async (data: LoginFormData) => {
        try {
            const result = await signIn("credentials", {
                email: data.email,
                password: data.password,
                redirect: false,
            });

            if (!result || result.error) {
                toast.error("Login failed", {
                    description: "Invalid email or password. Please try again.",
                });
                return;
            }

            // Fetch the authenticated session to identify the user's role.
            const sessionResponse = await fetch("/api/auth/session", {
                cache: "no-store",
            });

            if (!sessionResponse.ok) {
                toast.error("Unable to retrieve your session", {
                    description: "Please try logging in again.",
                });
                return;
            }

            const session = await sessionResponse.json();

            const role = session?.user?.role as | keyof typeof dashboardRoutes | undefined;

            if (!role || !(role in dashboardRoutes)) {
                toast.error("Access denied", {
                    description: "Your account does not have a valid role.",
                });
                return;
            }

            toast.success("Login successful", {
                description: `Welcome to Medora, ${session.user.name || "User"}!`,
            });

            router.replace("/dashboard");
            router.refresh();
        } catch {
            toast.error("Something went wrong", {
                description: "Unable to log in. Please try again.",
            });
        }
    };

    return (
        <Card className="w-full max-w-md border-border/70 shadow-xl shadow-black/5">
            <CardHeader className="space-y-3 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground shadow-md">
                    M
                </div>

                <div className="space-y-1">
                    <CardTitle className="text-2xl font-bold tracking-tight">
                        Welcome Back
                    </CardTitle>

                    <CardDescription>
                        Sign in to your Medora account to continue.
                    </CardDescription>
                </div>
            </CardHeader>

            <CardContent>
                <form
                    onSubmit={handleSubmit(
                        onSubmit,
                        () => {
                            toast.error("Invalid form details", {
                                description: "Please correct the highlighted fields.",
                            });
                        }
                    )}
                    className="space-y-5"
                >
                    {/* Email */}
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>

                        <Input
                            id="email"
                            type="email"
                            placeholder="example@email.com"
                            autoComplete="email"
                            {...register("email")}
                        />

                        {errors.email && (
                            <p className="text-sm text-destructive">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    {/* Password */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password">Password</Label>
                        </div>

                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                className="pr-11"
                                {...register("password")}
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
                                aria-label={
                                    showPassword ? "Hide password" : "Show password"
                                }
                                aria-pressed={showPassword}
                            >
                                {showPassword ? (
                                    <EyeOff className="size-4" />
                                ) : (
                                    <Eye className="size-4" />
                                )}
                            </button>
                        </div>

                        {errors.password && (
                            <p className="text-sm text-destructive">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    {/* Submit */}
                    <Button
                        type="submit"
                        className="w-full"
                        size="lg"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 size-4 animate-spin" />
                                Signing in...
                            </>
                        ) : (
                            "Sign In"
                        )}
                    </Button>

                    {/* Registration link */}
                    <p className="text-center text-sm text-muted-foreground">
                        Don&apos;t have an account?{" "}
                        <Link
                            href="/register"
                            className="font-semibold text-primary hover:underline"
                        >
                            Create an account
                        </Link>
                    </p>

                    {/* Security note */}
                    <div className="flex items-center justify-center gap-2 border-t pt-4 text-xs text-muted-foreground">
                        <ShieldCheck className="size-4" />
                        Secure authentication powered by Medora
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

export default LoginForm