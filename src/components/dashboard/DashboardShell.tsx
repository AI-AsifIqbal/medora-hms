"use client";

import type { UserRole } from "@/models/User";
import {
  Activity,
  BarChart3,
  Building2,
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  FileText,
  LayoutDashboard,
  type LucideIcon,
  Menu,
  Pill,
  Receipt,
  Stethoscope,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Link from "next/link";

import { Separator } from "../ui/separator";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";

interface DashboardShellProps {
  role: UserRole;
  userName: string;
  children: ReactNode;
}

interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
  available: boolean;
}

const navigation: Record<UserRole, NavigationItem[]> = {
  ADMIN: [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, available: true },
    { label: "Doctors", href: "/admin/doctors", icon: Stethoscope, available: false },
    { label: "Patients", href: "/admin/patients", icon: Users, available: false },
    { label: "Receptionists", href: "/admin/receptionists", icon: UserRound, available: false },
    { label: "Departments", href: "/admin/departments", icon: Building2, available: false },
    { label: "Appointments", href: "/admin/appointments", icon: CalendarDays, available: false },
    { label: "Billing", href: "/admin/billing", icon: Receipt, available: false },
    { label: "Reports", href: "/admin/reports", icon: BarChart3, available: false },
  ],

  DOCTOR: [
    { label: "Dashboard", href: "/doctor/dashboard", icon: LayoutDashboard, available: true },
    { label: "My Appointments", href: "/doctor/appointments", icon: CalendarDays, available: false },
    { label: "My Patients", href: "/doctor/patients", icon: Users, available: false },
    { label: "Medical Records", href: "/doctor/medical-records", icon: FileText, available: false },
    { label: "Prescriptions", href: "/doctor/prescriptions", icon: Pill, available: false },
    { label: "Profile", href: "/doctor/profile", icon: UserRound, available: false },
  ],

  RECEPTIONIST: [
    { label: "Dashboard", href: "/receptionist/dashboard", icon: LayoutDashboard, available: true },
    { label: "Appointments", href: "/receptionist/appointments", icon: CalendarDays, available: false },
    { label: "Patients", href: "/receptionist/patients", icon: Users, available: false },
    { label: "Doctors", href: "/receptionist/doctors", icon: Stethoscope, available: false },
    { label: "Departments", href: "/receptionist/departments", icon: Building2, available: false },
    { label: "Billing", href: "/receptionist/billing", icon: Wallet, available: false },
  ],

  PATIENT: [
    { label: "Dashboard", href: "/patient/dashboard", icon: LayoutDashboard, available: true },
    { label: "Book Appointment", href: "/patient/book-appointment", icon: CalendarPlus, available: true },
    { label: "My Appointments", href: "/patient/appointments", icon: ClipboardList, available: true },
    { label: "Medical Records", href: "/patient/medical-records", icon: FileText, available: true },
    { label: "My Prescriptions", href: "/patient/prescriptions", icon: Pill, available: true },
    { label: "My Bills", href: "/patient/bills", icon: Receipt, available: true },
    { label: "My Profile", href: "/patient/profile", icon: UserRound, available: true },
  ],
};

const roleLabels: Record<UserRole, string> = {
  ADMIN: "Administrator",
  DOCTOR: "Doctor",
  RECEPTIONIST: "Receptionist",
  PATIENT: "Patient",
};

function SidebarContent({
  role,
  userName,
}: {
  role: UserRole;
  userName: string;
}) {
  const pathname = usePathname();
  const items = navigation[role];

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Menu heading */}
      <div className="shrink-0 px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Main Menu
        </p>

        <Badge variant="secondary" className="mt-2">
          {roleLabels[role]}
        </Badge>
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          if (!item.available) {
            return (
              <div
                key={item.href}
                className="flex min-h-10 items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm text-muted-foreground/60"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="size-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>

                <Badge variant="outline" className="shrink-0 text-[10px]">
                  Soon
                </Badge>
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <Separator />

      {/* User profile */}
      <div className="shrink-0 p-4">
        <div className="flex min-w-0 items-center gap-3 rounded-lg bg-muted/60 p-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{userName}</p>
            <p className="text-xs text-muted-foreground">
              {roleLabels[role]}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardShell({
  role,
  userName,
  children,
}: DashboardShellProps) {
  return (
    <div className="min-h-[calc(100svh-4rem)] bg-muted/30">
      {/* Desktop Sidebar */}
      <aside className="fixed bottom-0 left-0 top-16 z-30 hidden w-72 border-r bg-background lg:block">
        <SidebarContent role={role} userName={userName} />
      </aside>

      {/* Main Content */}
      <div className="min-w-0 lg:pl-72">
        {/* Dashboard Header */}
        <header className="flex h-14 items-center gap-3 border-b bg-background px-4 sm:px-6">
          {/* Mobile Sidebar */}
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                />
              }
            >
              <Menu className="size-5" />
              <span className="sr-only">Open navigation menu</span>
            </SheetTrigger>

            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Medora Navigation</SheetTitle>
              </SheetHeader>

              <SidebarContent role={role} userName={userName} />
            </SheetContent>
          </Sheet>

          <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
            <Activity className="size-4 shrink-0 text-primary" />
            <span>Medora</span>
            <span>/</span>
            <span className="truncate font-medium text-foreground">
              Dashboard
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <div className="mb-6">
              <h1 className="wrap-break-word text-2xl font-bold tracking-tight">
                Welcome, {userName}
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                Here is your {roleLabels[role].toLowerCase()} workspace.
              </p>
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
