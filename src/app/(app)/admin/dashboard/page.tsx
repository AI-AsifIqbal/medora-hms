import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminDashboardStats, type RecentAppointment } from "@/lib/dashboard/admin-stats";
import type { AppointmentStatus } from "@/models/Appointment";
import { Building2, CalendarDays, ClipboardList, Clock, Stethoscope, Users, Wallet } from "lucide-react";
import type { ElementType } from "react";

const statusLabels: Record<AppointmentStatus, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    REJECTED: "Rejected",
    RESCHEDULE_REQUESTED: "Reschedule Requested",
    CANCELLED: "Cancelled",
    COMPLETED: "Completed",
};

function getStatusVariant(status: AppointmentStatus) {
    switch (status) {
        case "CONFIRMED":
        case "COMPLETED":
            return "secondary" as const

        case "REJECTED":
        case "CANCELLED":
            return "destructive" as const;

        default:
            return "outline" as const;
    }
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount)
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

function OverviewCard({
    title,
    value,
    description,
    icon: Icon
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

function RecentAppointmentCard({
    appointment
}: {
    appointment: RecentAppointment
}) {
    return (
        <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CalendarDays className="size-5" />
                </div>

                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                        {appointment.patientName}
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Dr. {appointment.doctorName}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                        {appointment.departmentName}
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
    )
}

async function AdminDashboardPage() {
    const stats = await getAdminDashboardStats()

    const overviewCards = [
        {
            title: "Total Patients",
            value: stats.totalPatients,
            description: "Registered patients",
            icon: Users
        },
        {
            title: "Total Doctors",
            value: stats.totalDoctors,
            description: "Registered doctors",
            icon: Stethoscope
        },
        {
            title: "Appointments",
            value: stats.totalAppointments,
            description: "Total appointments",
            icon: CalendarDays
        },
        {
            title: "Departments",
            value: stats.totalDepartments,
            description: "Total departments",
            icon: Building2
        },
        {
            title: "Pending Appointments",
            value: stats.pendingAppointments,
            description: "Awaiting confirmation",
            icon: Clock
        },
        {
            title: "Total Revenue",
            value: formatCurrency(stats.totalRevenue),
            description: "Collected payments",
            icon: Wallet
        }
    ]

    return (
        <div className="space-y-6">
            {/* Overview Cards */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold tracking-tight">
                        Overview
                    </h2>

                    <p className="text-sm text-muted-foreground">
                        A summary of your hospital&apos;s activity.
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

            {/* Appointment Statistics */}
            <section>
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <ClipboardList className="size-5 text-primary" />

                            <CardTitle>Appointment Statistics</CardTitle>
                        </div>

                        <CardDescription>
                            Breakdown of appointments by their current status.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                            {(Object.keys(statusLabels) as AppointmentStatus[]).map((status) => (
                                <div key={status} className="rounded-lg border p-3">
                                    <p className="text-xs text-muted-foreground">
                                        {statusLabels[status]}
                                    </p>

                                    <p className="mt-2 text-2xl font-bold tabular-nums">
                                        {stats.appointmentStatusCounts[status]}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </section>

            {/* Recent Appointments */}
            <section>
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Appointments</CardTitle>

                        <CardDescription>
                            The five most recently created appointments.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        {stats.recentAppointments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <CalendarDays className="mb-3 size-10 text-muted-foreground/50" />

                                <p className="font-medium">
                                    No appointments yet
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    New appointments will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {stats.recentAppointments.map((appointment) => (
                                    <RecentAppointmentCard
                                        key={appointment.id}
                                        appointment={appointment}
                                    />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </section>
        </div>
    );
}

export default AdminDashboardPage