import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Plus, Search, UserPlus, UserMinus, Edit, Eye, RefreshCw, AlertCircle, Database, CheckCircle, User, Mail, Shield, Calendar, Activity } from "lucide-react";
import { User as UserType } from "@/types";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const UserManagement = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRole, setSelectedRole] = useState("all");
    const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [operationLoading, setOperationLoading] = useState<{ [key: string]: boolean }>({});

    // State for new user form
    const [newUser, setNewUser] = useState({
        name: "",
        email: "",
        role: "user" as "user" | "staff" | "admin",
        phone: "",
        department: "",
        password: ""
    });

    // State for edit user form
    const [editUser, setEditUser] = useState({
        id: "",
        name: "",
        email: "",
        role: "user" as "user" | "staff" | "admin",
        phone: "",
        department: "",
        status: "active" as "active" | "inactive" | "suspended"
    });

    // State for users data
    const [users, setUsers] = useState<UserType[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [debugInfo, setDebugInfo] = useState<string[]>([]);
    const [tableExists, setTableExists] = useState<boolean>(false);
    
    // State for current logged-in user
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [userStats, setUserStats] = useState({
        totalBookings: 0,
        activeBookings: 0,
        completedBookings: 0
    });

    // Add debug info
    const addDebugInfo = (info: string) => {
        setDebugInfo(prev => [...prev, `${new Date().toLocaleTimeString()}: ${info}`]);
        console.log(info);
    };

    // Get current user info
    const getCurrentUser = async () => {
        try {
            const { data: { user }, error } = await supabase.auth.getUser();
            
            if (error) {
                addDebugInfo(`Error getting current user: ${error.message}`);
                throw error;
            }
            
            if (user) {
                addDebugInfo(`Current user: ${user.email}`);
                setCurrentUser(user);
                
                // Get user profile from users table
                const { data: profileData, error: profileError } = await supabase
                    .from('users')
                    .select('*')
                    .eq('email', user.email)
                    .single();
                
                if (profileError && profileError.code !== 'PGRST116') {
                    addDebugInfo(`Error getting user profile: ${profileError.message}`);
                } else if (profileData) {
                    setCurrentUser({...user, ...profileData});
                }
                
                // Get user statistics
                await getUserStats(user.id);
            }
        } catch (error: any) {
            console.error('Error getting current user:', error);
            addDebugInfo(`Error getting current user: ${error.message}`);
        }
    };

    // Get user statistics
    const getUserStats = async (userId: string) => {
        try {
            // Get user bookings
            const { data: bookingsData, error: bookingsError } = await supabase
                .from('bookings')
                .select('*')
                .eq('user_id', userId);
                
            if (bookingsError) {
                addDebugInfo(`Error getting user bookings: ${bookingsError.message}`);
                return;
            }
            
            const totalBookings = bookingsData?.length || 0;
            const activeBookings = bookingsData?.filter(b => b.status === 'approved' || b.status === 'pending')?.length || 0;
            const completedBookings = bookingsData?.filter(b => b.status === 'completed')?.length || 0;
            
            setUserStats({
                totalBookings,
                activeBookings,
                completedBookings
            });
            
            addDebugInfo(`User stats: ${JSON.stringify({totalBookings, activeBookings, completedBookings})}`);
        } catch (error: any) {
            console.error('Error getting user stats:', error);
            addDebugInfo(`Error getting user stats: ${error.message}`);
        }
    };

    // Check if table exists and create if it doesn't
    const checkAndCreateTable = async () => {
        try {
            addDebugInfo("Checking if users table exists...");
            
            // Check if table exists
            const { data, error } = await supabase
                .from('users')
                .select('count', { count: 'exact', head: true });
                
            if (error) {
                addDebugInfo(`Table check error: ${error.message}`);
                
                // If table doesn't exist, create it
                if (error.message.includes('does not exist')) {
                    addDebugInfo("Users table does not exist. Creating table...");
                    await createUsersTable();
                } else {
                    throw error;
                }
            } else {
                addDebugInfo(`Users table exists. Count: ${data}`);
                setTableExists(true);
            }
        } catch (error: any) {
            console.error('Error checking table:', error);
            addDebugInfo(`Error checking table: ${error.message}`);
            setError(`Failed to check table: ${error.message}`);
        }
    };

    // Create users table
    const createUsersTable = async () => {
        try {
            addDebugInfo("Creating users table...");
            
            // This SQL creates the table with all required columns
            const createTableSQL = `
                CREATE TABLE IF NOT EXISTS users (
                    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    role TEXT DEFAULT 'user',
                    status TEXT DEFAULT 'active',
                    phone TEXT,
                    department TEXT,
                    password TEXT NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                    last_login TIMESTAMP WITH TIME ZONE
                );
                
                ALTER TABLE users ENABLE ROW LEVEL SECURITY;
                
                CREATE POLICY "Enable all operations for users" ON users
                    FOR ALL USING (true) WITH CHECK (true);
                    
                CREATE OR REPLACE FUNCTION handle_updated_at()
                RETURNS TRIGGER AS $$                 BEGIN
                    NEW.updated_at = NOW();
                    RETURN NEW;
                END;
                $$ LANGUAGE plpgsql;
                
                CREATE TRIGGER handle_users_updated_at
                    BEFORE UPDATE ON users
                    FOR EACH ROW
                    EXECUTE FUNCTION handle_updated_at();
            `;
            
            // Try to execute the SQL using Supabase RPC (if available)
            const { error } = await supabase.rpc('exec_sql', { sql: createTableSQL });
            
            if (error) {
                addDebugInfo(`Error creating table: ${error.message}`);
                
                // If RPC is not available, show the SQL to run manually
                setError(`Please run this SQL manually in Supabase SQL Editor:\n${createTableSQL}`);
                throw error;
            }
            
            addDebugInfo("Users table created successfully");
            setTableExists(true);
            toast.success("Users table created successfully");
        } catch (error: any) {
            console.error('Error creating table:', error);
            addDebugInfo(`Error creating table: ${error.message}`);
            
            // Show the SQL that needs to be run manually
            const createTableSQL = `
                CREATE TABLE IF NOT EXISTS users (
                    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    role TEXT DEFAULT 'user',
                    status TEXT DEFAULT 'active',
                    phone TEXT,
                    department TEXT,
                    password TEXT NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                    last_login TIMESTAMP WITH TIME ZONE
                );
                
                ALTER TABLE users ENABLE ROW LEVEL SECURITY;
                
                CREATE POLICY "Enable all operations for users" ON users
                    FOR ALL USING (true) WITH CHECK (true);
            `;
            
            setError(`Failed to create table automatically. Please run this SQL manually in Supabase SQL Editor:\n${createTableSQL}`);
            toast.error("Failed to create table. Please check the error details.");
        }
    };

    // Fetch users from Supabase
    useEffect(() => {
        const initialize = async () => {
            await getCurrentUser(); // Get current user first
            await checkAndCreateTable();
            await fetchUsers();
        };
        
        initialize();
    }, []);

    const fetchUsers = async (showToast = true) => {
        try {
            setLoading(true);
            setError(null);
            addDebugInfo("Fetching users from Supabase...");
            
            // Check if we can connect to Supabase
            const { data: testData, error: testError } = await supabase.from('users').select('count', { count: 'exact', head: true });
            
            if (testError) {
                addDebugInfo(`Connection test failed: ${testError.message}`);
                throw testError;
            }
            
            addDebugInfo(`Connection successful. Found ${testData} users in total.`);
            
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                addDebugInfo(`Error fetching users: ${error.message}`);
                throw error;
            }

            addDebugInfo(`Successfully fetched ${data?.length || 0} users from Supabase.`);
            console.log('Fetched users:', data);

            // Transform data to match User interface
            const transformedUsers: UserType[] = data.map(item => ({
                id: item.id,
                name: item.name || "Unknown",
                email: item.email || "No email",
                role: item.role || "user",
                status: item.status || "active",
                createdAt: item.created_at,
                lastLogin: item.last_login,
                phone: item.phone,
                department: item.department
            }));

            setUsers(transformedUsers);
            addDebugInfo(`Transformed ${transformedUsers.length} users successfully.`);
            
            if (showToast) {
                toast.success("Users loaded successfully");
            }
        } catch (error: any) {
            console.error('Error fetching users:', error);
            setError(`Failed to fetch users: ${error.message || error}`);
            addDebugInfo(`Error details: ${JSON.stringify(error, null, 2)}`);
            
            if (showToast) {
                toast.error(`Failed to load users: ${error.message || error}`);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await getCurrentUser(); // Refresh current user info
        await fetchUsers();
        setRefreshing(false);
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = selectedRole === "all" || user.role === selectedRole;
        return matchesSearch && matchesRole;
    });

    // Function to handle adding new user
    const handleAddUser = async () => {
        // Validation
        if (!newUser.name.trim()) {
            toast.error("Name is required");
            return;
        }

        if (!newUser.email.trim()) {
            toast.error("Email is required");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(newUser.email)) {
            toast.error("Invalid email format");
            return;
        }

        if (!newUser.password.trim()) {
            toast.error("Password is required");
            return;
        }

        if (newUser.password.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }

        try {
            addDebugInfo("Adding new user...");
            addDebugInfo(`User data: ${JSON.stringify(newUser, null, 2)}`);
            
            // First check if user with this email already exists
            const { data: existingUser, error: checkError } = await supabase
                .from('users')
                .select('id')
                .eq('email', newUser.email)
                .single();
                
            if (checkError && checkError.code !== 'PGRST116') { // PGRST116 = no rows returned
                addDebugInfo(`Error checking existing user: ${checkError.message}`);
                throw checkError;
            }
            
            if (existingUser) {
                addDebugInfo(`User with email ${newUser.email} already exists`);
                toast.error("User with this email already exists");
                return;
            }
            
            const { data, error } = await supabase
                .from('users')
                .insert([
                    {
                        name: newUser.name,
                        email: newUser.email,
                        role: newUser.role,
                        status: "active",
                        phone: newUser.phone,
                        department: newUser.department,
                        password: newUser.password, // In production, hash this password
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    }
                ])
                .select();

            if (error) {
                addDebugInfo(`Error adding user: ${error.message}`);
                addDebugInfo(`Error details: ${JSON.stringify(error, null, 2)}`);
                throw error;
            }

            addDebugInfo("User added successfully");
            console.log('Added user:', data);

            // Transform and add to local state
            if (data && data.length > 0) {
                const user: UserType = {
                    id: data[0].id,
                    name: data[0].name,
                    email: data[0].email,
                    role: data[0].role,
                    status: data[0].status,
                    createdAt: data[0].created_at,
                    lastLogin: data[0].last_login,
                    phone: data[0].phone,
                    department: data[0].department
                };
                setUsers([user, ...users]);
                toast.success("User added successfully");
            }

            // Reset form and close dialog
            setNewUser({
                name: "",
                email: "",
                role: "user",
                phone: "",
                department: "",
                password: ""
            });
            setIsAddDialogOpen(false);
        } catch (error: any) {
            console.error('Error adding user:', error);
            toast.error(`Failed to add user: ${error.message}`);
        }
    };

    // Function to test connection
    const testConnection = async () => {
        try {
            setDebugInfo([]);
            setError(null);
            addDebugInfo("Testing Supabase connection...");
            
            const { data, error } = await supabase.from('users').select('count', { count: 'exact', head: true });
            
            if (error) {
                addDebugInfo(`Connection test failed: ${error.message}`);
                setError(`Connection test failed: ${error.message}`);
                toast.error("Connection to Supabase failed");
            } else {
                addDebugInfo(`Connection successful. Total users: ${data}`);
                setError(`Connection successful. Total users: ${data}`);
                toast.success("Connection to Supabase successful");
            }
        } catch (error: any) {
            addDebugInfo(`Test error: ${error.message}`);
            setError(`Test error: ${error.message}`);
            toast.error("Error testing connection");
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "active":
                return <Badge className="bg-green-500">Active</Badge>;
            case "inactive":
                return <Badge variant="secondary">Inactive</Badge>;
            case "suspended":
                return <Badge variant="destructive">Suspended</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case "admin":
                return <Badge className="bg-red-500">Admin</Badge>;
            case "staff":
                return <Badge className="bg-blue-500">Staff</Badge>;
            case "user":
                return <Badge className="bg-gray-500">User</Badge>;
            default:
                return <Badge variant="outline">{role}</Badge>;
        }
    };

    return (
        <div className="space-y-6 p-6">
            {/* Current User Card */}
            {currentUser && (
                <Card className="bg-blue-50 border-blue-200">
                    <CardHeader>
                        <CardTitle className="text-blue-800 flex items-center">
                            <User className="h-5 w-5 mr-2" />
                            Current User Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4 text-blue-600" />
                                    <span className="font-medium">Name</span>
                                </div>
                                <p className="text-sm text-blue-700">{currentUser.name || currentUser.user_metadata?.name || "Not specified"}</p>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-blue-600" />
                                    <span className="font-medium">Email</span>
                                </div>
                                <p className="text-sm text-blue-700">{currentUser.email}</p>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Shield className="h-4 w-4 text-blue-600" />
                                    <span className="font-medium">Role</span>
                                </div>
                                <div className="text-sm text-blue-700">
                                    {getRoleBadge(currentUser.role || currentUser.user_metadata?.role || "user")}
                                </div>
                            </div>
                        </div>
                        
                        {/* User Statistics */}
                        <div className="mt-4 pt-4 border-t border-blue-200">
                            <h4 className="font-medium text-blue-800 mb-3">Your Statistics</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-white p-3 rounded-lg border border-blue-100">
                                    <div className="flex items-center gap-2">
                                        <Activity className="h-4 w-4 text-blue-600" />
                                        <span className="text-sm font-medium text-blue-800">Total Bookings</span>
                                    </div>
                                    <p className="text-2xl font-bold text-blue-600 mt-1">{userStats.totalBookings}</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-blue-100">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-green-600" />
                                        <span className="text-sm font-medium text-blue-800">Active Bookings</span>
                                    </div>
                                    <p className="text-2xl font-bold text-green-600 mt-1">{userStats.activeBookings}</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-blue-100">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="h-4 w-4 text-purple-600" />
                                        <span className="text-sm font-medium text-blue-800">Completed Bookings</span>
                                    </div>
                                    <p className="text-2xl font-bold text-purple-600 mt-1">{userStats.completedBookings}</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Header */}
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>User Management</CardTitle>
                            <CardDescription>Manage all users in the system</CardDescription>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={testConnection}>
                                <Database className="h-4 w-4 mr-2" />
                                Test Connection
                            </Button>
                            <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
                                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                                Refresh
                            </Button>
                            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button>
                                        <UserPlus className="h-4 w-4 mr-2" />
                                        Add User
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Add New User</DialogTitle>
                                        <DialogDescription>
                                            Create a new user account with the specified details.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="name" className="text-right">Name</Label>
                                            <Input
                                                id="name"
                                                className="col-span-3"
                                                placeholder="Full name"
                                                value={newUser.name}
                                                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="email" className="text-right">Email</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                className="col-span-3"
                                                placeholder="Email address"
                                                value={newUser.email}
                                                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="password" className="text-right">Password</Label>
                                            <Input
                                                id="password"
                                                type="password"
                                                className="col-span-3"
                                                placeholder="Password"
                                                value={newUser.password}
                                                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="role" className="text-right">Role</Label>
                                            <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value as "user" | "staff" | "admin" })}>
                                                <SelectTrigger className="col-span-3">
                                                    <SelectValue placeholder="Select role" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="user">User</SelectItem>
                                                    <SelectItem value="staff">Staff</SelectItem>
                                                    <SelectItem value="admin">Admin</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="phone" className="text-right">Phone</Label>
                                            <Input
                                                id="phone"
                                                className="col-span-3"
                                                placeholder="Phone number"
                                                value={newUser.phone}
                                                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="department" className="text-right">Department</Label>
                                            <Input
                                                id="department"
                                                className="col-span-3"
                                                placeholder="Department"
                                                value={newUser.department}
                                                onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                                            Cancel
                                        </Button>
                                        <Button onClick={handleAddUser}>
                                            Add User
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>
                </CardHeader>
            </Card>


            {/* Error Display */}
            {error && (
                <Card className="bg-red-50 border-red-200">
                    <CardHeader>
                        <CardTitle className="text-red-800 flex items-center">
                            <AlertCircle className="h-5 w-5 mr-2" />
                            Error
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-red-700 mb-4 whitespace-pre-wrap">{error}</div>
                        <div className="flex gap-2">
                            <Button
                                onClick={() => fetchUsers()}
                                className="bg-red-600 hover:bg-red-700 text-white"
                            >
                                Retry
                            </Button>
                            {!tableExists && (
                                <Button
                                    onClick={createUsersTable}
                                    variant="outline"
                                >
                                    Create Users Table
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search users..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <Select value={selectedRole} onValueChange={setSelectedRole}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue placeholder="Filter by role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Roles</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="staff">Staff</SelectItem>
                                <SelectItem value="user">User</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Users Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Users ({filteredUsers.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center items-center h-32">
                            <p>Loading users...</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Department</TableHead>
                                    <TableHead>Last Login</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredUsers.length > 0 ? (
                                    filteredUsers.map((user) => (
                                        <TableRow key={user.id}>
                                            <TableCell className="font-medium">{user.name}</TableCell>
                                            <TableCell>{user.email}</TableCell>
                                            <TableCell>{getRoleBadge(user.role)}</TableCell>
                                            <TableCell>{getStatusBadge(user.status)}</TableCell>
                                            <TableCell>{user.department || "-"}</TableCell>
                                            <TableCell>{user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : "Never"}</TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0" disabled={operationLoading[user.id]}>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => setSelectedUser(user)}>
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => {
                                                            setEditUser({
                                                                id: user.id,
                                                                name: user.name,
                                                                email: user.email,
                                                                role: user.role,
                                                                phone: user.phone || "",
                                                                department: user.department || "",
                                                                status: user.status
                                                            });
                                                            setIsEditDialogOpen(true);
                                                        }}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit User
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => {
                                                                if (confirm("Are you sure you want to delete this user?")) {
                                                                    setOperationLoading({ ...operationLoading, [user.id]: true });
                                                                    supabase
                                                                        .from('users')
                                                                        .delete()
                                                                        .eq('id', user.id)
                                                                        .then(({ error }) => {
                                                                            if (error) {
                                                                                toast.error(`Failed to delete user: ${error.message}`);
                                                                            } else {
                                                                                setUsers(users.filter(u => u.id !== user.id));
                                                                                toast.success("User deleted successfully");
                                                                            }
                                                                        })
                                                                        .finally(() => {
                                                                            setOperationLoading({ ...operationLoading, [user.id]: false });
                                                                        });
                                                                }
                                                            }}
                                                            className="text-red-600"
                                                            disabled={operationLoading[user.id]}
                                                        >
                                                            <UserMinus className="mr-2 h-4 w-4" />
                                                            Delete User
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8">
                                            <p className="text-muted-foreground">No users found</p>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Try adjusting your search or filters
                                            </p>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* User Details Dialog */}
            <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>User Details</DialogTitle>
                    </DialogHeader>
                    {selectedUser && (
                        <div className="space-y-4">
                            <div>
                                <Label className="text-sm font-medium">Name</Label>
                                <p className="text-sm text-muted-foreground">{selectedUser.name}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Email</Label>
                                <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Role</Label>
                                <div className="mt-1">{getRoleBadge(selectedUser.role)}</div>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Status</Label>
                                <div className="mt-1">{getStatusBadge(selectedUser.status)}</div>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Department</Label>
                                <p className="text-sm text-muted-foreground">{selectedUser.department || "Not specified"}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Phone</Label>
                                <p className="text-sm text-muted-foreground">{selectedUser.phone || "Not provided"}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Member Since</Label>
                                <p className="text-sm text-muted-foreground">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Last Login</Label>
                                <p className="text-sm text-muted-foreground">
                                    {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleDateString() : "Never"}
                                </p>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSelectedUser(null)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit User Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Update user information and settings.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-name" className="text-right">Name</Label>
                            <Input
                                id="edit-name"
                                className="col-span-3"
                                value={editUser.name}
                                onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-email" className="text-right">Email</Label>
                            <Input
                                id="edit-email"
                                type="email"
                                className="col-span-3"
                                value={editUser.email}
                                onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-role" className="text-right">Role</Label>
                            <Select value={editUser.role} onValueChange={(value) => setEditUser({ ...editUser, role: value as "user" | "staff" | "admin" })}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="user">User</SelectItem>
                                    <SelectItem value="staff">Staff</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-status" className="text-right">Status</Label>
                            <Select value={editUser.status} onValueChange={(value) => setEditUser({ ...editUser, status: value as "active" | "inactive" | "suspended" })}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                    <SelectItem value="suspended">Suspended</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-phone" className="text-right">Phone</Label>
                            <Input
                                id="edit-phone"
                                className="col-span-3"
                                value={editUser.phone}
                                onChange={(e) => setEditUser({ ...editUser, phone: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-department" className="text-right">Department</Label>
                            <Input
                                id="edit-department"
                                className="col-span-3"
                                value={editUser.department}
                                onChange={(e) => setEditUser({ ...editUser, department: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={async () => {
                            try {
                                const { error } = await supabase
                                    .from('users')
                                    .update({
                                        name: editUser.name,
                                        email: editUser.email,
                                        role: editUser.role,
                                        status: editUser.status,
                                        phone: editUser.phone,
                                        department: editUser.department
                                    })
                                    .eq('id', editUser.id);

                                if (error) {
                                    toast.error(`Failed to update user: ${error.message}`);
                                } else {
                                    setUsers(users.map(user => 
                                        user.id === editUser.id ? { ...user, ...editUser } : user
                                    ));
                                    toast.success("User updated successfully");
                                    setIsEditDialogOpen(false);
                                }
                            } catch (error: any) {
                                toast.error(`Failed to update user: ${error.message}`);
                            }
                        }}>
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export { UserManagement };