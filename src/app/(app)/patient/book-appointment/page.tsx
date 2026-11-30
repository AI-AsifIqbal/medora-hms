import BookAppointmentForm from "@/components/patient/BookAppointmentForm";
import { getAppointmentBookingOptions } from "@/lib/appointments/booking";
import { getCurrentUser } from "@/lib/current-user"
import { CalendarPlus } from "lucide-react";
import { redirect } from "next/navigation";

export const metadata = {
    title: "Book Appointment | Medora",
    description: "Book a hospital appointment with a doctor."
}

export default async function BookAppointmentPage() {
    const user = await getCurrentUser()

    if (!user) {
        redirect("/login");
    }

    if (user.role !== "PATIENT") {
        redirect("/dashboard");
    }

    const { departments, doctors } = await getAppointmentBookingOptions();

    return (
        <div className="mx-auto w-full max-w-4xl space-y-6">
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <CalendarPlus className="size-6 text-primary" />
                    <h1 className="text-2xl font-bold tracking-tight">
                        Book an Appointment
                    </h1>
                </div>

                <p className="text-sm text-muted-foreground">
                    Choose your department, preferred doctor and appointment date.
                </p>
            </div>

            <BookAppointmentForm
                departments={departments}
                doctors={doctors}
            />
        </div>
    )
}