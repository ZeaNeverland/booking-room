import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const UserCreationTest: React.FC = () => {
    const [userData, setUserData] = useState({
        name: "",
        email: "",
        role: "user" as "user" | "staff" | "admin",
        phone: "",
        department: ""
    });
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string; data?: any } | null>(null);

    const handleCreateUser = async () => {
        setLoading(true);
        setResult(null);

        try {
            // Log the data we're about to send
            console.log("Attempting to create user with data:", userData);

            const userRecord = {
                name: userData.name,
                email: userData.email,
                role: userData.role,
                status: "active",
                phone: userData.phone,
                department: userData.department,
                created_at: new Date().toISOString()
            };

            console.log("Sending to Supabase:", userRecord);

            const { data, error } = await supabase
                .from('users')
                .insert([userRecord])
                .select();

            if (error) {
                console.error("Supabase error:", error);
                setResult({
                    success: false,
                    message: `Error: ${error.message}`,
                    data: error
                });
                return;
            }

            console.log("Success response:", data);
            setResult({
                success: true,
                message: "User created successfully!",
                data: data
            });

            // Reset form
            setUserData({
                name: "",
                email: "",
                role: "user",
                phone: "",
                department: ""
            });
        } catch (err: any) {
            console.error("Unexpected error:", err);
            setResult({
                success: false,
                message: `Unexpected error: ${err.message || err}`,
                data: err
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-2xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle>User Creation Test</CardTitle>
                    <CardDescription>
                        Test component to debug user creation issues
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        <div className="grid gap-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="name" className="text-right">Name</Label>
                                <Input
                                    id="name"
                                    className="col-span-3"
                                    placeholder="Full name"
                                    value={userData.name}
                                    onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="email" className="text-right">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    className="col-span-3"
                                    placeholder="Email address"
                                    value={userData.email}
                                    onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="role" className="text-right">Role</Label>
                                <Select value={userData.role} onValueChange={(value) => setUserData({ ...userData, role: value as "user" | "staff" | "admin" })}>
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
                                    value={userData.phone}
                                    onChange={(e) => setUserData({ ...userData, phone: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="department" className="text-right">Department</Label>
                                <Input
                                    id="department"
                                    className="col-span-3"
                                    placeholder="Department"
                                    value={userData.department}
                                    onChange={(e) => setUserData({ ...userData, department: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="flex justify-center">
                            <Button
                                onClick={handleCreateUser}
                                disabled={loading}
                                className="w-full md:w-auto"
                            >
                                {loading ? "Creating User..." : "Create User"}
                            </Button>
                        </div>

                        {result && (
                            <div className={`p-4 rounded ${result.success ? "bg-green-100 border border-green-400 text-green-700" : "bg-red-100 border border-red-400 text-red-700"}`}>
                                <h3 className="font-bold text-lg mb-2">{result.success ? "Success" : "Error"}</h3>
                                <p>{result.message}</p>
                                {result.data && (
                                    <pre className="mt-2 text-xs overflow-auto max-h-40">
                                        {JSON.stringify(result.data, null, 2)}
                                    </pre>
                                )}
                            </div>
                        )}

                        <div className="p-4 bg-blue-50 border border-blue-200 rounded">
                            <h3 className="font-bold text-lg mb-2">Troubleshooting Tips</h3>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>Check browser console for detailed error messages</li>
                                <li>Verify that your Supabase database has a "users" table with the correct schema</li>
                                <li>Ensure Row Level Security (RLS) policies allow inserts</li>
                                <li>Check that your Supabase service key has proper permissions</li>
                            </ul>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default UserCreationTest;