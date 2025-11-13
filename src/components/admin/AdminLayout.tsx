import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { adminMenuItems } from "./menuItems.ts";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarProvider,
    SidebarRail,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { DoorOpen, LogOut, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DashboardOverview } from "./DashboardOverview";
import { UserManagement } from "./UserManagement";
import { RoomManagement } from "./RoomManagement";
import BookingManagement from "./BookingManagement";
import ScheduleManagement from "./ScheduleManagement";
import { ReportGeneration } from "./ReportGeneration";
import { SystemSettings } from "./SystemSettings";
import { ActivityLogs } from "./ActivityLogs";
import DatabaseDebug from "./DatabaseDebug";
import SupabaseTest from "./SupabaseTest";
import UserCreationTest from "./UserCreationTest";
import EmailTest from "./EmailTest";

export function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("overview");

    // Update activeTab when URL changes
    useEffect(() => {
        const urlParams = new URLSearchParams(location.search);
        const tab = urlParams.get("tab") || "overview";
        setActiveTab(tab);
    }, [location.search]);

    const handleLogout = async () => {
        console.log('🚪 Admin logout button clicked');
        try {
            await logout();
            console.log('✅ Logout successful, navigating to login');
            navigate("/login", { replace: true });
        } catch (error) {
            console.error('❌ Logout error:', error);
        }
    };

    const handleProfileClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        console.log("Profile button clicked, navigating to /profile");
        navigate("/profile");
    };

    const handleTabChange = (value: string) => {
        setActiveTab(value);
        const newUrl = `${location.pathname}?tab=${value}`;
        navigate(newUrl);
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case "overview":
                return <DashboardOverview />;
            case "users":
                return <UserManagement />;
            case "rooms":
                return <RoomManagement />;
            case "bookings":
                return <BookingManagement />;
            case "schedule":
                return <ScheduleManagement />;
            case "reports":
                return <ReportGeneration />;
            case "settings":
                return <SystemSettings />;
            case "logs":
                return <ActivityLogs />;
            case "debug":
                return <DatabaseDebug />;
            case "supabase-test":
                return <SupabaseTest />;
            case "user-test":
                return <UserCreationTest />;
            case "email-test":
                return <EmailTest />;
            default:
                return <DashboardOverview />;
        }
    };

    return (
        <SidebarProvider className="h-screen">
            <Sidebar className="border-r w-64">
                <SidebarHeader className="p-4">
                    <div className="flex flex-col space-y-2">
                        <div className="flex items-center space-x-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                                <DoorOpen className="h-6 w-6" />
                            </div>
                            <div className="grid flex-1 text-left">
                                <span className="truncate font-bold text-lg">Admin Panel</span>
                                <span className="truncate text-sm">Sistem Manajemen</span>
                            </div>
                        </div>
                    </div>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel className="px-4 py-2 text-base font-medium">Navigation</SidebarGroupLabel>
                        <SidebarGroupContent className="px-2">
                            <SidebarMenu>
                                {adminMenuItems.map((item) => {
                                    const isActive = activeTab === item.tab;

                                    return (
                                        <SidebarMenuItem key={item.title}>
                                            <SidebarMenuButton
                                                isActive={isActive}
                                                onClick={() => handleTabChange(item.tab)}
                                                className="py-3"
                                            >
                                                <item.icon className="h-5 w-5" />
                                                <span className="text-base">{item.title}</span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter className="p-2">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton onClick={handleProfileClick} className="py-3">
                                <User className="h-5 w-5" />
                                <span className="text-base">Profil</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton onClick={handleLogout} className="py-3">
                                <LogOut className="h-5 w-5" />
                                <span className="text-base">Keluar</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                    <div className="p-4 border-t">
                        <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src="" alt={user?.name} />
                                <AvatarFallback className="text-base">{user?.name?.charAt(0) || "A"}</AvatarFallback>
                            </Avatar>
                            <div className="grid flex-1 text-left">
                                <span className="truncate font-semibold text-base">{user?.name}</span>
                                <span className="truncate text-sm text-muted-foreground capitalize">{user?.role}</span>
                            </div>
                        </div>
                    </div>
                </SidebarFooter>
                <SidebarRail />
            </Sidebar>
            <main className="flex-1 overflow-auto">
                <header className="flex h-16 items-center gap-2 border-b px-6">
                    <SidebarTrigger className="h-8 w-8" />
                    <div className="w-full flex-1">
                        <h1 className="text-xl font-bold">Admin Dashboard</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleProfileClick}
                            aria-label="Profile"
                        >
                            <User className="h-5 w-5" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleLogout}
                            aria-label="Logout"
                        >
                            <LogOut className="h-5 w-5" />
                        </Button>
                    </div>
                </header>
                <div className="p-6">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold">Dashboard Admin</h1>
                        <p className="text-lg text-muted-foreground mt-2">Selamat datang kembali, {user?.name}</p>
                    </div>

                    <div className="mt-6">
                        {renderTabContent()}
                    </div>
                </div>
            </main>
        </SidebarProvider>
    );
}