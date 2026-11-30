import Link from "next/link";
import { redirect } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { getCurrentUser } from "@/lib/current-user";
import { getPatientDashboardStats } from "@/lib/dashboard/patient-stats";

import {
    Activity,
    ArrowRight,
    CalendarCheck,
    CalendarDays,
    CheckCircle2,
    Clock,
    ClipboardList,
    FileText,
    Hourglass,
    Pill,
    Receipt,
    Stethoscope,
    UserRound,
    CalendarPlus,
} from "lucide-react";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
});

const linkClass =
    "inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline";

function getStatusVariant(status: string) {
    switch (status) {
        case "CONFIRMED":
        case "COMPLETED":
            return "default" as const;

        case "PENDING":
        case "RESCHEDULE_REQUESTED":
            return "secondary" as const;

        case "REJECTED":
        case "CANCELLED":
            return "outline" as const;

        default:
            return "outline" as const;
    }
}

function formatStatus(status: string) {
    return status
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

const quickActions = [
    {
        title: "Book Appointment",
        href: "/patient/book-appointment",
        description: "Schedule a visit with a doctor",
        icon: CalendarPlus,
    },
    {
        title: "My Appointments",
        description: "View your appointment history and status.",
        href: "/patient/appointments",
        icon: CalendarDays,
    },
    {
        title: "My Prescriptions",
        description: "Check your prescribed medicines.",
        href: "/patient/prescriptions",
        icon: Pill,
    },
    {
        title: "Medical Records",
        description: "View your diagnosis and treatment history.",
        href: "/patient/medical-records",
        icon: FileText,
    },
    {
        title: "My Bills",
        description: "Check bills and payment history.",
        href: "/patient/bills",
        icon: Receipt,
    },
    {
        title: "My Profile",
        description: "View your personal and medical information.",
        href: "/patient/profile",
        icon: UserRound,
    },
];

export default async function PatientDashboardPage() {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login?error=AccountUnavailable");
    }

    if (user.role !== "PATIENT") {
        redirect("/dashboard");
    }

    const stats = await getPatientDashboardStats(user.id);

    if (!stats.hasProfile) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Welcome, {user.name}
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        Welcome to your Medora patient dashboard.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Patient profile not found</CardTitle>

                        <CardDescription>
                            Your account is active, but we could not find a
                            patient profile linked to it. Please contact the
                            hospital administrator.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    const summaryCards = [
        {
            title: "Total Appointments",
            value: stats.totalAppointments,
            description: "All your appointments",
            icon: CalendarDays,
        },
        {
            title: "Upcoming Appointments",
            value: stats.upcomingAppointments,
            description: "Scheduled for the future",
            icon: Clock,
        },
        {
            title: "Completed Appointments",
            value: stats.completedAppointments,
            description: "Successfully completed",
            icon: CheckCircle2,
        },
        {
            title: "Pending Appointments",
            value: stats.pendingAppointments,
            description: "Awaiting confirmation",
            icon: Hourglass,
        },
        {
            title: "Prescriptions",
            value: stats.totalPrescriptions,
            description: "Prescriptions issued to you",
            icon: ClipboardList,
        },
    ];

    return (
        <div className="space-y-8">
            {/* Welcome Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Welcome back, {user.name}
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Here is an overview of your healthcare activity.
                    </p>
                </div>

                <Badge variant="secondary" className="w-fit gap-2 px-3 py-1.5">
                    <Activity className="size-3.5" />
                    Patient Dashboard
                </Badge>
            </div>

            {/* Quick Actions */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">
                        Quick Actions
                    </h2>

                    <p className="text-sm text-muted-foreground">
                        Quickly access your healthcare information.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {quickActions.map((action) => {
                        const Icon = action.icon;

                        return (
                            <Link
                                key={action.href}
                                href={action.href}
                                className="group rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <Card className="h-full transition-colors group-hover:border-primary/50 group-hover:bg-muted/30">
                                    <CardContent className="flex h-full items-start gap-4 p-4">
                                        <div className="rounded-lg bg-primary/10 p-3">
                                            <Icon className="size-5 text-primary" />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-semibold">
                                                {action.title}
                                            </h3>

                                            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                                {action.description}
                                            </p>

                                            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
                                                Open
                                                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Statistics */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">
                        Healthcare Overview
                    </h2>

                    <p className="text-sm text-muted-foreground">
                        A summary of your appointments and prescriptions.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {summaryCards.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Card key={item.title}>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        {item.title}
                                    </CardTitle>

                                    <Icon className="size-4 text-muted-foreground" />
                                </CardHeader>

                                <CardContent>
                                    <div className="text-2xl font-bold tabular-nums">
                                        {item.value}
                                    </div>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {item.description}
                                    </p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </section>

            {/* Next Upcoming Appointment */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">
                        Next Appointment
                    </h2>

                    <p className="text-sm text-muted-foreground">
                        Your nearest scheduled appointment.
                    </p>
                </div>

                {stats.nextAppointment ? (
                    <Card>
                        <CardContent className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center">
                            <div className="flex items-start gap-4">
                                <div className="rounded-lg bg-primary/10 p-3">
                                    <CalendarCheck className="size-6 text-primary" />
                                </div>

                                <div className="space-y-2">
                                    <div>
                                        <h3 className="font-semibold">
                                            Dr. {stats.nextAppointment.doctorName}
                                        </h3>

                                        <p className="text-sm text-muted-foreground">
                                            {stats.nextAppointment.specialization ||
                                                "Specialist"}
                                            {" · "}
                                            {stats.nextAppointment.departmentName}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                                        <CalendarDays className="size-4" />

                                        {dateFormatter.format(
                                            new Date(stats.nextAppointment.startAt)
                                        )}
                                    </div>

                                    <Badge
                                        variant={getStatusVariant(
                                            stats.nextAppointment.status
                                        )}
                                    >
                                        {formatStatus(
                                            stats.nextAppointment.status
                                        )}
                                    </Badge>
                                </div>
                            </div>

                            <Link
                                href="/patient/appointments"
                                className={linkClass}
                            >
                                View appointments
                                <ArrowRight className="size-4" />
                            </Link>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
                            <CalendarDays className="size-9 text-muted-foreground" />

                            <div>
                                <h3 className="font-semibold">
                                    No upcoming appointments
                                </h3>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    You currently have no scheduled future
                                    appointments.
                                </p>
                            </div>

                            <Link
                                href="/patient/appointments"
                                className={linkClass}
                            >
                                View appointment history
                                <ArrowRight className="size-4" />
                            </Link>
                        </CardContent>
                    </Card>
                )}
            </section>

            {/* Recent Appointments */}
            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-semibold tracking-tight">
                            Recent Appointments
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Your latest appointment activity.
                        </p>
                    </div>

                    <Link
                        href="/patient/appointments"
                        className={linkClass}
                    >
                        View all
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                <Card>
                    <CardContent className="pt-6">
                        {stats.recentAppointments.length === 0 ? (
                            <div className="py-6 text-center">
                                <CalendarDays className="mx-auto mb-3 size-8 text-muted-foreground" />

                                <p className="text-sm font-medium">
                                    No appointments yet
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Your appointment activity will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {stats.recentAppointments.map((appointment) => (
                                    <div
                                        key={appointment.id}
                                        className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="space-y-1">
                                            <p className="font-medium">
                                                Dr. {appointment.doctorName}
                                            </p>

                                            <p className="text-sm text-muted-foreground">
                                                {appointment.specialization ||
                                                    "Specialist"}
                                                {" · "}
                                                {appointment.departmentName}
                                            </p>

                                            <p className="text-sm text-muted-foreground">
                                                {dateFormatter.format(
                                                    new Date(appointment.startAt)
                                                )}
                                            </p>
                                        </div>

                                        <Badge
                                            variant={getStatusVariant(
                                                appointment.status
                                            )}
                                        >
                                            {formatStatus(appointment.status)}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </section>

            {/* Recent Medical Records */}
            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-semibold tracking-tight">
                            Recent Medical Records
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Your latest diagnoses and medical visits.
                        </p>
                    </div>

                    <Link
                        href="/patient/medical-records"
                        className={linkClass}
                    >
                        View all
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                <Card>
                    <CardContent className="pt-6">
                        {stats.recentMedicalRecords.length === 0 ? (
                            <div className="py-6 text-center">
                                <FileText className="mx-auto mb-3 size-8 text-muted-foreground" />

                                <p className="text-sm font-medium">
                                    No medical records available
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Your medical history will appear here
                                    when your doctor adds a record.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {stats.recentMedicalRecords.map((record) => (
                                    <div
                                        key={record.id}
                                        className="flex items-start gap-3 rounded-lg border p-4"
                                    >
                                        <div className="rounded-md bg-muted p-2">
                                            <Stethoscope className="size-4 text-muted-foreground" />
                                        </div>

                                        <div className="min-w-0 flex-1 space-y-1">
                                            <p className="font-medium">
                                                {record.diagnosis}
                                            </p>

                                            <p className="text-sm text-muted-foreground">
                                                Dr. {record.doctorName}
                                            </p>

                                            <p className="text-xs text-muted-foreground">
                                                {shortDateFormatter.format(
                                                    new Date(record.createdAt)
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </section>
        </div>
    );
}
