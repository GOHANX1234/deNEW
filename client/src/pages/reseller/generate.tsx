import { useState, useEffect, useCallback, useRef } from "react";
import ResellerLayout from "@/layouts/reseller-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info } from "lucide-react";
import { generateRandomKey } from "@/lib/utils";

interface GameOption {
  name: string;
  enabled: boolean;
}

interface DeviceLimitOption {
  limit: number;
  label: string;
  enabled: boolean;
}

interface PricingTier {
  days: number;
  credits: number;
  enabled: boolean;
}

interface KeyConfig {
  gameOptions: GameOption[];
  deviceLimitOptions: DeviceLimitOption[];
  pricingTiers: PricingTier[];
}

const generateKeySchema = z.object({
  game: z.string().min(1, "Game selection is required"),
  deviceLimit: z.string().min(1, "Device limit is required"),
  dayTier: z.string().min(1, "Day selection is required"),
  keyCount: z.number().min(1, "Must generate at least 1 key").default(1),
  customKey: z.string().optional(),
});

type GenerateKeyValues = z.infer<typeof generateKeySchema>;

export default function ResellerGenerate() {
  const { toast } = useToast();
  const [generatedKeys, setGeneratedKeys] = useState<string[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  const { data: profile } = useQuery<{ credits: number; username: string; id: number }>({
    queryKey: ['/api/reseller/profile'],
  });

  const { data: keyConfig, isLoading: configLoading } = useQuery<KeyConfig>({
    queryKey: ['/api/key-config'],
  });

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'config_update') {
            queryClient.invalidateQueries({ queryKey: ['/api/key-config'] });
          }
        } catch (e) {
          // ignore parse errors
        }
      };

      ws.onerror = () => {};
      ws.onclose = () => {};
    } catch (e) {
      // websocket connection failed, will use polling
    }

    return () => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
    };
  }, []);

  const pricingTiers = keyConfig?.pricingTiers || [];
  const gameOptions = keyConfig?.gameOptions || [];
  const deviceLimitOptions = keyConfig?.deviceLimitOptions || [];

  const form = useForm<GenerateKeyValues>({
    resolver: zodResolver(generateKeySchema),
    defaultValues: {
      game: "",
      deviceLimit: "",
      dayTier: "",
      keyCount: 1,
      customKey: "",
    },
  });

  useEffect(() => {
    if (keyConfig) {
      const currentGame = form.getValues("game");
      const currentDevice = form.getValues("deviceLimit");
      const currentTier = form.getValues("dayTier");

      if (currentGame && !gameOptions.find(g => g.name === currentGame)) {
        form.setValue("game", "");
      }
      if (currentDevice && !deviceLimitOptions.find(d => d.limit.toString() === currentDevice)) {
        form.setValue("deviceLimit", "");
      }
      if (currentTier && !pricingTiers.find(t => t.days.toString() === currentTier)) {
        form.setValue("dayTier", "");
      }
    }
  }, [keyConfig, form, gameOptions, deviceLimitOptions, pricingTiers]);

  const generateKeyMutation = useMutation({
    mutationFn: async (values: GenerateKeyValues) => {
      try {
        const deviceLimit = parseInt(values.deviceLimit);
        const selectedDays = parseInt(values.dayTier);
        const tier = pricingTiers.find(t => t.days === selectedDays);
        
        if (!tier) {
          throw new Error("Invalid day tier selected");
        }
        
        const sessionResponse = await apiRequest("GET", "/api/auth/session");
        const sessionData = await sessionResponse.json();
        
        if (!sessionData.isAuthenticated || !sessionData.user || !sessionData.user.id) {
          throw new Error("User session not found. Please log in again.");
        }
        
        const payload = {
          game: values.game,
          deviceLimit: deviceLimit,
          days: tier.days,
          keyString: values.customKey || undefined,
          count: values.keyCount,
          resellerId: sessionData.user.id,
        };
        
        const response = await apiRequest("POST", "/api/reseller/keys/generate", payload);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to generate key");
        }
        
        const data = await response.json();
        return data;
      } catch (error: any) {
        throw new Error(error.message || "Failed to generate key");
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/reseller/profile'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reseller/keys'] });
      
      if (data.keys && data.keys.length > 0) {
        setGeneratedKeys(data.keys.map((key: any) => key.keyString));
        
        toast({
          title: "Success",
          description: `Generated ${data.keys.length} key(s) successfully`,
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate keys",
        variant: "destructive",
      });
    },
  });

  function onSubmit(values: GenerateKeyValues) {
    generateKeyMutation.mutate(values);
  }

  const handleGenerateRandomKey = () => {
    const game = form.getValues("game");
    if (!game) {
      toast({
        title: "Error",
        description: "Please select a game first",
        variant: "destructive",
      });
      return;
    }
    
    const randomKey = generateRandomKey(game);
    form.setValue("customKey", randomKey);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Key copied to clipboard",
    });
  };

  const getSelectedTier = useCallback(() => {
    const selectedDays = parseInt(form.watch("dayTier") || "0");
    return pricingTiers.find(t => t.days === selectedDays);
  }, [form, pricingTiers]);

  const getTotalCredits = useCallback(() => {
    const tier = getSelectedTier();
    return (tier?.credits || 0) * (form.watch("keyCount") || 0);
  }, [getSelectedTier, form]);

  if (configLoading) {
    return (
      <ResellerLayout>
        <div className="space-y-2 mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">Generate New Keys</h2>
          <p className="text-muted-foreground text-sm">Loading configuration...</p>
        </div>
        <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 animate-pulse">
          <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
            <div className="h-5 w-32 bg-purple-500/20 rounded" />
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-10 bg-purple-500/10 rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      </ResellerLayout>
    );
  }

  const selectedTier = getSelectedTier();
  const totalCredits = getTotalCredits();
  const insufficientCredits = (profile?.credits || 0) < totalCredits;

  return (
    <ResellerLayout>
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">Generate New Keys</h2>
        <p className="text-muted-foreground text-sm">Create license keys for your customers</p>
      </div>
      
      <Card className="border border-purple-500/20 shadow-lg shadow-purple-500/5 overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
          <CardTitle className="text-base font-medium bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">Key Generation</CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="game"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Game</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-game">
                          <SelectValue placeholder="Select a game" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {gameOptions.map((game) => (
                          <SelectItem key={game.name} value={game.name} data-testid={`option-game-${game.name}`}>
                            {game.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="deviceLimit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Device Limit</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-device-limit">
                          <SelectValue placeholder="Select device limit" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {deviceLimitOptions.map((dl) => (
                          <SelectItem key={dl.limit} value={dl.limit.toString()} data-testid={`option-device-${dl.limit}`}>
                            {dl.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dayTier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>License Duration & Credit Cost</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-day-tier">
                          <SelectValue placeholder="Select duration and cost" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {pricingTiers.map((tier) => (
                          <SelectItem key={tier.days} value={tier.days.toString()} data-testid={`option-tier-${tier.days}`}>
                            {tier.days} Days / {tier.credits} Credit{tier.credits !== 1 ? 's' : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select how many days the license will be valid and the credit cost per key
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="keyCount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Keys</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          max="100"
                          value={field.value}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === '') {
                              field.onChange('' as any);
                            } else {
                              const parsed = parseInt(value);
                              if (!isNaN(parsed)) {
                                field.onChange(parsed);
                              }
                            }
                          }}
                          className="focus:border-purple-500 focus:ring-purple-500"
                          data-testid="input-key-count"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="customKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Key (Optional)</FormLabel>
                      <div className="flex space-x-2">
                        <FormControl>
                          <Input
                            placeholder="Leave empty for auto-generate"
                            {...field}
                            className="focus:border-purple-500 focus:ring-purple-500"
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleGenerateRandomKey}
                          className="border-purple-500/30 text-purple-300 hover:bg-purple-900/40"
                        >
                          Random
                        </Button>
                      </div>
                      <FormDescription>
                        Custom key will be used only for the first key if generating multiple
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Alert className={`border ${insufficientCredits ? "bg-red-900/30 text-red-100 border-red-500/30" : "bg-purple-900/30 text-purple-100 border-purple-500/30"}`}>
                <Info className={`h-4 w-4 ${insufficientCredits ? "text-red-400" : "text-purple-400"}`} />
                <AlertTitle className={`font-bold ${insufficientCredits ? "text-red-300" : "text-purple-300"}`}>
                  {insufficientCredits ? "Insufficient Credits!" : "Cost Information"}
                </AlertTitle>
                <AlertDescription className={insufficientCredits ? "text-red-100" : "text-purple-100"}>
                  Cost per key: <span className="font-medium text-white">{selectedTier?.credits || 0} credit{(selectedTier?.credits || 0) !== 1 ? 's' : ''}</span> x {form.watch("keyCount")} key{form.watch("keyCount") !== 1 ? 's' : ''} = <span className="font-medium text-white">{totalCredits} credit{totalCredits !== 1 ? 's' : ''}</span>
                  <br />
                  You have <span className="font-medium text-white">{profile?.credits || 0}</span> credits available.
                  {insufficientCredits && (
                    <div className="mt-2 text-red-200 font-medium">
                      You need {(totalCredits - (profile?.credits || 0)).toFixed(1)} more credits to generate {form.watch("keyCount")} key(s).
                    </div>
                  )}
                </AlertDescription>
              </Alert>

              <Button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white text-lg py-6 glow disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={generateKeyMutation.isPending || insufficientCredits || !form.watch("dayTier")}
                data-testid="button-generate-keys"
              >
                {generateKeyMutation.isPending
                  ? "Generating..."
                  : insufficientCredits
                    ? "INSUFFICIENT CREDITS"
                    : `GENERATE ${form.watch("keyCount") || 0} KEY${(form.watch("keyCount") || 0) !== 1 ? 'S' : ''}`}
              </Button>
            </form>
          </Form>

          {generatedKeys.length > 0 && (
            <div className="mt-6 p-4 border border-purple-500/30 rounded-md bg-gradient">
              <h3 className="text-lg font-medium mb-4 text-purple-300">Your Generated Keys:</h3>
              <div className="space-y-3">
                {generatedKeys.map((key, index) => (
                  <div key={index} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <code className="flex-1 font-mono text-sm bg-purple-900/40 text-purple-100 p-3 rounded-md border border-purple-500/20">
                      {key}
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-purple-500/30 text-purple-300 hover:bg-purple-900/40 hover:text-purple-100"
                      onClick={() => copyToClipboard(key)}
                      data-testid={`button-copy-key-${index}`}
                    >
                      Copy Key
                    </Button>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-purple-300 opacity-70">Remember to keep your keys secure and share them only with trusted users.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </ResellerLayout>
  );
}
