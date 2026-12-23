import {
  Activity,
  Building2,
  CalendarDays,
  CreditCard,
  FileText,
  LayoutDashboard,
  LineChart,
  MessageSquareText,
  Pill,
  Stethoscope,
  Ticket,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

const PATIENT_NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard/patient", icon: LayoutDashboard }],
  },
  {
    label: "Care",
    items: [
      { label: "My Appointments", href: "/dashboard/patient/appointments", icon: CalendarDays },
      { label: "Saved Specialists", href: "/dashboard/patient/saved", icon: Stethoscope },
      { label: "Payments & Receipts", href: "/dashboard/patient/payments", icon: CreditCard },
      { label: "Prescriptions", href: "/dashboard/patient/prescriptions", icon: Pill },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Support Tickets", href: "/dashboard/patient/tickets", icon: Ticket },
      { label: "Profile Settings", href: "/profile", icon: Users },
    ],
  },
];

const OPERATOR_NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard/operator", icon: LayoutDashboard }],
  },
  {
    label: "Practice",
    items: [
      { label: "Schedule & Slots", href: "/dashboard/operator/schedule", icon: CalendarDays },
      { label: "Patients Queue", href: "/dashboard/operator/patients", icon: Stethoscope },
      { label: "Prescriptions", href: "/dashboard/operator/prescriptions", icon: FileText },
      { label: "Support Tickets", href: "/dashboard/operator/tickets", icon: MessageSquareText },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Analytics & Earnings", href: "/dashboard/operator/analytics", icon: LineChart },
      { label: "Profile Settings", href: "/profile", icon: Users },
    ],
  },
];

const ADMIN_NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard }],
  },
  {
    label: "Platform",
    items: [
      { label: "Doctor Verification", href: "/dashboard/admin/doctors", icon: Stethoscope },
      { label: "Users", href: "/dashboard/admin/users", icon: Users },
      { label: "Appointments", href: "/dashboard/admin/appointments", icon: CalendarDays },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { label: "Departments", href: "/dashboard/admin/departments", icon: Activity },
      { label: "Clinics", href: "/dashboard/admin/clinics", icon: Building2 },
    ],
  },
  {
    label: "Finance & Support",
    items: [
      { label: "Transactions", href: "/dashboard/admin/transactions", icon: Wallet },
      { label: "Support Tickets", href: "/dashboard/admin/support", icon: MessageSquareText },
      { label: "Contact Enquiries", href: "/dashboard/admin/contact", icon: MessageSquareText },
      { label: "Analytics", href: "/dashboard/admin/analytics", icon: LineChart },
      { label: "Profile Settings", href: "/profile", icon: Users },
    ],
  },
];

export function navForRole(role?: string): NavGroup[] {
  switch ((role ?? "").toUpperCase()) {
    case "ADMIN":
      return ADMIN_NAV;
    case "DOCTOR":
      return OPERATOR_NAV;
    default:
      return PATIENT_NAV;
  }
}

export const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Administrator",
  DOCTOR: "Specialist",
  PATIENT: "Patient",
};
