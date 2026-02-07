import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/layouts/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { 
  Users, 
  Key, 
  Ticket,
  CreditCard,
  Megaphone,
  Shield,
  LogIn,
  LogOut,
  Settings2,
  Monitor,
  Globe,
  ScrollText,
  Coins,
} from "lucide-react";
import { Link } from "wouter";

interface DashboardStats {
  totalResellers: number;
  activeKeys: number;
  availableTokens: number;
  activeOnlineUpdates: number;
  inactiveOnlineUpdates: number;
  totalAdminKeys: number;
  totalCreditsDistributed: number;
  totalCreditsRemaining: number;
}

interface AdminLogEntry {
  id: number;
  action: string;
  category: string;
  details: string;
  adminUsername: string;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
}

const categoryConfig: Record<string, { icon: any; color: string; bgColor: string }> = {
  auth: { icon: LogIn, color: "text-blue-400", bgColor: "bg-blue-900/30 border-blue-500/20" },
  reseller: { icon: Users, color: "text-purple-400", bgColor: "bg-purple-900/30 border-purple-500/20" },
  key: { icon: Key, color: "text-green-400", bgColor: "bg-green-900/30 border-green-500/20" },
  token: { icon: Ticket, color: "text-amber-400", bgColor: "bg-amber-900/30 border-amber-500/20" },
  config: { icon: Settings2, color: "text-indigo-400", bgColor: "bg-indigo-900/30 border-indigo-500/20" },
  system: { icon: Monitor, color: "text-red-400", bgColor: "bg-red-900/30 border-red-500/20" },
  update: { icon: Megaphone, color: "text-orange-400", bgColor: "bg-orange-900/30 border-orange-500/20" },
};

function getCategoryBadgeClasses(category: string): string {
  const colors: Record<string, string> = {
    auth: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    reseller: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    key: "bg-green-500/20 text-green-300 border-green-500/30",
    token: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    config: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
    system: "bg-red-500/20 text-red-300 border-red-500/30",
    update: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  };
  return colors[category] || "bg-gray-500/20 text-gray-300 border-gray-500/30";
}

