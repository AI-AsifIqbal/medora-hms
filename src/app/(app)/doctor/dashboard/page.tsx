import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/current-user";
import getDoctorDashboardStats from "@/lib/dashboard/doctor-stats";
import { AppointmentStatus } from "@/models/Appointment";
import { Building2, CalendarDays, CheckCircle2, Clock, Hourglass, Stethoscope, Users } from "lucide-react";
import { redirect } from "next/navigation";
import type { ElementType } from "react";

const statusLabels: Record<AppointmentStatus, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    REJECTED: "Rejected",
    RESCHEDULE_REQUESTED: "Reschedule Requested",
    CANCELLED: "Cancelled",
    COMPLETED: "Completed"
}

function getStatusVariant(status: AppointmentStatus) {
    switch (status) {
        case "CONFIRMED":
            return "secondary" as const;

        case "COMPLETED":
            return "default" as const;

        case "REJECTED":
        case "CANCELLED":
            return "destructive" as const;

        default:
            return "outline" as const;
    }
}

function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
    }).format(new Date(date));
}

function OverviewCard({
    title,
    value,
    description,
    icon: Icon,
}: {
    title: string;
    value: string | number;
    description: string;
    icon: ElementType;
}) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                    {title}
                </CardTitle>

                <Icon className="size-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
                <div className="wrap-break-word text-2xl font-bold tracking-tight">
                    {value}
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                    {description}
                </p>
            </CardContent>
        </Card>
    )
}

export default async function DoctorDashboardPage() {
    const user = await getCurrentUser()

    if (!user || user.role !== "DOCTOR") {
        redirect("/login")
    }

    const stats = await getDoctorDashboardStats(user.id)

    const overviewCards = [
        {
            title: "My Patients",
            value: stats.totalPatients,
            description: "Unique patients associated with you",
            icon: Users,
        },
        {
            title: "Total Appointments",
            value: stats.totalAppointments,
            description: "All your appointments",
            icon: CalendarDays,
        },
        {
            title: "Upcoming Appointments",
            value: stats.upcomingAppointments,
            description: "Future scheduled appointments",
            icon: Clock,
        },
        {
            title: "Completed Appointments",
            value: stats.completedAppointments,
            description: "Successfully completed",
            icon: CheckCircle2,
        },
        {
            title: "Pending Requests",
            value: stats.pendingRequests,
            description: "Awaiting your response",
            icon: Hourglass,
        },
        {
            title: "My Department",
            value: stats.departmentName,
            description: stats.specialization,
            icon: Building2,
        },
    ];

    return (
        <div className="space-y-6">
            {/* Doctor Profile Summary */}
            <Card>
                <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Stethoscope className="size-5" />
                        </div>

                        <div className="min-w-0">
                            <p className="font-semibold">{user.name}</p>

                            <p className="text-sm text-muted-foreground">
                                Doctor Workspace
                            </p>
                        </div>
                    </div>

                    <Badge variant="secondary" className="w-fit">
                        {stats.departmentName}
                    </Badge>
                </CardContent>
            </Card>

            {/* Overview Cards */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold tracking-tight">
                        Overview
                    </h2>

                    <p className="text-sm text-muted-foreground">
                        A summary of your appointments and patients.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {overviewCards.map((card) => (
                        <OverviewCard
                            key={card.title}
                            title={card.title}
                            value={card.value}
                            description={card.description}
                            icon={card.icon}
                        />
                    ))}
                </div>
            </section>

            {/* Upcoming Appointments */}
            <section>
                <Card>
                    <CardHeader>
                        <CardTitle>Upcoming Appointments</CardTitle>

                        <CardDescription>
                            Your next five scheduled appointments.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        {stats.recentAppointments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <CalendarDays className="mb-3 size-10 text-muted-foreground/50" />

                                <p className="font-medium">
                                    No upcoming appointments
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Your scheduled appointments will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {stats.recentAppointments.map((appointment) => (
                                    <div
                                        key={appointment.id}
                                        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                <Users className="size-5" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold">
                                                    {appointment.patientName}
                                                </p>

                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {formatDate(appointment.startAt)}
                                                </p>
                                            </div>
                                        </div>

                                        <Badge
                                            variant={getStatusVariant(appointment.status)}
                                            className="w-fit shrink-0"
                                        >
                                            {statusLabels[appointment.status]}
                                        </Badge>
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
