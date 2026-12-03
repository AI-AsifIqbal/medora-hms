"use client"

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { CalendarDays, Clock, Stethoscope, UserRound, Wallet } from "lucide-react";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Textarea } from "../ui/textarea";

type DepartmentOption = {
    id: string;
    name: string;
    description: string;
}

type DoctorOption = {
    id: string;
    name: string;
    departmentId: string;
    departmentName: string;
    specialization: string;
    qualification: string;
    experienceYears: number;
    consultationFee: number;
    weeklySchedule: {
        day: string;
        startTime: string;
        endTime: string;
        slotDurationMinutes: number;
    }[];
}

type AvailableSlot = {
    startAt: string;
    endAt: string;
    label: string;
}

interface BookAppointmentFormProps {
    departments: DepartmentOption[];
    doctors: DoctorOption[];
}

const dayOrder = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY"
]

const dayLabels: Record<string, string> = {
    MONDAY: "Monday",
    TUESDAY: "Tuesday",
    WEDNESDAY: "Wednesday",
    THURSDAY: "Thursday",
    FRIDAY: "Friday",
    SATURDAY: "Saturday",
    SUNDAY: "Sunday",
}

function getTodayInIndia() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date())
}

function formatTime(time: string) {
    const [hours, minutes] = time.split(":").map(Number);

    return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    })
}

