import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getCurrentUser } from "@/lib/current-user"
import { getPatientMedicalRecords } from "@/lib/dashboard/patient-medical-records";
import { Activity, CalendarClock, CalendarDays, ClipboardList, FileText, HeartPulse, Info, Stethoscope, UserRound } from "lucide-react";
import { redirect } from "next/navigation";


function formatDate(date: string | null) {
    if (!date) {
        return "Not available"
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(new Date(date))
}

export default async function PatientMedicalRecordsPage() {
    const user = await getCurrentUser()

    if (!user || user.role !== "PATIENT") {
        redirect("/login")
    }

    const data = await getPatientMedicalRecords(user.id)

    if (!data.hasProfile) {
        return (
            <div className="space-y-4">
                <h1 className="text-2xl font-bold tracking-tight">
                    My Medical Records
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

    const totalRecords = data.records.length
    const recordsWithFollowUp = data.records.filter((record) => record.followUpDate).length

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    My Medical Records
                </h1>

                <p className="text-sm text-muted-foreground">
                    View your diagnosis, treatment history and doctor&apos;s notes.
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="rounded-lg bg-primary/10 p-3">
                            <ClipboardList className="h-6 w-6 text-primary" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Medical Records
                            </p>

                            <p className="text-2xl font-bold">
                                {totalRecords}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="rounded-lg bg-primary/10 p-3">
                            <CalendarClock className="h-6 w-6 text-primary" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Records with Follow-up
                            </p>

                            <p className="text-2xl font-bold">
                                {recordsWithFollowUp}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Medical Records */}
            {data.records.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <HeartPulse className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                        <h2 className="font-semibold">
                            No medical records found
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Your medical records will appear here after
                            your doctor creates them.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-5">
                    {data.records.map((record) => (
                        <Card key={record.id}>
                            <CardHeader>
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                    <div className="space-y-2">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <Activity className="h-5 w-5 text-primary" />
                                            Medical Record
                                        </CardTitle>

                                        <CardDescription>
                                            Record created on{" "}
                                            {formatDate(record.createdAt)}
                                        </CardDescription>
                                    </div>

                                    <Badge variant="secondary">
                                        Medical History
                                    </Badge>
                                </div>

                                <div className="grid gap-3 pt-3 text-sm sm:grid-cols-2">
                                    <div className="flex items-center gap-2">
                                        <Stethoscope className="h-4 w-4 text-muted-foreground" />

                                        <span className="text-muted-foreground">
                                            Doctor:
                                        </span>

                                        <span className="font-medium">
                                            {record.doctorName}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <CalendarDays className="h-4 w-4 text-muted-foreground" />

                                        <span className="text-muted-foreground">
                                            Appointment:
                                        </span>

                                        <span className="font-medium">
                                            {formatDate(record.appointmentDate)}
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

                                    <p className="font-semibold">
                                        {record.diagnosis}
                                    </p>
                                </div>

                                {/* Symptoms */}
                                {record.symptoms && (
                                    <div className="space-y-2">
                                        <h3 className="flex items-center gap-2 font-semibold">
                                            <Activity className="h-4 w-4 text-primary" />
                                            Symptoms
                                        </h3>

                                        <p className="whitespace-pre-wrap rounded-lg border p-4 text-sm leading-6">
                                            {record.symptoms}
                                        </p>
                                    </div>
                                )}

                                {/* Treatment */}
                                {record.treatment && (
                                    <div className="space-y-2">
                                        <h3 className="flex items-center gap-2 font-semibold">
                                            <HeartPulse className="h-4 w-4 text-primary" />
                                            Treatment
                                        </h3>

                                        <p className="whitespace-pre-wrap rounded-lg border p-4 text-sm leading-6">
                                            {record.treatment}
                                        </p>
                                    </div>
                                )}

                                {/* Doctor's Notes */}
                                {record.notes && (
                                    <div className="space-y-2">
                                        <h3 className="flex items-center gap-2 font-semibold">
                                            <Info className="h-4 w-4 text-primary" />
                                            Doctor&apos;s Notes
                                        </h3>

                                        <p className="whitespace-pre-wrap rounded-lg bg-muted/50 p-4 text-sm leading-6">
                                            {record.notes}
                                        </p>
                                    </div>
                                )}

                                {/* Follow-up */}
                                {record.followUpDate && (
                                    <>
                                        <Separator />

                                        <div className="flex flex-wrap items-center gap-2 text-sm">
                                            <CalendarClock className="h-4 w-4 text-primary" />

                                            <span className="font-medium">
                                                Follow-up Date:
                                            </span>

                                            <span>
                                                {formatDate(record.followUpDate)}
                                            </span>
                                        </div>
                                    </>
                                )}

                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <UserRound className="h-3.5 w-3.5" />
                                    Recorded by {record.doctorName}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
