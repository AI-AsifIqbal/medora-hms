import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getCurrentUser } from "@/lib/current-user"
import { getPatientProfile } from "@/lib/dashboard/patient-profile";
import { CalendarDays, Droplet, Mail, MapPin, Phone, ShieldCheck, UserRound, Users } from "lucide-react";
import { redirect } from "next/navigation";
import { type ElementType } from "react";

function calculateAge(dob: string | null) {
    if (!dob) {
        return "Not provided"
    }

    const birthDate = new Date(dob)
    const today = new Date()

    let age = today.getFullYear() - birthDate.getFullYear()

    const hasBirthdayPassed = today.getMonth() > birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate())

    if (!hasBirthdayPassed) {
        age--;
    }

    return `${age} years`
}

function formatDate(date: string | null) {
    if (!date) {
        return "Not provided"
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata"
    }).format(new Date(date))
}

function formatGender(gender: string) {
    const labels: Record<string, string> = {
        MALE: "Male",
        FEMALE: "Female",
        OTHER: "Other",
        UNDISCLOSED: "Undisclosed"
    }

    return labels[gender] || gender
}

function InfoItem({
    icon: Icon,
    label,
    value
}: {
    icon: ElementType;
    label: string;
    value?: string | null;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="rounded-md bg-muted p-2">
                <Icon className="size-4 text-muted-foreground" />
            </div>

            <div className="min-w-0 space-y-1">
                <p className="text-sm text-muted-foreground">
                    {label}
                </p>
                <p className="wrap-break-word text-sm font-medium">
                    {value?.trim() || "Not provided"}
                </p>
            </div>
        </div>
    )
}

export default async function PatientProfilePage() {
    const currentUser = await getCurrentUser()

    if (!currentUser) {
        redirect("/login?error=AccountUnavailable");
    }

    if (currentUser.role !== "PATIENT") {
        redirect("/dashboard");
    }

    const profile = await getPatientProfile(currentUser.id)

    if (!profile) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        My Profile
                    </h1>
                    <p className="text-muted-foreground">
                        View your personal information.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            Profile not found
                        </CardTitle>
                        <CardDescription>
                            We could not find your patient profile. Please contact the hospital administrator.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    const emergencyContact = profile.emergencyContact;

    return (
        <div className="space-y-8">
            {/* Page heading */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    My Profile
                </h1>
                <p className="text-muted-foreground">
                    View your personal, medical and contact information.
                </p>
            </div>

            {/* Profile header */}
            <Card>
                <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary/10">
                            <UserRound className="size-8 text-primary" />
                        </div>

                        <div className="min-w-0 space-y-1">
                            <h2 className="text-xl font-semibold">
                                {profile.name}
                            </h2>

                            <p className="break-all text-sm text-muted-foreground">
                                {profile.email}
                            </p>

                            <Badge variant="secondary">Patient</Badge>
                        </div>
                    </div>

                    <Badge variant={profile.isActive ? "default" : "destructive"}>
                        {profile.isActive ? "Active Account" : "Inactive Account"}
                    </Badge>
                </CardContent>
            </Card>

            {/* Personal information */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Personal Information
                    </CardTitle>
                    <CardDescription>
                        Your basic registered information.
                    </CardDescription>
                </CardHeader>

                <CardContent className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoItem
                        icon={UserRound}
                        label="Full Name"
                        value={profile.name}
                    />

                    <InfoItem
                        icon={Mail}
                        label="Email Address"
                        value={profile.email}
                    />

                    <InfoItem
                        icon={CalendarDays}
                        label="Date of Birth"
                        value={formatDate(profile.dob)}
                    />

                    <InfoItem
                        icon={CalendarDays}
                        label="Age"
                        value={calculateAge(profile.dob)}
                    />

                    <InfoItem
                        icon={UserRound}
                        label="Gender"
                        value={formatGender(profile.gender)}
                    />

                    <InfoItem
                        icon={ShieldCheck}
                        label="Account Role"
                        value="Patient"
                    />
                </CardContent>
            </Card>

            {/* Medical information */}
            <Card>
                <CardHeader>
                    <CardTitle>Medical Information</CardTitle>
                    <CardDescription>
                        Your basic medical details.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <InfoItem
                        icon={Droplet}
                        label="Blood Group"
                        value={profile.bloodGroup === "UNKNOWN" ? "Not provided" : profile.bloodGroup}
                    />
                </CardContent>
            </Card>

            {/* Contact information */}
            <Card>
                <CardHeader>
                    <CardTitle>Contact Information</CardTitle>
                    <CardDescription>
                        Your registered contact details.
                    </CardDescription>
                </CardHeader>

                <CardContent className="grid gap-6 sm:grid-cols-2">
                    <InfoItem
                        icon={Phone}
                        label="Phone Number"
                        value={profile.phone}
                    />

                    <InfoItem
                        icon={MapPin}
                        label="Address"
                        value={profile.address}
                    />
                </CardContent>
            </Card>

            {/* Emergency contact */}
            <Card>
                <CardHeader>
                    <CardTitle>Emergency Contact</CardTitle>
                    <CardDescription>
                        Person to contact in case of an emergency.
                    </CardDescription>
                </CardHeader>

                <CardContent className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoItem
                        icon={Users}
                        label="Contact Name"
                        value={emergencyContact.name}
                    />

                    <InfoItem
                        icon={Phone}
                        label="Contact Number"
                        value={emergencyContact.phone}
                    />

                    <InfoItem
                        icon={UserRound}
                        label="Relationship"
                        value={emergencyContact.relationship}
                    />
                </CardContent>
            </Card>

            {/* Account information */}
            <Card>
                <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                    <CardDescription>
                        Information about your Medora account.
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-muted-foreground">
                            Account Status
                        </span>
                        <Badge variant={profile.isActive ? "default" : "destructive"}>
                            {profile.isActive ? "Active" : "Inactive"}
                        </Badge>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-muted-foreground">
                            Account Created
                        </span>
                        <span className="text-right font-medium">
                            {formatDate(profile.accountCreatedAt)}
                        </span>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