export default function BookAppointmentForm({ departments, doctors }: BookAppointmentFormProps) {
    const router = useRouter();

    const [departmentId, setDepartmentId] = useState("");
    const [doctorId, setDoctorId] = useState("");
    const [appointmentDate, setAppointmentDate] = useState("");

    const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
    const [availability, setAvailability] = useState<{
        key: string;
        slots: AvailableSlot[];
        error: string;
    } | null>(null);

    const [reason, setReason] = useState("");
    const [isBooking, setIsBooking] = useState(false);

    const filteredDoctors = useMemo(
        () => doctors.filter(
            (doctor) => doctor.departmentId === departmentId
        ),
        [doctors, departmentId]
    );

    const selectedDoctor = useMemo(
        () => doctors.find((doctor) => doctor.id === doctorId) ?? null,
        [doctors, doctorId]
    );

    const selectedSchedule = useMemo(() => {
        if (!selectedDoctor || !appointmentDate) return null;

        const [year, month, day] = appointmentDate.split("-").map(Number);
        const date = new Date(Date.UTC(year, month - 1, day));
        const dayName = [
            "SUNDAY",
            "MONDAY",
            "TUESDAY",
            "WEDNESDAY",
            "THURSDAY",
            "FRIDAY",
            "SATURDAY",
        ][date.getUTCDay()];

        return (
            selectedDoctor.weeklySchedule.find((schedule) => schedule.day === dayName) ?? null
        );
    }, [selectedDoctor, appointmentDate]);

    const availabilityKey = selectedDoctor && appointmentDate && selectedSchedule ? `${selectedDoctor.id}:${appointmentDate}` : "";
    const availabilityMatches = availability?.key === availabilityKey;
    const slots = availabilityMatches ? availability.slots : [];
    const loadingSlots = Boolean(availabilityKey) && !availabilityMatches;
    const slotError = availabilityMatches ? availability.error : "";

    async function handleBooking() {
        if (!selectedDoctor || !selectedSlot) {
            toast.error("Please select a doctor and appointment time.");
            return;
        }

        if (!reason.trim()) {
            toast.error("Please enter the reason for your appointment.");
            return;
        }

        try {
            setIsBooking(true);

            const response = await fetch("/api/appointments/book", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    doctorId: selectedDoctor.id,
                    startAt: selectedSlot.startAt,
                    reason: reason.trim()
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to book appointment.");
            }

            toast.success("Appointment request submitted successfully. Awaiting confirmation.");

            router.push("/patient/appointments");
            router.refresh();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to book appointment.");
        } finally {
            setIsBooking(false);
        }
    }


    useEffect(() => {
        if (!availabilityKey || !selectedDoctor || !appointmentDate || !selectedSchedule) {
            return;
        }

        const controller = new AbortController();
        const requestKey = availabilityKey;

        async function loadAvailableSlots() {
            try {
                const params = new URLSearchParams({
                    doctorId: selectedDoctor!.id,
                    date: appointmentDate,
                });

                const response = await fetch(
                    `/api/appointments/availability?${params.toString()}`,
                    {
                        method: "GET",
                        signal: controller.signal,
                        cache: "no-store",
                    }
                );

                const data = await response.json();

                if (controller.signal.aborted) return;

                if (!response.ok) {
                    setAvailability({
                        key: requestKey,
                        slots: [],
                        error: data.message || "Unable to load available slots.",
                    });
                    return;
                }

                setAvailability({
                    key: requestKey,
                    slots: data.slots || [],
                    error: data.slots?.length ? "" : data.message || "No available slots for this date.",
                });
            } catch (error) {
                if (controller.signal.aborted) return;

                setAvailability({
                    key: requestKey,
                    slots: [],
                    error: error instanceof Error ? error.message : "Unable to load available slots.",
                });
            }
        }

        void loadAvailableSlots();

        return () => controller.abort();
    }, [availabilityKey, selectedDoctor, appointmentDate, selectedSchedule]);



    const today = getTodayInIndia();

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Stethoscope className="size-5" />
                        Appointment Details
                    </CardTitle>
                    <CardDescription>
                        Choose a department, doctor and preferred date.
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-5">
                    <div className="space-y-2">
                        <Label>Department</Label>

                        <Select
                            value={departmentId}
                            onValueChange={(value) => {
                                setDepartmentId(value ?? "");
                                setDoctorId("");
                                setAppointmentDate("");
                                setSelectedSlot(null);
                                setAvailability(null);
                            }}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select a department">
                                    {departments.find((department) => department.id === departmentId)?.name}
                                </SelectValue>
                            </SelectTrigger>

                            <SelectContent>
                                {departments.map((department) => (
                                    <SelectItem
                                        key={department.id}
                                        value={department.id}
                                    >
                                        {department.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {departments.length === 0 && (
                            <p className="text-sm text-muted-foreground">
                                No active departments are currently available.
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label>Doctor</Label>

                        <Select
                            value={doctorId}
                            onValueChange={(value) => {
                                setDoctorId(value ?? "");
                                setAppointmentDate("");
                                setSelectedSlot(null);
                                setAvailability(null);
                            }}
                            disabled={!departmentId || filteredDoctors.length === 0}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select a doctor">
                                    {doctors.find((doctor) => doctor.id === doctorId)?.name}
                                </SelectValue>
                            </SelectTrigger>

                            <SelectContent>
                                {filteredDoctors.map((doctor) => (
                                    <SelectItem
                                        key={doctor.id}
                                        value={doctor.id}
                                    >
                                        {doctor.name} — {doctor.specialization}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {departmentId && filteredDoctors.length === 0 && (
                            <p className="text-sm text-muted-foreground">
                                No available doctors found in this department.
                            </p>
                        )}
                    </div>

                    {selectedDoctor && (
                        <div className="rounded-lg border p-4 space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="rounded-full bg-primary/10 p-2">
                                    <UserRound className="size-5 text-primary" />
                                </div>

                                <div className="min-w-0">
                                    <h3 className="font-semibold">
                                        {selectedDoctor.name}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        {selectedDoctor.specialization}
                                    </p>
                                </div>

                                <Badge variant="secondary" className="ml-auto">
                                    Available
                                </Badge>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Qualification
                                    </p>
                                    <p className="text-sm font-medium">
                                        {selectedDoctor.qualification}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Experience
                                    </p>
                                    <p className="text-sm font-medium">
                                        {selectedDoctor.experienceYears} years
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Department
                                    </p>
                                    <p className="text-sm font-medium">
                                        {selectedDoctor.departmentName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Consultation fee
                                    </p>
                                    <p className="text-sm font-semibold">
                                        ₹{selectedDoctor.consultationFee}
                                    </p>
                                </div>
                            </div>

                            <div className="border-t pt-3 space-y-2">
                                <p className="flex items-center gap-2 text-sm font-medium">
                                    <Clock className="size-4" />
                                    Weekly working schedule
                                </p>

                                {selectedDoctor.weeklySchedule.length > 0 ? (
                                    <div className="space-y-2">
                                        {dayOrder
                                            .filter((day) =>
                                                selectedDoctor.weeklySchedule.some(
                                                    (schedule) => schedule.day === day
                                                )
                                            )
                                            .map((day) => {
                                                const schedule =
                                                    selectedDoctor.weeklySchedule.find(
                                                        (item) => item.day === day
                                                    )!;

                                                return (
                                                    <div
                                                        key={day}
                                                        className="flex flex-wrap justify-between gap-2 text-sm"
                                                    >
                                                        <span className="text-muted-foreground">
                                                            {dayLabels[day]}
                                                        </span>
                                                        <span className="font-medium">
                                                            {formatTime(schedule.startTime)}
                                                            {" – "}
                                                            {formatTime(schedule.endTime)}
                                                            {" · "}
                                                            {schedule.slotDurationMinutes} min slots
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        This doctor has no working schedule configured.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="appointment-date">
                            Preferred appointment date
                        </Label>

                        <div className="relative">
                            <CalendarDays className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                id="appointment-date"
                                type="date"
                                min={today}
                                value={appointmentDate}
                                onChange={(event) => {
                                    setAppointmentDate(event.target.value);
                                    setSelectedSlot(null);
                                    setAvailability(null);
                                }}
                                disabled={!selectedDoctor}
                                className="pl-10"
                            />
                        </div>

                        {appointmentDate && selectedDoctor && (
                            <p className="text-sm">
                                {selectedSchedule ? (
                                    <span className="text-muted-foreground">
                                        Working hours:{" "}
                                        {formatTime(selectedSchedule.startTime)}
                                        {" – "}
                                        {formatTime(selectedSchedule.endTime)}
                                    </span>
                                ) : (
                                    <span className="text-destructive">
                                        This doctor is not scheduled to work on this date.
                                    </span>
                                )}
                            </p>
                        )}
                    </div>

                    {selectedSchedule && appointmentDate && (
                        <div className="space-y-3">
                            <div>
                                <Label className="text-base">
                                    Available Time Slots
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Select your preferred appointment time.
                                </p>
                            </div>

                            {loadingSlots ? (
                                <p className="text-sm text-muted-foreground">
                                    Loading available time slots...
                                </p>
                            ) : slots.length > 0 ? (
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                                    {slots.map((slot) => (
                                        <Button
                                            key={slot.startAt}
                                            type="button"
                                            variant={selectedSlot?.startAt === slot.startAt ? "default" : "outline"}
                                            onClick={() => setSelectedSlot(slot)}
                                            className="w-full"
                                        >
                                            {slot.label}
                                        </Button>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    {slotError || "No available slots."}
                                </p>
                            )}

                            {selectedSlot && (
                                <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
                                    <p className="text-sm font-medium">
                                        Selected appointment time
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {selectedSlot.label}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {selectedDoctor && (
                        <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3 text-sm">
                            <Wallet className="size-4 text-muted-foreground" />
                            <span className="text-muted-foreground">
                                Consultation fee
                            </span>
                            <span className="ml-auto font-semibold">
                                ₹{selectedDoctor.consultationFee}
                            </span>
                        </div>
                    )}

                    <div>
                        <h3 className="text-lg font-semibold">
                            Reason for Appointment
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            Briefly describe why you want to consult the doctor.
                        </p>
                    </div>

                    <Textarea
                        placeholder="Describe your symptoms or reason for consultation..."
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        maxLength={1000}
                        rows={4}
                    />

                    <Button
                        type="button"
                        className="w-full"
                        onClick={handleBooking}
                        disabled={isBooking || !selectedDoctor || !selectedSlot || !reason.trim()}
                    >
                        {isBooking ? "Booking Appointment..." : "Book Appointment"}
                    </Button>
                </CardContent>
            </Card>

            <p className="text-sm text-muted-foreground">
                Your appointment request will be submitted for confirmation.
                You can track its status from your appointments page.
            </p>
        </div>
    )
}