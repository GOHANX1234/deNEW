import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/layouts/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ScrollText,
  LogIn,
  LogOut,
  Users,
  Key,
  Ticket,
  Settings2,
  Monitor,
  Megaphone,
  ChevronLeft,
  ChevronRight,
  Search,
  Globe,
} from "lucide-react";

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

interface LogsResponse {
  logs: AdminLogEntry[];
  totalCount: number;
  page: number;
  totalPages: number;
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

function formatTimestamp(ts: string): string {
  const date = new Date(ts);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function getCategoryBadgeVariant(category: string): string {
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

export default function AdminLogs() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const { data, isLoading } = useQuery<LogsResponse>({
    queryKey: [`/api/admin/logs?page=${page}&limit=25`],
  });

  const filteredLogs = (data?.logs || []).filter(log => {
    const matchesSearch = searchTerm === "" ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.adminUsername.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.ipAddress.includes(searchTerm);
    const matchesCategory = categoryFilter === "all" || log.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <AdminLayout>
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent" data-testid="text-logs-title">
          Admin Activity Logs
        </h2>
        <p className="text-muted-foreground text-sm">Track every action performed in the admin panel</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search logs by action, details, user, or IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 focus:border-purple-500 focus:ring-purple-500"
            data-testid="input-search-logs"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-44" data-testid="select-category-filter">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="auth">Authentication</SelectItem>
            <SelectItem value="reseller">Reseller</SelectItem>
            <SelectItem value="key">Keys</SelectItem>
            <SelectItem value="token">Tokens</SelectItem>
            <SelectItem value="config">Config</SelectItem>
            <SelectItem value="system">System</SelectItem>
            <SelectItem value="update">Updates</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5">
        <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <CardTitle className="text-base font-medium bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
              <ScrollText className="h-4 w-4 text-purple-400" />
              Activity Log
            </CardTitle>
            {data && (
              <span className="text-xs text-muted-foreground">
                {data.totalCount} total entries
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="animate-pulse flex items-start gap-3 p-3 rounded-md">
                  <div className="h-9 w-9 bg-purple-500/10 rounded-full shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-purple-500/10 rounded w-1/3" />
                    <div className="h-2 bg-purple-500/5 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredLogs.length > 0 ? (
            <div className="divide-y divide-border">
              {filteredLogs.map((log) => {
                const config = categoryConfig[log.category] || categoryConfig.system;
                const IconComponent = config.icon;
                return (
                  <div key={log.id} className="py-3 px-4 sm:px-6 hover:bg-purple-900/5 transition-colors" data-testid={`log-entry-${log.id}`}>
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-full border shrink-0 ${config.bgColor}`}>
                        <IconComponent className={`h-4 w-4 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-sm font-medium">{log.action}</span>
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getCategoryBadgeVariant(log.category)}`}>
                            {log.category}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1.5">{log.details}</p>
                        <div className="flex items-center gap-3 flex-wrap text-[10px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {log.adminUsername}
                          </span>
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
            <div className="p-8 text-center text-muted-foreground">
              <ScrollText className="h-8 w-8 mx-auto mb-2 text-purple-400/50" />
              <p className="text-sm">No log entries found</p>
              <p className="text-xs mt-1">Activity will appear here as you perform admin actions</p>
            </div>
          )}
        </CardContent>
      </Card>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-muted-foreground">
            Page {data.page} of {data.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              data-testid="button-prev-page"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
              disabled={page >= data.totalPages}
              data-testid="button-next-page"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