function formatTimestamp(ts: string): string {
  const date = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function AdminDashboard() {
  const { data: stats, isLoading: isLoadingStats } = useQuery<DashboardStats>({
    queryKey: ['/api/admin/stats'],
  });

  const { data: recentLogs, isLoading: isLoadingLogs } = useQuery<AdminLogEntry[]>({
    queryKey: ['/api/admin/logs/recent'],
  });

  const creditsUsed = stats ? (stats.totalCreditsDistributed - stats.totalCreditsRemaining) : 0;

  return (
    <AdminLayout>
      <div className="space-y-2">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent" data-testid="text-dashboard-title">Dashboard Overview</h2>
        <p className="text-muted-foreground text-sm pb-4">Monitor your license system activity</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardContent className="p-0">
            <div className="flex items-center p-4">
              <div className="bg-purple-900/30 p-3 rounded-full border border-purple-500/20 mr-4">
                <Users className="text-purple-400 h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Total Resellers</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent" data-testid="text-total-resellers">
                  {isLoadingStats ? "..." : stats?.totalResellers || 0}
                </h3>
              </div>
            </div>
            <div className="bg-purple-900/10 h-1 w-full"></div>
          </CardContent>
        </Card>
        
        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardContent className="p-0">
            <div className="flex items-center p-4">
              <div className="bg-green-900/30 p-3 rounded-full border border-green-500/20 mr-4">
                <Key className="text-green-400 h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Active Keys</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent" data-testid="text-active-keys">
                  {isLoadingStats ? "..." : stats?.activeKeys || 0}
                </h3>
              </div>
            </div>
            <div className="bg-green-900/10 h-1 w-full"></div>
          </CardContent>
        </Card>
        
        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardContent className="p-0">
            <div className="flex items-center p-4">
              <div className="bg-blue-900/30 p-3 rounded-full border border-blue-500/20 mr-4">
                <Ticket className="text-blue-400 h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Available Tokens</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent" data-testid="text-available-tokens">
                  {isLoadingStats ? "..." : stats?.availableTokens || 0}
                </h3>
              </div>
            </div>
            <div className="bg-blue-900/10 h-1 w-full"></div>
          </CardContent>
        </Card>
        
        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardContent className="p-0">
            <div className="flex items-center p-4">
              <div className="bg-amber-900/30 p-3 rounded-full border border-amber-500/20 mr-4">
                <Megaphone className="text-amber-400 h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Available Updates</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent" data-testid="text-available-updates">
                  {isLoadingStats ? "..." : (
                    <>
                      <span className="text-green-400">{stats?.activeOnlineUpdates || 0}</span>
                      <span className="text-muted-foreground text-lg mx-1">/</span>
                      <span className="text-red-400">{stats?.inactiveOnlineUpdates || 0}</span>
                    </>
                  )}
                </h3>
                {!isLoadingStats && (
                  <p className="text-xs text-muted-foreground">Active / Inactive</p>
                )}
              </div>
            </div>
            <div className="bg-amber-900/10 h-1 w-full"></div>
          </CardContent>
        </Card>
        
        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardContent className="p-0">
            <div className="flex items-center p-4">
              <div className="bg-indigo-900/30 p-3 rounded-full border border-indigo-500/20 mr-4">
                <Shield className="text-indigo-400 h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Total Admin Keys</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent" data-testid="text-admin-keys">
                  {isLoadingStats ? "..." : stats?.totalAdminKeys || 0}
                </h3>
              </div>
            </div>
            <div className="bg-indigo-900/10 h-1 w-full"></div>
          </CardContent>
        </Card>

        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardContent className="p-0">
            <div className="flex items-center p-4">
              <div className="bg-cyan-900/30 p-3 rounded-full border border-cyan-500/20 mr-4">
                <Coins className="text-cyan-400 h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Credits Distributed</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-teal-500 bg-clip-text text-transparent" data-testid="text-credits-distributed">
                  {isLoadingStats ? "..." : stats?.totalCreditsDistributed || 0}
                </h3>
                {!isLoadingStats && (
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-400">{stats?.totalCreditsRemaining || 0}</span> remaining
                    <span className="mx-1">/</span>
                    <span className="text-red-400">{creditsUsed > 0 ? creditsUsed : 0}</span> used
                  </p>
                )}
              </div>
            </div>
            <div className="bg-cyan-900/10 h-1 w-full"></div>
          </CardContent>
        </Card>
      </div>
      
      <Card className="overflow-hidden border border-purple-500/20 shadow-lg shadow-purple-500/5">
        <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <CardTitle className="text-base font-medium bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
              <ScrollText className="h-4 w-4 text-purple-400" />
              Recent Activity
            </CardTitle>
            <Link href="/admin/logs">
              <span className="text-xs text-purple-400 hover:text-purple-300 cursor-pointer transition-colors" data-testid="link-view-all-logs">
                View All Logs
              </span>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoadingLogs ? (
            <div className="p-6 text-center text-muted-foreground flex items-center justify-center">
              <div className="animate-pulse flex flex-col items-center">
                <div className="h-8 w-8 bg-purple-900/30 rounded-full mb-2"></div>
                <div className="h-2.5 bg-purple-900/30 rounded-full w-24 mb-1.5"></div>
                <div className="h-2 bg-purple-900/20 rounded-full w-16"></div>
              </div>
            </div>
          ) : recentLogs && recentLogs.length > 0 ? (
            <div className="divide-y divide-border">
              {recentLogs.map((log) => {
                const config = categoryConfig[log.category] || categoryConfig.system;
                const IconComponent = config.icon;
                return (
                  <div key={log.id} className="py-3 px-6 hover:bg-purple-900/5 transition-colors" data-testid={`recent-log-${log.id}`}>
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-full border shrink-0 ${config.bgColor}`}>
                        <IconComponent className={`h-4 w-4 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium">{log.action}</span>
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getCategoryBadgeClasses(log.category)}`}>
                            {log.category}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{log.details}</p>
                        <div className="flex items-center gap-3 flex-wrap mt-1 text-[10px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Globe className="h-3 w-3" />
                            {log.ipAddress}
                          </span>
                          <span>{formatTimestamp(log.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 text-center text-muted-foreground">
              <div className="mb-2 flex justify-center">
                <div className="bg-purple-900/30 p-3 rounded-full border border-purple-500/20">
                  <ScrollText className="text-purple-400 h-5 w-5" />
                </div>
              </div>
              <p>No activity logged yet</p>
              <p className="text-xs mt-1">Actions you perform will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
