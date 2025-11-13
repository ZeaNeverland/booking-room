import {
    Home,
    Users,
    Building2,
    Calendar,
    FileText,
    Settings,
    Activity,
    BarChart3,
    Bug,
    Plug,
    UserPlus,
    Mail,
} from "lucide-react";

export const adminMenuItems = [
    {
        title: "Overview",
        icon: Home,
        tab: "overview",
    },
    {
        title: "Users",
        icon: Users,
        tab: "users",
    },
    {
        title: "Rooms",
        icon: Building2,
        tab: "rooms",
    },
    {
        title: "Bookings",
        icon: Calendar,
        tab: "bookings",
    },
    {
        title: "Schedule",
        icon: Calendar,
        tab: "schedule",
    },
    {
        title: "Reports",
        icon: BarChart3,
        tab: "reports",
    },
    {
        title: "Settings",
        icon: Settings,
        tab: "settings",
    },
    {
        title: "Activity Logs",
        icon: Activity,
        tab: "logs",
    },
    {
        title: "Debug",
        icon: Bug,
        tab: "debug",
    },
    {
        title: "Supabase Test",
        icon: Plug,
        tab: "supabase-test",
    },
    {
        title: "User Test",
        icon: UserPlus,
        tab: "user-test",
    },
    {
        title: "Email Test",
        icon: Mail,
        tab: "email-test",
    },
];