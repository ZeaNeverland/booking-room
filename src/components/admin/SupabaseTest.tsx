import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const SupabaseTest: React.FC = () => {
    const [testResult, setTestResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const testSupabaseConnection = async () => {
        setLoading(true);
        setError(null);
        setTestResult(null);

        try {
            // Test 1: Check if we can connect to Supabase
            const { data: { user }, error: authError } = await supabase.auth.getUser();

            if (authError) {
                throw new Error(`Auth Error: ${authError.message}`);
            }

            // Test 2: Try to fetch data from users table
            const { data: users, error: usersError } = await supabase
                .from('users')
                .select('*')
                .limit(1);

            if (usersError) {
                throw new Error(`Users Table Error: ${usersError.message}`);
            }

            // Test 3: Try to fetch data from rooms table
            const { data: rooms, error: roomsError } = await supabase
                .from('rooms')
                .select('*')
                .limit(1);

            if (roomsError) {
                throw new Error(`Rooms Table Error: ${roomsError.message}`);
            }

            // Test 4: Try to fetch data from bookings table
            const { data: bookings, error: bookingsError } = await supabase
                .from('bookings')
                .select('*')
                .limit(1);

            if (bookingsError) {
                throw new Error(`Bookings Table Error: ${bookingsError.message}`);
            }

            setTestResult({
                connection: "SUCCESS",
                auth: user ? "Authenticated" : "Not Authenticated",
                users: users ? `Found ${users.length} user(s)` : "No users found",
                rooms: rooms ? `Found ${rooms.length} room(s)` : "No rooms found",
                bookings: bookings ? `Found ${bookings.length} booking(s)` : "No bookings found",
                timestamp: new Date().toISOString()
            });
        } catch (err: any) {
            console.error("Supabase test error:", err);
            setError(err.message || "Unknown error occurred");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Run the test automatically when component mounts
        testSupabaseConnection();
    }, []);

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle>Supabase Connection Test</CardTitle>
                    <CardDescription>
                        This tool tests the connection to your Supabase database and verifies access to key tables.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        <div className="flex justify-center">
                            <Button
                                onClick={testSupabaseConnection}
                                disabled={loading}
                                className="w-full md:w-auto"
                            >
                                {loading ? "Testing Connection..." : "Test Supabase Connection"}
                            </Button>
                        </div>

                        {error && (
                            <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                                <h3 className="font-bold text-lg mb-2">Connection Error</h3>
                                <p>{error}</p>
                                <p className="mt-2 text-sm">
                                    Please check your environment variables and network connection.
                                </p>
                            </div>
                        )}

                        {testResult && (
                            <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded">
                                <h3 className="font-bold text-lg mb-2">Connection Successful!</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <p><strong>Connection Status:</strong> {testResult.connection}</p>
                                        <p><strong>Authentication:</strong> {testResult.auth}</p>
                                        <p><strong>Users Table:</strong> {testResult.users}</p>
                                    </div>
                                    <div>
                                        <p><strong>Rooms Table:</strong> {testResult.rooms}</p>
                                        <p><strong>Bookings Table:</strong> {testResult.bookings}</p>
                                        <p><strong>Test Time:</strong> {new Date(testResult.timestamp).toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="p-4 bg-blue-50 border border-blue-200 rounded">
                            <h3 className="font-bold text-lg mb-2">Troubleshooting Tips</h3>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>Check that your <code className="bg-gray-100 px-1 rounded">.env</code> file contains correct Supabase credentials</li>
                                <li>Verify that your Supabase project URL and anon key are correct</li>
                                <li>Ensure your database tables (users, rooms, bookings) exist</li>
                                <li>Check browser console for any network errors</li>
                                <li>Confirm that your Supabase project has the correct Row Level Security (RLS) policies</li>
                            </ul>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default SupabaseTest;