import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import ResellerLayout from "@/layouts/reseller-layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDate } from "@/lib/utils";
import {
  Crown,
  Key,
  Coins,
  Calendar,
  Shield,
  Activity,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
  Zap,
  Star,
} from "lucide-react";

export default function ResellerProfile() {
  const { user } = useAuth();

  const { data: profile, isLoading } = useQuery<any>({
    queryKey: ['/api/reseller/profile'],
    enabled: !!user,
  });

  const { data: keys } = useQuery<any[]>({
    queryKey: ['/api/reseller/keys'],
    enabled: !!user,
  });

  const activeKeys = keys?.filter(k => k.status === "ACTIVE").length || 0;
  const expiredKeys = keys?.filter(k => k.status === "EXPIRED").length || 0;
  const revokedKeys = keys?.filter(k => k.status === "REVOKED").length || 0;
  const notActivatedKeys = keys?.filter(k => k.status === "NOT ACTIVATED").length || 0;
  const pausedKeys = keys?.filter(k => k.status === "PAUSED").length || 0;
  const totalKeys = keys?.length || 0;

  const games = keys ? Array.from(new Set(keys.map(k => k.game))) : [];

  if (isLoading) {
    return (
      <ResellerLayout>
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin h-10 w-10 border-t-2 border-purple-500 rounded-full"></div>
            <p className="text-muted-foreground text-sm">Loading profile...</p>
          </div>
        </div>
      </ResellerLayout>
    );
  }

  return (
    <ResellerLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header Card */}
        <Card className="overflow-hidden border border-purple-500/20 shadow-lg shadow-purple-500/5">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-indigo-900/30 to-black/60"></div>
            <div className="absolute top-0 right-0 w-72 h-72 bg-purple-500/10 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-[80px]"></div>
            
            <div className="relative p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <div className="relative">
                  <Avatar className="h-24 w-24 sm:h-28 sm:w-28 border-4 border-purple-500/40 bg-gradient-to-br from-purple-900/60 to-indigo-900/60 shadow-2xl shadow-purple-500/30">
                    <AvatarFallback className="text-purple-300 bg-gradient-to-br from-purple-900/80 to-indigo-900/80 text-4xl font-bold">
                      {user?.username?.charAt(0)?.toUpperCase() || 'R'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 bg-gradient-to-br from-purple-600 to-indigo-600 p-2 rounded-full border-2 border-background shadow-lg">
                    <Crown className="h-4 w-4 text-white" />
                  </div>
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 mb-2">
                    <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-purple-300 via-purple-200 to-indigo-300 bg-clip-text text-transparent" data-testid="text-profile-username">
                      {profile?.username || user?.username}
                    </h1>
                    <Badge variant="outline" className="bg-purple-900/40 text-purple-300 border-purple-500/30 text-xs">
                      <Star className="h-3 w-3 mr-1" /> Reseller
                    </Badge>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-3 text-sm text-muted-foreground mt-3">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-purple-400" />
                      <span>Joined {profile?.registrationDate ? formatDate(profile.registrationDate) : 'N/A'}</span>
                    </div>
                    <div className="hidden sm:block w-1 h-1 rounded-full bg-muted-foreground/40"></div>
                    <div className="flex items-center gap-1.5">
                      <Shield className="h-4 w-4 text-green-400" />
                      <span className="text-green-400 font-medium">Active Account</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-600/20 to-indigo-600/20 border border-purple-500/20">
                  <Coins className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Credits</p>
                  <p className="text-xl sm:text-2xl font-bold text-purple-300" data-testid="text-profile-credits">{profile?.credits || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-600/20 to-cyan-600/20 border border-blue-500/20">
                  <Key className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Total Keys</p>
                  <p className="text-xl sm:text-2xl font-bold text-blue-300" data-testid="text-profile-total-keys">{totalKeys}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-green-600/20 to-emerald-600/20 border border-green-500/20">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Active</p>
                  <p className="text-xl sm:text-2xl font-bold text-green-300" data-testid="text-profile-active-keys">{activeKeys}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-red-600/20 to-rose-600/20 border border-red-500/20">
                  <XCircle className="h-5 w-5 text-red-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Expired</p>
                  <p className="text-xl sm:text-2xl font-bold text-red-300" data-testid="text-profile-expired-keys">{expiredKeys}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Stats Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Key Breakdown */}
          <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
            <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
              <CardTitle className="text-base font-medium bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
                <Activity className="h-5 w-5 text-purple-500" />
                Key Status Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-sm text-foreground">Active Keys</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-green-400" data-testid="text-breakdown-active">{activeKeys}</span>
                    {totalKeys > 0 && (
                      <span className="text-xs text-muted-foreground">({Math.round((activeKeys / totalKeys) * 100)}%)</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <span className="text-sm text-foreground">Not Activated</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-yellow-400" data-testid="text-breakdown-not-activated">{notActivatedKeys}</span>
                    {totalKeys > 0 && (
                      <span className="text-xs text-muted-foreground">({Math.round((notActivatedKeys / totalKeys) * 100)}%)</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm text-foreground">Paused</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-blue-400" data-testid="text-breakdown-paused">{pausedKeys}</span>
                    {totalKeys > 0 && (
                      <span className="text-xs text-muted-foreground">({Math.round((pausedKeys / totalKeys) * 100)}%)</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-sm text-foreground">Expired</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-red-400" data-testid="text-breakdown-expired">{expiredKeys}</span>
                    {totalKeys > 0 && (
                      <span className="text-xs text-muted-foreground">({Math.round((expiredKeys / totalKeys) * 100)}%)</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                    <span className="text-sm text-foreground">Revoked</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-400" data-testid="text-breakdown-revoked">{revokedKeys}</span>
                    {totalKeys > 0 && (
                      <span className="text-xs text-muted-foreground">({Math.round((revokedKeys / totalKeys) * 100)}%)</span>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                {totalKeys > 0 && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="flex h-3 rounded-full overflow-hidden bg-muted/30">
                      {activeKeys > 0 && (
                        <div 
                          className="bg-gradient-to-r from-green-500 to-green-400 transition-all duration-500" 
                          style={{ width: `${(activeKeys / totalKeys) * 100}%` }}
                        ></div>
                      )}
                      {notActivatedKeys > 0 && (
                        <div 
                          className="bg-gradient-to-r from-yellow-500 to-yellow-400 transition-all duration-500" 
                          style={{ width: `${(notActivatedKeys / totalKeys) * 100}%` }}
                        ></div>
                      )}
                      {pausedKeys > 0 && (
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-500" 
                          style={{ width: `${(pausedKeys / totalKeys) * 100}%` }}
                        ></div>
                      )}
                      {expiredKeys > 0 && (
                        <div 
                          className="bg-gradient-to-r from-red-500 to-red-400 transition-all duration-500" 
                          style={{ width: `${(expiredKeys / totalKeys) * 100}%` }}
                        ></div>
                      )}
                      {revokedKeys > 0 && (
                        <div 
                          className="bg-gradient-to-r from-gray-500 to-gray-400 transition-all duration-500" 
                          style={{ width: `${(revokedKeys / totalKeys) * 100}%` }}
                        ></div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Account Info & Games */}
          <div className="space-y-6">
            {/* Account Details */}
            <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
              <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
                <CardTitle className="text-base font-medium bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-500" />
                  Account Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Account ID</span>
                  <span className="text-sm font-mono font-medium text-foreground bg-muted/30 px-2 py-1 rounded" data-testid="text-account-id">#{profile?.id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Username</span>
                  <span className="text-sm font-medium text-foreground" data-testid="text-account-username">{profile?.username}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Role</span>
                  <Badge variant="outline" className="bg-purple-900/30 text-purple-300 border-purple-500/20">
                    Reseller
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge variant="outline" className="bg-green-900/30 text-green-300 border-green-500/20">
                    Active
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Registered</span>
                  <span className="text-sm text-foreground" data-testid="text-account-registered">{profile?.registrationDate ? formatDate(profile.registrationDate) : 'N/A'}</span>
                </div>
              </CardContent>
            </Card>

            {/* Games Distribution */}
            <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
              <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
                <CardTitle className="text-base font-medium bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
                  <Zap className="h-5 w-5 text-purple-500" />
                  Games
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 sm:p-6">
                {games.length > 0 ? (
                  <div className="space-y-3">
                    {games.map((game) => {
                      const gameKeys = keys?.filter(k => k.game === game) || [];
                      const gameActive = gameKeys.filter(k => k.status === "ACTIVE").length;
                      return (
                        <div key={game} className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border/50">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-600/20 to-indigo-600/20 border border-purple-500/20">
                              <TrendingUp className="h-4 w-4 text-purple-400" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground" data-testid={`text-game-name-${game}`}>{game}</p>
                              <p className="text-xs text-muted-foreground">{gameKeys.length} keys total</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-green-400">{gameActive} active</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Clock className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No keys generated yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Stats Footer */}
        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardContent className="p-5 sm:p-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
              <div className="text-center p-3 rounded-lg bg-muted/10">
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Coins className="h-4 w-4 text-purple-400" />
                  <p className="text-xs text-muted-foreground font-medium">Available Credits</p>
                </div>
                <p className="text-lg font-bold bg-gradient-to-r from-purple-300 to-indigo-300 bg-clip-text text-transparent">{profile?.credits || 0}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/10">
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Key className="h-4 w-4 text-blue-400" />
                  <p className="text-xs text-muted-foreground font-medium">Keys Generated</p>
                </div>
                <p className="text-lg font-bold text-blue-300">{totalKeys}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/10">
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <Zap className="h-4 w-4 text-amber-400" />
                  <p className="text-xs text-muted-foreground font-medium">Games Active</p>
                </div>
                <p className="text-lg font-bold text-amber-300">{games.length}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/10">
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <TrendingUp className="h-4 w-4 text-green-400" />
                  <p className="text-xs text-muted-foreground font-medium">Success Rate</p>
                </div>
                <p className="text-lg font-bold text-green-300">
                  {totalKeys > 0 ? `${Math.round(((activeKeys + notActivatedKeys) / totalKeys) * 100)}%` : '0%'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ResellerLayout>
  );
}
