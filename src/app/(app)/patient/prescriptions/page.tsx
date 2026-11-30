import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getCurrentUser } from "@/lib/current-user";
import { getPatientPrescriptions } from "@/lib/dashboard/patient-prescriptions";
import type { Medicine } from "@/models/Prescription";
import { CalendarDays, ClipboardList, Clock3, FileText, Info, Pill, Stethoscope } from "lucide-react";
import { redirect } from "next/navigation";
import { Key } from "react";


function formatDate(date: string | null) {
    if (!date) return "Not available"

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(date))
}

function getValidity(validUntil: string | null) {
    if (!validUntil) {
        return {
            label: "No expiry specified",
            variant: "secondary" as const,
        }
    }

    const expiryDate = new Date(validUntil);
    expiryDate.setHours(23, 59, 59, 999);

    if (expiryDate.getTime() < Date.now()) {
        return {
            label: "Expired",
            variant: "destructive" as const,
        }
    }

    return {
        label: "Valid",
        variant: "default" as const,
    }
}

export default async function PatientPrescriptionsPage() {
    const user = await getCurrentUser()

    if (!user || user.role !== "PATIENT") {
        redirect("/login")
    }

    const data = await getPatientPrescriptions(user.id)

    if (!data.hasProfile) {
        return (
            <div className="space-y-4">
                <h1 className="text-2xl font-bold tracking-tight">
                    My Prescriptions
                </h1>

                <Card>
                    <CardContent className="py-10 text-center">
                        <FileText className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                        <h2 className="font-semibold">
                            Patient profile not found
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Your patient profile is not available.
                            Please contact the administrator.
                        </p>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    My Prescriptions
                </h1>

                <p className="text-sm text-muted-foreground">
                    View your prescribed medicines and doctor&apos;s instructions.
                </p>
            </div>

            {/* Prescription Count */}
            <div className="grid gap-4 sm:grid-cols-2">
                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="rounded-lg bg-primary/10 p-3">
                            <Pill className="h-6 w-6 text-primary" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Prescriptions
                            </p>

                            <p className="text-2xl font-bold">
                                {data.prescriptions.length}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="rounded-lg bg-primary/10 p-3">
                            <ClipboardList className="h-6 w-6 text-primary" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Medicines
                            </p>

                            <p className="text-2xl font-bold">
                                {data.prescriptions.reduce((total, prescription) => total + prescription.medicines.length, 0)}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Prescription List */}
            {data.prescriptions.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <Pill className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                        <h2 className="font-semibold">
                            No prescriptions found
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Your prescriptions will appear here after your doctor issues them.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-5">
                    {data.prescriptions.map((prescription) => {
                        const validity = getValidity(prescription.validUntil)

                        return (
                            <Card key={prescription.id}>
                                <CardHeader>
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                        <div className="space-y-2">
                                            <CardTitle className="flex items-center gap-2 text-lg">
                                                <Pill className="h-5 w-5 text-primary" />
                                                Prescription
                                            </CardTitle>

                                            <CardDescription>
                                                Issued on{" "}
                                                {formatDate(prescription.createdAt)}
                                            </CardDescription>
                                        </div>

                                        <Badge variant={validity.variant}>
                                            {validity.label}
                                        </Badge>
                                    </div>

                                    <div className="grid gap-3 pt-3 text-sm sm:grid-cols-2">
                                        <div className="flex items-center gap-2">
                                            <Stethoscope className="h-4 w-4 text-muted-foreground" />

                                            <span className="text-muted-foreground">
                                                Doctor:
                                            </span>

                                            <span className="font-medium">
                                                {prescription.doctorName}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <CalendarDays className="h-4 w-4 text-muted-foreground" />

                                            <span className="text-muted-foreground">
                                                Valid until:
                                            </span>

                                            <span className="font-medium">
                                                {prescription.validUntil ? formatDate(prescription.validUntil) : "Not specified"}
                                            </span>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-5">
                                    {/* Diagnosis */}
                                    <div className="rounded-lg bg-muted/50 p-4">
                                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                            Diagnosis
                                        </p>

                                        <p className="text-sm font-medium">
                                            {prescription.diagnosis}
                                        </p>
                                    </div>

                                    {/* Medicines */}
                                    <div className="space-y-3">
                                        <h3 className="flex items-center gap-2 font-semibold">
                                            <Pill className="h-4 w-4 text-primary" />
                                            Prescribed Medicines
                                        </h3>

                                        <div className="space-y-3">
                                            {prescription.medicines.map(
                                                (medicine: Medicine, index: any) => (
                                                    <div
                                                        key={index}
                                                        className="rounded-lg border p-4"
                                                    >
                                                        <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                                            <h4 className="font-semibold">
                                                                {index + 1}.{" "}
                                                                {medicine.name}
                                                            </h4>

                                                            <Badge variant="outline">
                                                                {medicine.dosage}
                                                            </Badge>
                                                        </div>

                                                        <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                                                            <div>
                                                                <p className="text-muted-foreground">
                                                                    Frequency
                                                                </p>

                                                                <p className="font-medium">
                                                                    {medicine.frequency}
                                                                </p>
                                                            </div>

                                                            <div>
                                                                <p className="text-muted-foreground">
                                                                    Duration
                                                                </p>

                                                                <p className="font-medium">
                                                                    {medicine.duration}
                                                                </p>
                                                            </div>

                                                            <div>
                                                                <p className="text-muted-foreground">
                                                                    Dosage
                                                                </p>

                                                                <p className="font-medium">
                                                                    {medicine.dosage}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {medicine.instructions && (
                                                            <>
                                                                <Separator className="my-3" />

                                                                <div className="flex gap-2 text-sm">
                                                                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                                                                    <p>
                                                                        <span className="font-medium">
                                                                            Instructions:{" "}
                                                                        </span>

                                                                        {medicine.instructions}
                                                                    </p>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </div>

                                    {/* Doctor's Advice */}
                                    {prescription.advice && (
                                        <div className="space-y-2">
                                            <Separator />

                                            <h3 className="flex items-center gap-2 font-semibold">
                                                <Info className="h-4 w-4 text-primary" />
                                                Doctor&apos;s Advice
                                            </h3>

                                            <p className="whitespace-pre-wrap rounded-lg bg-muted/50 p-4 text-sm leading-6">
                                                {prescription.advice}
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Clock3 className="h-3.5 w-3.5" />
                                        Prescription date:{" "}
                                        {formatDate(prescription.createdAt)}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
