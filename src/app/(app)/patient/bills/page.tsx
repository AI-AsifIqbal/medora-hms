import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { getCurrentUser } from "@/lib/current-user"
import { getPatientBills } from "@/lib/dashboard/patient-bills"
import { CalendarDays, CircleCheck, Clock3, CreditCard, FileText, IndianRupee, Receipt, Wallet } from "lucide-react"
import { redirect } from "next/navigation"

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount)
}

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

function getPaymentStatus(status: string) {
    switch (status) {
        case "PAID":
            return {
                label: "Paid",
                variant: "default" as const,
            }

        case "PARTIALLY_PAID":
            return {
                label: "Partially Paid",
                variant: "outline" as const,
            }

        case "UNPAID":
            return {
                label: "Unpaid",
                variant: "destructive" as const,
            }

        case "REFUNDED":
            return {
                label: "Refunded",
                variant: "secondary" as const,
            }

        default:
            return {
                label: status,
                variant: "secondary" as const,
            }
    }
}

function formatPaymentMethod(method: string) {
    const methods: Record<string, string> = {
        CASH: "Cash",
        UPI: "UPI",
        CARD: "Card",
        ONLINE: "Online",
        OTHER: "Other"
    }

    return methods[method] || method;
}

export default async function PatientBillsPage() {
    const user = await getCurrentUser();

    if (!user || user.role !== "PATIENT") {
        redirect("/login");
    }

    const data = await getPatientBills(user.id);

    if (!data.hasProfile) {
        return (
            <div className="space-y-4">
                <h1 className="text-2xl font-bold tracking-tight">
                    My Bills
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
        );
    }

    const totalBills = data.bills.length;

    // Refunded bills are excluded from collected amount and outstanding balance.
    const activeBills = data.bills.filter(
        (bill) => bill.paymentStatus !== "REFUNDED"
    );

    const totalCollected = activeBills.reduce(
        (total, bill) => total + bill.amountPaid,
        0
    );

    const totalOutstanding = activeBills.reduce(
        (total, bill) => total + bill.balance,
        0
    );

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    My Bills
                </h1>

                <p className="text-sm text-muted-foreground">
                    View your hospital bills and payment history.
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="rounded-lg bg-primary/10 p-3">
                            <Receipt className="h-6 w-6 text-primary" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Total Bills
                            </p>

                            <p className="text-2xl font-bold">
                                {totalBills}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="rounded-lg bg-primary/10 p-3">
                            <Wallet className="h-6 w-6 text-primary" />
                        </div>

                        <div className="min-w-0">
                            <p className="text-sm text-muted-foreground">
                                Amount Collected
                            </p>

                            <p className="text-xl font-bold">
                                {formatCurrency(totalCollected)}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="rounded-lg bg-destructive/10 p-3">
                            <IndianRupee className="h-6 w-6 text-destructive" />
                        </div>

                        <div className="min-w-0">
                            <p className="text-sm text-muted-foreground">
                                Outstanding Balance
                            </p>

                            <p className="text-xl font-bold">
                                {formatCurrency(totalOutstanding)}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Bills List */}
            {data.bills.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <Receipt className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                        <h2 className="font-semibold">
                            No bills found
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Your hospital bills will appear here when
                            they are generated.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-5">
                    {data.bills.map((bill, index) => {
                        const status = getPaymentStatus(bill.paymentStatus)

                        return (
                            <Card key={bill.id}>
                                <CardHeader>
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div className="space-y-2">
                                            <CardTitle className="flex items-center gap-2 text-lg">
                                                <Receipt className="h-5 w-5 text-primary" />
                                                Bill #{index + 1}
                                            </CardTitle>

                                            <CardDescription>
                                                Generated on{" "}
                                                {formatDate(bill.createdAt)}
                                            </CardDescription>
                                        </div>

                                        <Badge variant={status.variant}>
                                            {status.label}
                                        </Badge>
                                    </div>

                                    <div className="grid gap-3 pt-3 text-sm sm:grid-cols-2">
                                        <div className="flex items-center gap-2">
                                            <CalendarDays className="h-4 w-4 text-muted-foreground" />

                                            <span className="text-muted-foreground">
                                                Appointment:
                                            </span>

                                            <span className="font-medium">
                                                {formatDate(bill.appointmentDate)}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <CreditCard className="h-4 w-4 text-muted-foreground" />

                                            <span className="text-muted-foreground">
                                                Payment Method:
                                            </span>

                                            <span className="font-medium">
                                                {formatPaymentMethod(bill.paymentMethod)}
                                            </span>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-5">
                                    {/* Bill Items */}
                                    <div className="space-y-3">
                                        <h3 className="font-semibold">
                                            Bill Details
                                        </h3>

                                        <div className="overflow-x-auto rounded-lg border">
                                            <table className="w-full text-sm">
                                                <thead className="bg-muted/50">
                                                    <tr className="text-left">
                                                        <th className="px-4 py-3 font-medium">
                                                            Description
                                                        </th>

                                                        <th className="px-4 py-3 text-center font-medium">
                                                            Qty
                                                        </th>

                                                        <th className="px-4 py-3 text-right font-medium">
                                                            Unit Price
                                                        </th>

                                                        <th className="px-4 py-3 text-right font-medium">
                                                            Amount
                                                        </th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {bill.items.map(
                                                        (item, itemIndex) => (
                                                            <tr key={itemIndex} className="border-t" >
                                                                <td className="px-4 py-3">
                                                                    {item.description}
                                                                </td>

                                                                <td className="px-4 py-3 text-center">
                                                                    {item.quantity}
                                                                </td>

                                                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                                                    {formatCurrency(item.unitPrice)}
                                                                </td>

                                                                <td className="px-4 py-3 text-right font-medium whitespace-nowrap">
                                                                    {formatCurrency(item.subtotal)}
                                                                </td>
                                                            </tr>
                                                        )
                                                    )}
                                                </tbody>

                                                <tfoot className="border-t bg-muted/30">
                                                    <tr>
                                                        <td colSpan={3} className="px-4 py-3 text-right font-semibold">
                                                            Total Amount
                                                        </td>

                                                        <td className="px-4 py-3 text-right font-bold whitespace-nowrap">
                                                            {formatCurrency(bill.totalAmount)}
                                                        </td>
                                                    </tr>
                                                </tfoot>
                                            </table>
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Payment Summary */}
                                    <div className="space-y-3">
                                        <h3 className="font-semibold">
                                            Payment Summary
                                        </h3>

                                        <div className="grid gap-3 sm:grid-cols-3">
                                            <div className="rounded-lg bg-muted/50 p-4">
                                                <p className="text-xs text-muted-foreground">
                                                    Total Amount
                                                </p>

                                                <p className="mt-1 text-lg font-bold">
                                                    {formatCurrency(bill.totalAmount)}
                                                </p>
                                            </div>

                                            <div className="rounded-lg bg-muted/50 p-4">
                                                <p className="text-xs text-muted-foreground">
                                                    Amount Paid
                                                </p>

                                                <p className="mt-1 text-lg font-bold">
                                                    {formatCurrency(bill.amountPaid)}
                                                </p>
                                            </div>

                                            <div className="rounded-lg bg-muted/50 p-4">
                                                <p className="text-xs text-muted-foreground">
                                                    {bill.paymentStatus === "REFUNDED" ? "Balance" : "Remaining Balance"}
                                                </p>

                                                <p className="mt-1 text-lg font-bold">
                                                    {bill.paymentStatus === "REFUNDED" ? "Refunded" : formatCurrency(bill.balance)}
                                                </p>
                                            </div>
                                        </div>

                                        {bill.paidAt && (
                                            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                                                <CircleCheck className="h-4 w-4 text-primary" />

                                                <span>
                                                    Payment recorded on{" "}
                                                    {formatDate(bill.paidAt)}
                                                </span>
                                            </div>
                                        )}

                                        {bill.paymentStatus === "UNPAID" && (
                                            <div className="flex items-center gap-2 rounded-lg bg-destructive/5 p-3 text-sm text-destructive">
                                                <Clock3 className="h-4 w-4 shrink-0" />

                                                Payment is pending.
                                            </div>
                                        )}

                                        {bill.paymentStatus === "PARTIALLY_PAID" && (
                                            <div className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm">
                                                <Clock3 className="h-4 w-4 shrink-0" />

                                                A partial payment has been recorded.
                                                The remaining balance is outstanding.
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
