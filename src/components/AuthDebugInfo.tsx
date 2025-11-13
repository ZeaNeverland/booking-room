import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, User, Briefcase, RefreshCw, Trash2 } from "lucide-react";

/**
 * Component untuk debugging authentication state
 * Tampilkan di development untuk melihat state user saat ini
 */
export const AuthDebugInfo = () => {
    const { user, isAuthenticated, logout } = useAuth();

    const handleClearStorage = () => {
        localStorage.clear();
        window.location.reload();
    };

    const handleForceAdmin = () => {
        localStorage.setItem('mock_user', JSON.stringify({
            id: 'force-admin',
            name: 'Force Admin',
            email: 'force-admin@debug.com',
            role: 'admin'
        }));
        window.location.reload();
    };

    const handleForceStaff = () => {
        localStorage.setItem('mock_user', JSON.stringify({
            id: 'force-staff',
            name: 'Force Staff',
            email: 'force-staff@debug.com',
            role: 'staff'
        }));
        window.location.reload();
    };

    const getRoleIcon = (role?: string) => {
        switch (role) {
            case 'admin':
                return <Shield className="h-4 w-4" />;
            case 'staff':
                return <Briefcase className="h-4 w-4" />;
            default:
                return <User className="h-4 w-4" />;
        }
    };

    const getRoleBadgeVariant = (role?: string): "default" | "destructive" | "secondary" => {
        switch (role) {
            case 'admin':
                return 'destructive';
            case 'staff':
                return 'default';
            default:
                return 'secondary';
        }
    };

    return (
        <Card className="border-2 border-yellow-300 bg-yellow-50 dark:bg-yellow-950">
            <CardHeader className="pb-3">
                <CardTitle className="text-sm font-mono flex items-center gap-2">
                    🐛 Auth Debug Info
                    <Badge variant="outline" className="text-xs">DEV ONLY</Badge>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="space-y-2 text-sm font-mono">
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Authenticated:</span>
                        <Badge variant={isAuthenticated ? "default" : "secondary"}>
                            {isAuthenticated ? "✓ Yes" : "✗ No"}
                        </Badge>
                    </div>

                    {user && (
                        <>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Role:</span>
                                <Badge variant={getRoleBadgeVariant(user.role)} className="flex items-center gap-1">
                                    {getRoleIcon(user.role)}
                                    {user.role?.toUpperCase() || "N/A"}
                                </Badge>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Name:</span>
                                <span className="font-semibold">{user.name || "N/A"}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Email:</span>
                                <span className="text-xs">{user.email || "N/A"}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">ID:</span>
                                <span className="text-xs truncate max-w-[150px]">{user.id || "N/A"}</span>
                            </div>
                        </>
                    )}
                </div>

                <div className="border-t pt-3 space-y-2">
                    <p className="text-xs text-muted-foreground font-mono">Quick Actions:</p>
                    <div className="grid grid-cols-2 gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={handleForceAdmin}
                            className="text-xs"
                        >
                            <Shield className="h-3 w-3 mr-1" />
                            Force Admin
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={handleForceStaff}
                            className="text-xs"
                        >
                            <Briefcase className="h-3 w-3 mr-1" />
                            Force Staff
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.location.reload()}
                            className="text-xs"
                        >
                            <RefreshCw className="h-3 w-3 mr-1" />
                            Reload
                        </Button>
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={handleClearStorage}
                            className="text-xs"
                        >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Clear All
                        </Button>
                    </div>
                </div>

                <div className="border-t pt-3">
                    <details className="text-xs">
                        <summary className="cursor-pointer font-mono text-muted-foreground hover:text-foreground">
                            localStorage Data
                        </summary>
                        <pre className="mt-2 p-2 bg-black/5 dark:bg-white/5 rounded text-[10px] overflow-auto max-h-40">
                            {JSON.stringify(
                                user ? { mock_user: user } : { mock_user: null },
                                null,
                                2
                            )}
                        </pre>
                    </details>
                </div>
            </CardContent>
        </Card>
    );
};

export default AuthDebugInfo;
