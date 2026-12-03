
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
    CalendarClock,
    Loader2,
    RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface AvailableSlot {
    startAt: string;
    endAt: string;
    label: string;
}

interface AvailabilityState {
    key: string;
    slots: AvailableSlot[];
    error: string;
}

interface Props {
    appointmentId: string;
    doctorId: string;
}

export default function RescheduleRequestForm({
    appointmentId,
    doctorId,
}: Props) {
    const router = useRouter();

    const [expanded, setExpanded] = useState(false);
    const [date, setDate] = useState("");
    const [selectedSlot, setSelectedSlot] = useState("");
    const [reason, setReason] = useState("");

    const [availability, setAvailability] =
        useState<AvailabilityState | null>(null);

    const [submitting, setSubmitting] = useState(false);

    const availabilityKey = `${doctorId}:${date}`;

    const currentAvailability =
        availability?.key === availabilityKey
            ? availability
            : null;

    const loadingSlots =
        Boolean(date) && currentAvailability === null;

    const slots = currentAvailability?.slots ?? [];
    const availabilityError =
        currentAvailability?.error ?? "";

    useEffect(() => {
        if (!date || !doctorId) {
            return;
        }

        const controller = new AbortController();

        async function fetchSlots() {
            try {
                const response = await fetch(
                    `/api/appointments/availability?doctorId=${encodeURIComponent(
                        doctorId
                    )}&date=${encodeURIComponent(date)}`,
                    {
                        signal: controller.signal,
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        "Unable to load available slots."
                    );
                }

                setAvailability({
                    key: availabilityKey,
                    slots: data.slots ?? [],
                    error: "",
                });
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name === "AbortError"
                ) {
                    return;
                }

                setAvailability({
                    key: availabilityKey,
                    slots: [],
                    error:
                        error instanceof Error
                            ? error.message
                            : "Unable to load available slots.",
                });
            }
        }

        fetchSlots();

        return () => controller.abort();
    }, [date, doctorId, availabilityKey]);

    function handleDateChange(value: string) {
        setDate(value);
        setSelectedSlot("");
        setAvailability(null);
    }

    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!selectedSlot) {
            toast.error("Please select a new appointment slot.");
            return;
        }

        if (!reason.trim()) {
            toast.error("Please enter a reason for rescheduling.");
            return;
        }

        if (reason.trim().length > 500) {
            toast.error("Reason cannot exceed 500 characters.");
            return;
        }

        try {
            setSubmitting(true);

            const response = await fetch(
                `/api/appointments/${appointmentId}/reschedule`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        startAt: selectedSlot,
                        reason: reason.trim(),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Unable to submit rescheduling request."
                );
            }

            toast.success(
                "Rescheduling request submitted successfully."
            );

            setExpanded(false);
            setDate("");
            setSelectedSlot("");
            setReason("");
            setAvailability(null);

            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="w-full sm:w-64">
            <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setExpanded((value) => !value)}
            >
                <CalendarClock className="mr-2 size-4" />
                {expanded
                    ? "Close Reschedule"
                    : "Request Reschedule"}
            </Button>

            {expanded && (
                <Card className="mt-3">
                    <CardContent className="space-y-4 pt-5">
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4"
                        >
                            <div className="space-y-2">
                                <Label htmlFor={`date-${appointmentId}`}>
                                    New Appointment Date
                                </Label>

                                <Input
                                    id={`date-${appointmentId}`}
                                    type="date"
                                    value={date}
                                    onChange={(event) =>
                                        handleDateChange(
                                            event.target.value
                                        )
                                    }
                                    required
                                />
                            </div>

                            {date && (
                                <div className="space-y-2">
                                    <Label>
                                        Available Time Slots
                                    </Label>

                                    {loadingSlots ? (
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Loader2 className="size-4 animate-spin" />
                                            Loading available slots...
                                        </div>
                                    ) : availabilityError ? (
                                        <p className="text-sm text-destructive">
                                            {availabilityError}
                                        </p>
                                    ) : slots.length === 0 ? (
                                        <p className="text-sm text-muted-foreground">
                                            No available slots for this date.
                                        </p>
                                    ) : (
                                        <Select
                                            value={selectedSlot}
                                            onValueChange={(value) => setSelectedSlot(value ?? "")}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Select a time slot" />
                                            </SelectTrigger>

                                            <SelectContent>
                                                {slots.map((slot) => (
                                                    <SelectItem
                                                        key={slot.startAt}
                                                        value={slot.startAt}
                                                    >
                                                        {slot.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor={`reason-${appointmentId}`}>
                                    Reason for Rescheduling
                                </Label>

                                <Textarea
                                    id={`reason-${appointmentId}`}
                                    value={reason}
                                    onChange={(event) =>
                                        setReason(event.target.value)
                                    }
                                    placeholder="Enter your reason..."
                                    maxLength={500}
                                    rows={3}
                                    required
                                />

                                <p className="text-right text-xs text-muted-foreground">
                                    {reason.length}/500
                                </p>
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={
                                    submitting ||
                                    !selectedSlot ||
                                    !reason.trim() ||
                                    loadingSlots
                                }
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <RefreshCw className="mr-2 size-4" />
                                        Submit Request
                                    </>
                                )}
                            </Button>

                            <p className="text-xs text-muted-foreground">
                                Your existing appointment will remain unchanged until your request is reviewed and approved.
                            </p>
                        </form>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
