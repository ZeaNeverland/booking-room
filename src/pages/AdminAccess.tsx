import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Shield, ArrowLeft } from "lucide-react";

const AdminAccess = () => {
    const [accessCode, setAccessCode] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { toast } = useToast();

    // Kode akses admin (bisa disimpan di .env untuk keamanan)
    const ADMIN_ACCESS_CODE = import.meta.env.VITE_ADMIN_ACCESS_CODE || "ADMIN2024";

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        if (accessCode === ADMIN_ACCESS_CODE) {
            console.log('✅ Admin access code correct');
            
            const adminUser = {
                id: `admin-access-${Date.now()}`,
                name: 'Administrator',
                email: 'admin@system.com',
                role: 'admin',
                status: 'active'
            };

            // Store user data (AuthContext reads from 'user_data')
            localStorage.setItem('user_data', JSON.stringify(adminUser));
            console.log('✅ Admin user stored to localStorage');

            toast({
                title: "Akses Admin Berhasil",
                description: "Selamat datang, Administrator!",
            });

            // Redirect immediately
            console.log('🔄 Redirecting to admin dashboard...');
            navigate('/admin/dashboard', { replace: true });
        } else {
            console.log('❌ Invalid admin access code');
            toast({
                title: "Kode Akses Salah",
                description: "Kode akses yang Anda masukkan tidak valid.",
                variant: "destructive",
            });
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 p-4">
            <Card className="w-full max-w-md shadow-xl border-2 border-red-100">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mb-2">
                        <Shield className="h-8 w-8 text-red-600" />
                    </div>
                    <CardTitle className="text-3xl font-bold text-red-600">Admin Access</CardTitle>
                    <CardDescription className="text-base">
                        Masukkan kode akses administrator
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="accessCode" className="flex items-center gap-2">
                                <Shield className="h-4 w-4" />
                                Kode Akses Admin
                            </Label>
                            <Input
                                id="accessCode"
                                type="password"
                                placeholder="Masukkan kode akses"
                                value={accessCode}
                                onChange={(e) => setAccessCode(e.target.value)}
                                required
                                className="h-11 font-mono text-center text-lg tracking-wider"
                                disabled={isLoading}
                                autoComplete="off"
                            />
                            <p className="text-xs text-muted-foreground text-center mt-2">
                                Hanya untuk administrator yang berwenang
                            </p>
                        </div>
                        <div className="pt-2">
                            <Button 
                                type="submit" 
                                className="w-full h-11 bg-red-600 hover:bg-red-700 text-base"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Memverifikasi...
                                    </>
                                ) : (
                                    <>
                                        <Shield className="h-5 w-5 mr-2" />
                                        Akses Admin
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                <CardFooter className="flex flex-col gap-3 pb-6">
                    <Button
                        variant="ghost"
                        onClick={() => navigate('/login')}
                        className="w-full"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Kembali ke Login Normal
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
};

export default AdminAccess;
