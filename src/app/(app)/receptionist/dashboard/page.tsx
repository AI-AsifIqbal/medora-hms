import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/current-user";
import { getReceptionistDashboardStats } from "@/lib/dashboard/receptionist-stats";
import type { AppointmentStatus } from "@/models/Appointment";
import { Building2, CalendarDays, ClipboardList, Clock, Stethoscope, Users, Wallet } from "lucide-react";
import { redirect } from "next/navigation";
import { ElementType } from "react";

const statusLabels: Record<AppointmentStatus, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    REJECTED: "Rejected",
    RESCHEDULE_REQUESTED: "Reschedule Requested",
    CANCELLED: "Cancelled",
    COMPLETED: "Completed",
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
        timeZone: "Asia/Kolkata"
    }).format(new Date(date))
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount)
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

export default async function ReceptionistDashboardPage() {
    const user = await getCurrentUser()

    if (!user || user.role !== "RECEPTIONIST") {
        redirect("/dashboard")
    }

    const stats = await getReceptionistDashboardStats()

    const overviewCards = [
        {
            title: "Total Patients",
            value: stats.totalPatients,
            description: "Registered patients",
            icon: Users,
        },
        {
            title: "Total Doctors",
            value: stats.totalDoctors,
            description: "Registered doctors",
            icon: Stethoscope,
        },
        {
            title: "Today's Appointments",
            value: stats.todayAppointments,
            description: "Scheduled for today",
            icon: CalendarDays,
        },
        {
            title: "Total Appointments",
            value: stats.totalAppointments,
            description: "All recorded appointments",
            icon: ClipboardList,
        },
        {
            title: "Pending Appointments",
            value: stats.pendingAppointments,
            description: "Awaiting confirmation or rescheduling",
            icon: Clock,
        },
        {
            title: "Collected Revenue",
            value: formatCurrency(stats.collectedRevenue),
            description: "Payments received",
            icon: Wallet,
        },
        {
            title: "Departments",
            value: stats.totalDepartments,
            description: "Active hospital departments",
            icon: Building2,
        },
    ]

    return (
        <div className="space-y-6">
            {/* Overview */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold tracking-tight">
                        Overview
                    </h2>

                    <p className="text-sm text-muted-foreground">
                        A summary of today&apos;s hospital activity.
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
                            The next five scheduled appointments across the hospital.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        {stats.upcomingAppointments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <CalendarDays className="mb-3 size-10 text-muted-foreground/50" />

                                <p className="font-medium">
                                    No upcoming appointments
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Future scheduled appointments will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {stats.upcomingAppointments.map((appointment) => (
                                    <div
                                        key={appointment.id}
                                        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                <CalendarDays className="size-5" />
                                            </div>

                                            <div className="min-w-0 space-y-1">
                                                <p className="truncate text-sm font-semibold">
                                                    {appointment.patientName}
                                                </p>

                                                <p className="truncate text-xs text-muted-foreground">
                                                    Doctor: {appointment.doctorName}
                                                </p>

                                                <p className="text-xs text-muted-foreground">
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
    )
}
