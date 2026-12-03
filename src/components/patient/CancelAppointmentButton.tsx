"use client"

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";
import { Button } from "../ui/button";
import { XCircle } from "lucide-react";

interface CancelAppointmentButtonProps {
    appointmentId: string;
}

export default function CancelAppointmentButton({ appointmentId }: CancelAppointmentButtonProps) {
    const router = useRouter();
    const [isCancelling, setIsCancelling] = useState(false);
    const [open, setOpen] = useState(false);

    async function handleCancel() {
        try {
            setIsCancelling(true);

            const response = await fetch(`/api/appointments/${appointmentId}/cancel`, {
                method: "PATCH"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to cancel appointment.");
            }

            toast.success("Appointment cancelled successfully.");
            setOpen(false);
            router.refresh();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to cancel appointment.");
        } finally {
            setIsCancelling(false);
        }
    }

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger
                render={
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="w-full sm:w-auto"
                    />
                }
            >
                <XCircle className="mr-2 size-4" />
                Cancel Appointment
            </AlertDialogTrigger>

            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Cancel Appointment?
                    </AlertDialogTitle>

                    <AlertDialogDescription>
                        Are you sure you want to cancel this appointment?
                        This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isCancelling}>
                        Keep Appointment
                    </AlertDialogCancel>

                    <AlertDialogAction
                        variant="destructive"
                        onClick={(event) => {
                            event.preventDefault();
                            void handleCancel();
                        }}
                        disabled={isCancelling}
                    >
                        {isCancelling ? "Cancelling..." : "Yes, Cancel Appointment"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}