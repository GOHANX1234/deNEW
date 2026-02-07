import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/layouts/admin-layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Gamepad2,
  Smartphone,
  Clock,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  Settings2,
  Coins,
} from "lucide-react";

interface GameOption {
  name: string;
  enabled: boolean;
}

interface DeviceLimitOption {
  limit: number | string;
  label: string;
  enabled: boolean;
}

interface PricingTier {
  days: number | string;
  credits: number | string;
  enabled: boolean;
}

interface KeyGenConfig {
  id: number;
  gameOptions: GameOption[];
  deviceLimitOptions: DeviceLimitOption[];
  pricingTiers: PricingTier[];
  updatedAt?: string;
}

export default function AdminKeyConfig() {
  const { toast } = useToast();
  const [games, setGames] = useState<GameOption[]>([]);
  const [deviceLimits, setDeviceLimits] = useState<DeviceLimitOption[]>([]);
  const [pricingTiers, setPricingTiers] = useState<PricingTier[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  const { data: config, isLoading } = useQuery<KeyGenConfig>({
    queryKey: ['/api/admin/key-config'],
  });

  useEffect(() => {
    if (config) {
      setGames(config.gameOptions.map(g => ({ ...g })));
      setDeviceLimits(config.deviceLimitOptions.map(d => ({ ...d })));
      setPricingTiers(config.pricingTiers.map(p => ({ ...p })));
      setHasChanges(false);
    }
  }, [config]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const sanitizedDeviceLimits = deviceLimits.map(d => ({
        ...d,
        limit: d.limit === "" ? 1 : Number(d.limit),
      }));
      const sanitizedPricingTiers = pricingTiers.map(p => ({
        ...p,
        days: p.days === "" ? 1 : Number(p.days),
        credits: p.credits === "" ? 0 : Number(p.credits),
      }));
      const response = await apiRequest("PUT", "/api/admin/key-config", {
        gameOptions: games,
        deviceLimitOptions: sanitizedDeviceLimits,
        pricingTiers: sanitizedPricingTiers,
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Failed to save config");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/key-config'] });
      queryClient.invalidateQueries({ queryKey: ['/api/key-config'] });
      setHasChanges(false);
      toast({
        title: "Configuration Saved",
        description: "Key generation settings updated successfully. Changes are live for all resellers.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const markChanged = () => setHasChanges(true);

  const addGame = () => {
    if (games.length >= 3) {
      toast({ title: "Limit Reached", description: "Maximum 3 games allowed", variant: "destructive" });
      return;
    }
    setGames([...games, { name: "", enabled: true }]);
    markChanged();
  };

  const removeGame = (index: number) => {
    setGames(games.filter((_, i) => i !== index));
    markChanged();
  };

  const updateGame = (index: number, field: keyof GameOption, value: any) => {
    const updated = [...games];
    (updated[index] as any)[field] = value;
    setGames(updated);
    markChanged();
  };

  const addDeviceLimit = () => {
    if (deviceLimits.length >= 3) {
      toast({ title: "Limit Reached", description: "Maximum 3 device limits allowed", variant: "destructive" });
      return;
    }
    setDeviceLimits([...deviceLimits, { limit: 1, label: "", enabled: true }]);
    markChanged();
  };

  const removeDeviceLimit = (index: number) => {
    setDeviceLimits(deviceLimits.filter((_, i) => i !== index));
    markChanged();
  };

  const updateDeviceLimit = (index: number, field: keyof DeviceLimitOption, value: any) => {
    const updated = [...deviceLimits];
    (updated[index] as any)[field] = value;
    setDeviceLimits(updated);
    markChanged();
  };

  const addPricingTier = () => {
    if (pricingTiers.length >= 5) {
      toast({ title: "Limit Reached", description: "Maximum 5 pricing tiers allowed", variant: "destructive" });
      return;
    }
    setPricingTiers([...pricingTiers, { days: 1, credits: 0, enabled: true }]);
    markChanged();
  };

  const removePricingTier = (index: number) => {
    setPricingTiers(pricingTiers.filter((_, i) => i !== index));
    markChanged();
  };

  const updatePricingTier = (index: number, field: keyof PricingTier, value: any) => {
    const updated = [...pricingTiers];
    (updated[index] as any)[field] = value;
    setPricingTiers(updated);
    markChanged();
  };

  const resetChanges = () => {
    if (config) {
      setGames(config.gameOptions.map(g => ({ ...g })));
      setDeviceLimits(config.deviceLimitOptions.map(d => ({ ...d })));
      setPricingTiers(config.pricingTiers.map(p => ({ ...p })));
      setHasChanges(false);
    }
  };

  const handleSave = () => {
    const enabledGames = games.filter(g => g.name.trim().length > 0);
    if (enabledGames.length === 0) {
      toast({ title: "Validation Error", description: "At least one game with a name is required", variant: "destructive" });
      return;
    }
    const enabledLimits = deviceLimits.filter(d => d.label.trim().length > 0);
    if (enabledLimits.length === 0) {
      toast({ title: "Validation Error", description: "At least one device limit with a label is required", variant: "destructive" });
      return;
    }
    if (pricingTiers.length === 0) {
      toast({ title: "Validation Error", description: "At least one pricing tier is required", variant: "destructive" });
      return;
    }
    saveMutation.mutate();
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="space-y-2 mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">Key Generation Config</h2>
          <p className="text-muted-foreground text-sm">Loading configuration...</p>
        </div>
        <div className="grid gap-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="border border-purple-500/20 shadow-lg shadow-purple-500/5 animate-pulse">
              <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
                <div className="h-5 w-40 bg-purple-500/20 rounded" />
              </CardHeader>
              <CardContent className="p-6">
                <div className="h-20 bg-purple-500/10 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-2 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent" data-testid="text-page-title">Key Generation Config</h2>
            <p className="text-muted-foreground text-sm">Configure the options available to resellers when generating keys. Changes apply in real-time.</p>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && (
              <Badge variant="outline" className="border-amber-500/40 text-amber-400 bg-amber-900/20" data-testid="badge-unsaved">
                Unsaved Changes
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={resetChanges}
              disabled={!hasChanges || saveMutation.isPending}
              className="border-purple-500/30 text-purple-300"
              data-testid="button-reset-config"
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Reset
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!hasChanges || saveMutation.isPending}
              className="bg-purple-600 hover:bg-purple-700 text-white"
              data-testid="button-save-config"
            >
              <Save className="h-4 w-4 mr-1" />
              {saveMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-purple-400" />
                <span className="bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">Game Options</span>
                <Badge variant="secondary" className="ml-1">{games.length}/3</Badge>
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={addGame}
                disabled={games.length >= 3}
                className="border-purple-500/30 text-purple-300"
                data-testid="button-add-game"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Game
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {games.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No game options configured. Click "Add Game" to add one.</p>
            ) : (
              <div className="space-y-3">
                {games.map((game, index) => (
                  <div
                    key={index}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 rounded-md border border-border bg-background/50"
                    data-testid={`game-option-${index}`}
                  >
                    <div className="flex-1">
                      <Label className="text-xs text-muted-foreground mb-1 block">Game Name</Label>
                      <Input
                        value={game.name}
                        onChange={(e) => updateGame(index, "name", e.target.value)}
                        placeholder="Enter game name"
                        className="focus:border-purple-500 focus:ring-purple-500"
                        data-testid={`input-game-name-${index}`}
                      />
                    </div>
                    <div className="flex items-center gap-3 sm:pt-5">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={game.enabled}
                          onCheckedChange={(checked) => updateGame(index, "enabled", checked)}
                          data-testid={`switch-game-${index}`}
                        />
                        <Label className="text-xs">{game.enabled ? "Active" : "Disabled"}</Label>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => removeGame(index)}
                        className="border-red-500/30 text-red-400 hover:bg-red-900/20"
                        data-testid={`button-remove-game-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-purple-400" />
                <span className="bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">Device Limit Options</span>
                <Badge variant="secondary" className="ml-1">{deviceLimits.length}/3</Badge>
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={addDeviceLimit}
                disabled={deviceLimits.length >= 3}
                className="border-purple-500/30 text-purple-300"
                data-testid="button-add-device-limit"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Limit
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {deviceLimits.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No device limits configured. Click "Add Limit" to add one.</p>
            ) : (
              <div className="space-y-3">
                {deviceLimits.map((dl, index) => (
                  <div
                    key={index}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 rounded-md border border-border bg-background/50"
                    data-testid={`device-limit-option-${index}`}
                  >
                    <div className="grid grid-cols-2 gap-3 flex-1">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">Device Count</Label>
                        <Input
                          type="number"
                          min="1"
                          value={dl.limit}
                          onChange={(e) => updateDeviceLimit(index, "limit", e.target.value === "" ? "" : parseInt(e.target.value) || "")}
                          className="focus:border-purple-500 focus:ring-purple-500"
                          data-testid={`input-device-limit-${index}`}
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">Display Label</Label>
                        <Input
                          value={dl.label}
                          onChange={(e) => updateDeviceLimit(index, "label", e.target.value)}
                          placeholder="e.g. 1 Device"
                          className="focus:border-purple-500 focus:ring-purple-500"
                          data-testid={`input-device-label-${index}`}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:pt-5">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={dl.enabled}
                          onCheckedChange={(checked) => updateDeviceLimit(index, "enabled", checked)}
                          data-testid={`switch-device-limit-${index}`}
                        />
                        <Label className="text-xs">{dl.enabled ? "Active" : "Disabled"}</Label>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => removeDeviceLimit(index)}
                        className="border-red-500/30 text-red-400 hover:bg-red-900/20"
                        data-testid={`button-remove-device-limit-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Clock className="h-5 w-5 text-purple-400" />
                <span className="bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">License Duration & Credit Pricing</span>
                <Badge variant="secondary" className="ml-1">{pricingTiers.length}/5</Badge>
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={addPricingTier}
                disabled={pricingTiers.length >= 5}
                className="border-purple-500/30 text-purple-300"
                data-testid="button-add-pricing-tier"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Tier
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {pricingTiers.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No pricing tiers configured. Click "Add Tier" to add one.</p>
            ) : (
              <div className="space-y-3">
                {pricingTiers.map((tier, index) => (
                  <div
                    key={index}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 rounded-md border border-border bg-background/50"
                    data-testid={`pricing-tier-option-${index}`}
                  >
                    <div className="grid grid-cols-2 gap-3 flex-1">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block">Duration (Days)</Label>
                        <Input
                          type="number"
                          min="1"
                          value={tier.days}
                          onChange={(e) => updatePricingTier(index, "days", e.target.value === "" ? "" : parseInt(e.target.value) || "")}
                          className="focus:border-purple-500 focus:ring-purple-500"
                          data-testid={`input-tier-days-${index}`}
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1 block flex items-center gap-1">
                          <Coins className="h-3 w-3 text-purple-400" />
                          Credit Cost
                        </Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.1"
                          value={tier.credits}
                          onChange={(e) => updatePricingTier(index, "credits", e.target.value === "" ? "" : parseFloat(e.target.value) || "")}
                          className="focus:border-purple-500 focus:ring-purple-500"
                          data-testid={`input-tier-credits-${index}`}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:pt-5">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={tier.enabled}
                          onCheckedChange={(checked) => updatePricingTier(index, "enabled", checked)}
                          data-testid={`switch-pricing-tier-${index}`}
                        />
                        <Label className="text-xs">{tier.enabled ? "Active" : "Disabled"}</Label>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => removePricingTier(index)}
                        className="border-red-500/30 text-red-400 hover:bg-red-900/20"
                        data-testid={`button-remove-pricing-tier-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-purple-400" />
              <span className="bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">Live Preview</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <p className="text-xs text-muted-foreground mb-4">This is what resellers will see in the key generation form:</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs font-medium text-purple-400 mb-2 block">Available Games</Label>
                <div className="space-y-1.5">
                  {games.filter(g => g.enabled && g.name.trim()).length > 0 ? (
                    games.filter(g => g.enabled && g.name.trim()).map((g, i) => (
                      <div key={i} className="text-sm px-3 py-2 rounded-md border border-border bg-background/50" data-testid={`preview-game-${i}`}>
                        {g.name}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground/60 italic">No active games</p>
                  )}
                </div>
              </div>
              <div>
                <Label className="text-xs font-medium text-purple-400 mb-2 block">Device Limits</Label>
                <div className="space-y-1.5">
                  {deviceLimits.filter(d => d.enabled && d.label.trim()).length > 0 ? (
                    deviceLimits.filter(d => d.enabled && d.label.trim()).map((d, i) => (
                      <div key={i} className="text-sm px-3 py-2 rounded-md border border-border bg-background/50" data-testid={`preview-device-${i}`}>
                        {d.label}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground/60 italic">No active limits</p>
                  )}
                </div>
              </div>
              <div>
                <Label className="text-xs font-medium text-purple-400 mb-2 block">Duration & Pricing</Label>
                <div className="space-y-1.5">
                  {pricingTiers.filter(p => p.enabled).length > 0 ? (
                    pricingTiers.filter(p => p.enabled).map((p, i) => (
                      <div key={i} className="text-sm px-3 py-2 rounded-md border border-border bg-background/50" data-testid={`preview-tier-${i}`}>
                        {p.days} Days / {p.credits} Credit{p.credits !== 1 ? 's' : ''}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground/60 italic">No active tiers</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
