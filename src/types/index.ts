export interface User {
    id: string;
    name: string;
    email: string;
    role: "user" | "staff" | "admin";
    status: "active" | "inactive" | "suspended";
    createdAt: string;
    lastLogin?: string;
    phone?: string;
    department?: string;
}

export interface Room {
    id: string;
    name: string;
    description?: string;
    created_at?: string;
}

export interface Booking {
    id: string;
    userId: string;
    userName: string;
    roomId: string;
    roomName: string;
    date: string;
    startTime: string;
    endTime: string;
    status: "pending" | "approved" | "rejected" | "completed" | "cancelled";
    purpose: string;
    attendees: number;
    createdAt: string;
    updatedAt: string;
}

export interface Report {
    id: string;
    title: string;
    type: "booking" | "revenue" | "customer" | "activity" | "daily" | "weekly" | "monthly" | "yearly" | "custom";
    dateRange: {
        start: string;
        end: string;
    };
    description: string;
    data?: any;
    generatedAt: string;
    generatedBy: string;
}

export interface SystemLog {
    id: string;
    timestamp: string;
    level: "info" | "warning" | "error" | "debug";
    message: string;
    userId?: string;
    userName?: string;
    action: string;
    details?: any;
}

export interface SystemSettings {
    id: string;
    key: string;
    value: string;
    description: string;
    category: "general" | "booking" | "notification" | "security";
    updatedAt: string;
    updatedBy: string;
}

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: "info" | "success" | "warning" | "error";
    userId?: string;
    isRead: boolean;
    createdAt: string;
}

export interface SupportTicket {
    id: string;
    userId: string;
    userName: string;
    subject: string;
    description: string;
    status: "open" | "in_progress" | "resolved" | "closed";
    priority: "low" | "medium" | "high" | "urgent";
    createdAt: string;
    updatedAt: string;
    assignedTo?: string;
}

export interface Schedule {
    id: string;
    roomId: string;
    roomName: string;
    dayOfWeek: "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";
    startTime: string;
    endTime: string;
    isAvailable: boolean;
    maxBookingDuration?: number; // dalam menit
    notes?: string;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
}

export interface RoomCreateInput {
    name: string;
    description?: string;
}

export interface RoomUpdateInput {
    name?: string;
    description?: string;
}

export interface ScheduleCreateInput {
    roomId: string;
    dayOfWeek: "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";
    startTime: string;
    endTime: string;
    isAvailable: boolean;
    maxBookingDuration?: number;
    notes?: string;
}

export interface ScheduleUpdateInput {
    dayOfWeek?: "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";
    startTime?: string;
    endTime?: string;
    isAvailable?: boolean;
    maxBookingDuration?: number;
    notes?: string;
}



