import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/use-toast";

export default function Auth() {
    const navigate = useNavigate();
    const { login, register: authRegister } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        // Add a timeout to prevent indefinite loading
        const timeoutId = setTimeout(() => {
            if (loading) {
                setLoading(false);
                toast({
                    title: "Login Timeout",
                    description: "Login is taking longer than expected. Please check your internet connection and try again.",
                    variant: "destructive",
                });
            }
        }, 15000); // 15 seconds timeout

        try {
            const result = await login(email, password);

            // Clear the timeout since we got a response
            clearTimeout(timeoutId);

            if (result.success && result.user) {
                toast({
                    title: "Login Successful",
                    description: `Welcome back, ${result.user.name}!`,
                });

                // Add a small delay to ensure state is set before navigation
                setTimeout(() => {
                    // Redirect based on user role
                    if (result.user?.role === 'admin') {
                        navigate('/admin/dashboard');
                    } else if (result.user?.role === 'staff') {
                        navigate('/staff/dashboard');
                    } else {
                        navigate('/');
                    }
                }, 500);
            } else {
                toast({
                    title: "Login Failed",
                    description: result.error || 'Invalid credentials. Please make sure you have registered an account first.',
                    variant: "destructive",
                });

                // Add specific handling for email validation errors
                if (result.error?.includes('Email address is invalid') || result.error?.includes('format email tidak valid')) {
                    toast({
                        title: "Email Format Error",
                        description: "Format email tidak valid. Pastikan Anda memasukkan alamat email yang benar.",
                        variant: "destructive",
                    });
                }
            }
        } catch (error: any) {
            clearTimeout(timeoutId);
            toast({
                title: "Error",
                description: error.message || 'An unexpected error occurred',
                variant: "destructive",
            });
        } finally {
            // Only set loading to false if we haven't already timed out
            if (loading) {
                setLoading(false);
            }
        }
    };

    const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const fullName = formData.get("fullName") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;
        const confirmPassword = formData.get("confirmPassword") as string;

        if (password !== confirmPassword) {
            toast({
                title: "Error",
                description: "Passwords do not match",
                variant: "destructive",
            });
            setLoading(false);
            return;
        }

        if (password.length < 6) {
            toast({
                title: "Error",
                description: "Password must be at least 6 characters",
                variant: "destructive",
            });
            setLoading(false);
            return;
        }

        // Add a timeout to prevent indefinite loading
        const timeoutId = setTimeout(() => {
            if (loading) {
                setLoading(false);
                toast({
                    title: "Registration Timeout",
                    description: "Registration is taking longer than expected. Please check your internet connection and try again.",
                    variant: "destructive",
                });
            }
        }, 20000); // 20 seconds timeout for registration

        try {
            const result = await authRegister(fullName, email, password);

            // Clear the timeout since we got a response
            clearTimeout(timeoutId);

            if (result.success) {
                toast({
                    title: "Registration Successful",
                    description: "Your account has been created. You can now log in.",
                });
                // Add a small delay before navigation
                setTimeout(() => {
                    navigate('/auth');
                }, 1000);
            } else {
                toast({
                    title: "Registration Failed",
                    description: result.error || 'Failed to create account',
                    variant: "destructive",
                });
            }
        } catch (error: any) {
            clearTimeout(timeoutId);
            toast({
                title: "Error",
                description: error.message || 'An unexpected error occurred',
                variant: "destructive",
            });
        } finally {
            // Only set loading to false if we haven't already timed out
            if (loading) {
                setLoading(false);
            }
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4 py-12">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">Booking Room</CardTitle>
                    <CardDescription className="text-center">
                        Masuk atau daftar untuk melanjutkan
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="login" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="login">Masuk</TabsTrigger>
                            <TabsTrigger value="register">Daftar</TabsTrigger>
                        </TabsList>

                        <TabsContent value="login">
                            <form onSubmit={handleLogin} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="login-email">Email</Label>
                                    <Input
                                        id="login-email"
                                        name="email"
                                        type="email"
                                        placeholder="nama@institusi.ac.id"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="login-password">Password</Label>
                                    <Input
                                        id="login-password"
                                        name="password"
                                        type="password"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? "Memproses..." : "Masuk"}
                                </Button>
                                <div className="text-center text-sm mt-4">
                                    <Link to="/" className="text-blue-600 hover:underline dark:text-blue-400">
                                        Back to Home
                                    </Link>
                                </div>
                            </form>
                        </TabsContent>

                        <TabsContent value="register">
                            <form onSubmit={handleRegister} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="register-name">Nama Lengkap</Label>
                                    <Input
                                        id="register-name"
                                        name="fullName"
                                        type="text"
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="register-email">Email</Label>
                                    <Input
                                        id="register-email"
                                        name="email"
                                        type="email"
                                        placeholder="nama@institusi.ac.id"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="register-password">Password</Label>
                                    <Input
                                        id="register-password"
                                        name="password"
                                        type="password"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="register-confirm">Konfirmasi Password</Label>
                                    <Input
                                        id="register-confirm"
                                        name="confirmPassword"
                                        type="password"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? "Memproses..." : "Daftar"}
                                </Button>
                                <div className="text-center text-sm mt-4">
                                    <Link to="/" className="text-blue-600 hover:underline dark:text-blue-400">
                                        Back to Home
                                    </Link>
                                </div>
                            </form>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}