"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { patientRegisterSchema } from "@/lib/validations/auth";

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
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

type FormInput = z.input<typeof patientRegisterSchema>;
type FormOutput = z.output<typeof patientRegisterSchema>;

function PatientRegisterForm() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<FormInput, unknown, FormOutput>({
        resolver: zodResolver(patientRegisterSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            gender: "UNDISCLOSED",
            bloodGroup: "UNKNOWN",
            address: "",
            phone: "",
            emergencyContact: {
                name: "",
                phone: "",
                relationship: "",
            },
        },
    });

    const onSubmit = async (data: FormOutput) => {
        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                toast.error("Registration failed", {
                    description: result.message || "Please check your details and try again.",
                });
                return;
            }

            toast.success("Registration successful!", {
                description: "Your Medora patient account has been created.",
            });

            router.push("/login?registered=true");
        } catch {
            toast.error("Something went wrong", {
                description: "Unable to connect to the server. Please try again.",
            });
        }
    };

    return (
        <Card className="w-full max-w-3xl shadow-lg">
            <CardHeader className="space-y-2 text-center">
                <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground">
                    M
                </div>

                <CardTitle className="text-2xl font-bold sm:text-3xl">
                    Create Your Account
                </CardTitle>

                <CardDescription className="text-sm">
                    Register with Medora to access healthcare services and manage
                    your appointments.
                </CardDescription>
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
                    className="space-y-7"
                >

                    {/* Personal Information */}
                    <section className="space-y-4">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Personal Information
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Enter your basic personal details.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name *</Label>
                            <Input
                                id="name"
                                placeholder="Enter your full name"
                                autoComplete="name"
                                {...register("name")}
                            />
                            {errors.name && (
                                <p className="text-sm text-destructive">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="dob">Date of Birth *</Label>
                                <Input
                                    id="dob"
                                    type="date"
                                    {...register("dob")}
                                />
                                {errors.dob && (
                                    <p className="text-sm text-destructive">
                                        {errors.dob.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label>Gender *</Label>
                                <Controller
                                    name="gender"
                                    control={control}
                                    render={({ field }) => (
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Select gender" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="MALE">Male</SelectItem>
                                                <SelectItem value="FEMALE">Female</SelectItem>
                                                <SelectItem value="OTHER">Other</SelectItem>
                                                <SelectItem value="UNDISCLOSED">
                                                    Prefer not to say
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                                {errors.gender && (
                                    <p className="text-sm text-destructive">
                                        {errors.gender.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Blood Group</Label>
                                <Controller
                                    name="bloodGroup"
                                    control={control}
                                    render={({ field }) => (
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Select blood group" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="UNKNOWN">
                                                    Not specified
                                                </SelectItem>
                                                {[
                                                    "A+", "A-", "B+", "B-",
                                                    "O+", "O-", "AB+", "AB-",
                                                ].map((group) => (
                                                    <SelectItem key={group} value={group}>
                                                        {group}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number *</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    placeholder="Enter phone number"
                                    autoComplete="tel"
                                    {...register("phone")}
                                />
                                {errors.phone && (
                                    <p className="text-sm text-destructive">
                                        {errors.phone.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address">Address</Label>
                            <Textarea
                                id="address"
                                placeholder="Enter your full address"
                                rows={3}
                                {...register("address")}
                            />
                            {errors.address && (
                                <p className="text-sm text-destructive">
                                    {errors.address.message}
                                </p>
                            )}
                        </div>
                    </section>

                    <Separator />

                    {/* Account Information */}
                    <section className="space-y-4">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Account Information
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Create your Medora login credentials.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address *</Label>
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


                        <div className="space-y-2">
                            <Label htmlFor="password">Password *</Label>

                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    className="pr-11"
                                    {...register("password")}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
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

                            {/* <p className="text-xs text-muted-foreground">
                                Password must contain at least 8 characters.
                            </p> */}
                        </div>
                    </section>

                    <Separator />

                    {/* Emergency Contact */}
                    <section className="space-y-4">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Emergency Contact
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Optional details of someone to contact in an emergency.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="emergencyName">Contact Person Name</Label>
                            <Input
                                id="emergencyName"
                                placeholder="Enter contact person's name"
                                {...register("emergencyContact.name")}
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="emergencyPhone">Contact Phone</Label>
                                <Input
                                    id="emergencyPhone"
                                    type="tel"
                                    placeholder="Enter phone number"
                                    {...register("emergencyContact.phone")}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="relationship">Relationship</Label>
                                <Input
                                    id="relationship"
                                    placeholder="e.g. Father, Mother"
                                    {...register("emergencyContact.relationship")}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Submit */}
                    <div className="space-y-4">
                        <Button
                            type="submit"
                            className="w-full"
                            size="lg"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Creating Account..." : "Create Account"}
                        </Button>

                        <p className="text-center text-sm text-muted-foreground">
                            Already have an account?{" "}
                            <Link
                                href="/login"
                                className="font-medium text-primary hover:underline"
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

export default PatientRegisterForm