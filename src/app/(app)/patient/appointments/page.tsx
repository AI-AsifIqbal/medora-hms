import CancelAppointmentButton from "@/components/patient/CancelAppointmentButton";
import RescheduleRequestForm from "@/components/patient/RescheduleRequestForm";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";

import { getCurrentUser } from "@/lib/current-user";
import { getPatientAppointments } from "@/lib/dashboard/patient-appointments";

import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock,
    Search,
} from "lucide-react";

import Link from "next/link";
import { redirect } from "next/navigation";

const STATUSES = [
    "ALL",
    "PENDING",
    "CONFIRMED",
    "RESCHEDULE_REQUESTED",
    "COMPLETED",
    "REJECTED",
    "CANCELLED",
];

type SearchParams = Promise<
    Record<string, string | string[] | undefined>
>;

function getParam(
    params: Record<string, string | string[] | undefined>,
    key: string
) {
    const value = params[key];
    return typeof value === "string" ? value : "";
}

function formatStatus(status: string) {
    return status
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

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

function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    }).format(new Date(date));
}

function formatTime(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
    }).format(new Date(date));
}

function buildQuery(
    values: Record<string, string>,
    page?: number
) {
    const params = new URLSearchParams();

    Object.entries(values).forEach(([key, value]) => {
        if (value) {
            params.set(key, value);
        }
    });

    if (page && page > 1) {
        params.set("page", String(page));
    }

    const query = params.toString();

    return query
        ? `/patient/appointments?${query}`
        : "/patient/appointments";
}

const linkButtonClass =
    "inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground";

const disabledButtonClass =
    "inline-flex h-9 cursor-not-allowed items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium opacity-50";

export default async function PatientAppointmentsPage({
    searchParams,
}: {
    searchParams: SearchParams;
}) {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login?error=AccountUnavailable");
    }

    if (user.role !== "PATIENT") {
        redirect("/dashboard");
    }

    const params = await searchParams;

    const status = getParam(params, "status");
    const q = getParam(params, "q");
    const from = getParam(params, "from");
    const to = getParam(params, "to");

    const requestedPage = Number(
        getParam(params, "page") || "1"
    );

    const page =
        Number.isInteger(requestedPage) && requestedPage > 0
            ? requestedPage
            : 1;

    const filters = { status, q, from, to };

    const result = await getPatientAppointments(user.id, {
        ...filters,
        page,
    });

    if (!result.hasProfile) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Patient profile not found</CardTitle>
                    <CardDescription>
                        Please contact the hospital administrator.
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    const filterValues = { status, q, from, to };

    return (
        <div className="space-y-6">
            {/* Page Heading */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    My Appointments
                </h1>

                <p className="text-muted-foreground">
                    View and track all your hospital appointments.
                </p>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">
                        Filter Appointments
                    </CardTitle>

                    <CardDescription>
                        Search by doctor or department and narrow
                        results by date.
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-5">
                    {/* Status Filters */}
                    <div className="flex flex-wrap gap-2">
                        {STATUSES.map((item) => {
                            const selected =
                                item === "ALL"
                                    ? !status
                                    : status === item;

                            const href = buildQuery({
                                ...filterValues,
                                status:
                                    item === "ALL" ? "" : item,
                            });

                            return (
                                <Link
                                    key={item}
                                    href={href}
                                    aria-current={
                                        selected ? "page" : undefined
                                    }
                                    className={`inline-flex h-8 items-center justify-center rounded-md border px-3 text-sm font-medium transition-colors ${selected
                                            ? "border-primary bg-primary text-primary-foreground"
                                            : "border-input bg-background hover:bg-accent hover:text-accent-foreground"
                                        }`}
                                >
                                    {item === "ALL"
                                        ? "All"
                                        : formatStatus(item)}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Search and Date Filters */}
                    <form
                        action="/patient/appointments"
                        method="GET"
                        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
                    >
                        {status && (
                            <input
                                type="hidden"
                                name="status"
                                value={status}
                            />
                        )}

                        <div className="relative sm:col-span-2 xl:col-span-2">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                            <Input
                                name="q"
                                defaultValue={q}
                                placeholder="Search doctor or department..."
                                className="pl-9"
                            />
                        </div>

                        <Input
                            type="date"
                            name="from"
                            defaultValue={from}
                            aria-label="From date"
                        />

                        <Input
                            type="date"
                            name="to"
                            defaultValue={to}
                            aria-label="To date"
                        />

                        <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-4">
                            <Button type="submit">
                                Apply Filters
                            </Button>

                            <Link
                                href="/patient/appointments"
                                className={linkButtonClass}
                            >
                                Clear Filters
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* Results Heading */}
            <div className="flex items-center justify-between gap-3">
                <h2 className="font-semibold">
                    Appointment History
                </h2>

                <Badge variant="secondary">
                    {result.totalAppointments} appointments
                </Badge>
            </div>

            {/* Appointment List */}
            {result.appointments.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                        <CalendarDays className="mb-3 size-10 text-muted-foreground" />

                        <h3 className="font-semibold">
                            No appointments found
                        </h3>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Try changing your filters or search criteria.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {result.appointments.map((appointment) => (
                        <Card key={appointment.id}>
                            <CardContent className="flex flex-col gap-5 pt-6 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0 flex-1 space-y-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-base font-semibold">
                                            {appointment.doctorName}
                                        </h3>

                                        <Badge
                                            variant={getStatusVariant(
                                                appointment.status
                                            )}
                                        >
                                            {formatStatus(
                                                appointment.status
                                            )}
                                        </Badge>
                                    </div>

                                    <p className="text-sm text-muted-foreground">
                                        {appointment.specialization ||
                                            "Specialist"}
                                        {" · "}
                                        {appointment.departmentName}
                                    </p>

                                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                                        <span className="flex items-center gap-1.5">
                                            <CalendarDays className="size-4" />
                                            {formatDate(
                                                appointment.startAt
                                            )}
                                        </span>

                                        <span className="flex items-center gap-1.5">
                                            <Clock className="size-4" />
                                            {formatTime(
                                                appointment.startAt
                                            )}
                                            {" – "}
                                            {formatTime(
                                                appointment.endAt
                                            )}
                                        </span>
                                    </div>

                                    {appointment.reason && (
                                        <p className="text-sm">
                                            <span className="text-muted-foreground">
                                                Reason:{" "}
                                            </span>
                                            {appointment.reason}
                                        </p>
                                    )}

                                    {/* Rescheduling Request Details */}
                                    {appointment.status ===
                                        "RESCHEDULE_REQUESTED" &&
                                        appointment.requestedStartAt && (
                                            <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-4">
                                                <p className="text-sm font-semibold">
                                                    Rescheduling Request
                                                </p>

                                                <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                                                    <span>
                                                        <span className="text-muted-foreground">
                                                            Requested date:{" "}
                                                        </span>
                                                        {formatDate(
                                                            appointment.requestedStartAt
                                                        )}
                                                    </span>

                                                    <span>
                                                        <span className="text-muted-foreground">
                                                            Requested time:{" "}
                                                        </span>
                                                        {appointment.requestedEndAt
                                                            ? `${formatTime(
                                                                appointment.requestedStartAt
                                                            )} – ${formatTime(
                                                                appointment.requestedEndAt
                                                            )}`
                                                            : formatTime(
                                                                appointment.requestedStartAt
                                                            )}
                                                    </span>
                                                </div>

                                                {appointment.rescheduleReason && (
                                                    <p className="text-sm">
                                                        <span className="text-muted-foreground">
                                                            Reason:{" "}
                                                        </span>
                                                        {appointment.rescheduleReason}
                                                    </p>
                                                )}

                                                <p className="text-xs text-muted-foreground">
                                                    Your original appointment
                                                    remains unchanged while
                                                    this request is awaiting
                                                    review.
                                                </p>
                                            </div>
                                        )}
                                </div>

                                {/* Appointment Actions */}
                                {["PENDING", "CONFIRMED"].includes(
                                    appointment.status
                                ) &&
                                    appointment.isUpcoming && (
                                        <div className="w-full space-y-3 border-t pt-4 sm:w-auto sm:border-t-0 sm:pt-0">
                                            {appointment.doctorId && (
                                                <RescheduleRequestForm
                                                    appointmentId={
                                                        appointment.id
                                                    }
                                                    doctorId={
                                                        appointment.doctorId
                                                    }
                                                />
                                            )}

                                            <CancelAppointmentButton
                                                appointmentId={
                                                    appointment.id
                                                }
                                            />
                                        </div>
                                    )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {result.totalPages > 1 && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                        Page {result.currentPage} of{" "}
                        {result.totalPages}
                    </p>

                    <div className="flex gap-2">
                        {/* Previous */}
                        {result.currentPage > 1 ? (
                            <Link
                                href={buildQuery(
                                    filterValues,
                                    result.currentPage - 1
                                )}
                                className={linkButtonClass}
                            >
                                <ChevronLeft className="size-4" />
                                Previous
                            </Link>
                        ) : (
                            <span
                                aria-disabled="true"
                                className={disabledButtonClass}
                            >
                                <ChevronLeft className="size-4" />
                                Previous
                            </span>
                        )}

                        {/* Next */}
                        {result.currentPage < result.totalPages ? (
                            <Link
                                href={buildQuery(
                                    filterValues,
                                    result.currentPage + 1
                                )}
                                className={linkButtonClass}
                            >
                                Next
                                <ChevronRight className="size-4" />
                            </Link>
                        ) : (
                            <span
                                aria-disabled="true"
                                className={disabledButtonClass}
                            >
                                Next
                                <ChevronRight className="size-4" />
                            </span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
