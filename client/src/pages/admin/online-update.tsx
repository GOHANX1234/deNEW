import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "@/layouts/admin-layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Download,
  Eye,
  EyeOff,
  Calendar,
  Smartphone,
  Package,
  Tag,
  FileText,
  AlertTriangle,
  ArrowLeft,
  History,
  Shield,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface OnlineUpdate {
  id: number;
  appName: string;
  version: string;
  title: string;
  message: string;
  changelog?: string | null;
  downloadUrl?: string | null;
  forceUpdate: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UpdateFormData {
  appName: string;
  version: string;
  title: string;
  message: string;
  changelog: string;
  downloadUrl: string;
  forceUpdate: boolean;
  isActive: boolean;
}

function UpdateForm({ 
  initialData, 
  onSubmit, 
  onCancel, 
  isLoading,
  existingApps,
}: {
  initialData?: OnlineUpdate;
  onSubmit: (data: UpdateFormData) => void;
  onCancel: () => void;
  isLoading: boolean;
  existingApps: string[];
}) {
  const [formData, setFormData] = useState<UpdateFormData>({
    appName: initialData?.appName || "",
    version: initialData?.version || "",
    title: initialData?.title || "",
    message: initialData?.message || "",
    changelog: initialData?.changelog || "",
    downloadUrl: initialData?.downloadUrl || "",
    forceUpdate: initialData?.forceUpdate ?? false,
    isActive: initialData?.isActive ?? true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showExistingApps, setShowExistingApps] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.appName.trim()) {
      newErrors.appName = "App name is required";
    } else if (formData.appName.length > 100) {
      newErrors.appName = "App name must be less than 100 characters";
    }
    
    if (!formData.version.trim()) {
      newErrors.version = "Version is required";
    } else if (!/^\d+\.\d+\.\d+$/.test(formData.version)) {
      newErrors.version = "Version must follow semantic versioning (e.g., 1.0.0)";
    }
    
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.length > 100) {
      newErrors.title = "Title must be less than 100 characters";
    }
    
    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    } else if (formData.message.length > 500) {
      newErrors.message = "Message must be less than 500 characters";
    }

    if (formData.downloadUrl && formData.downloadUrl.trim()) {
      try {
        new URL(formData.downloadUrl);
      } catch {
        newErrors.downloadUrl = "Please enter a valid URL";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="appName" className="text-sm">App / APK Name</Label>
        <div className="relative">
          <Input
            id="appName"
            value={formData.appName}
            onChange={(e) => setFormData(prev => ({ ...prev, appName: e.target.value }))}
            placeholder="e.g., PUBG Tool, Free Fire Mod"
            className={`${errors.appName ? "border-red-500" : ""}`}
            data-testid="input-app-name"
          />
          {existingApps.length > 0 && !initialData && (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-purple-400 hover:text-purple-300"
              onClick={() => setShowExistingApps(!showExistingApps)}
              data-testid="button-toggle-existing-apps"
            >
              {showExistingApps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
        </div>
        {showExistingApps && existingApps.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {existingApps.map(app => (
              <button
                key={app}
                type="button"
                className="text-xs bg-purple-900/30 text-purple-300 px-2 py-1 rounded hover:bg-purple-900/50 transition-colors"
                onClick={() => {
                  setFormData(prev => ({ ...prev, appName: app }));
                  setShowExistingApps(false);
                }}
                data-testid={`button-select-app-${app}`}
              >
                {app}
              </button>
            ))}
          </div>
        )}
        {errors.appName && <p className="text-xs text-red-500">{errors.appName}</p>}
      </div>

      <div className="space-y-1">
        <Label htmlFor="version" className="text-sm">Version (Semantic)</Label>
        <Input
          id="version"
          value={formData.version}
          onChange={(e) => setFormData(prev => ({ ...prev, version: e.target.value }))}
          placeholder="e.g., 1.0.0, 2.1.3"
          className={`${errors.version ? "border-red-500" : ""}`}
          data-testid="input-version"
        />
        {errors.version && <p className="text-xs text-red-500">{errors.version}</p>}
      </div>

      <div className="space-y-1">
        <Label htmlFor="title" className="text-sm">Update Title</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., New Features & Bug Fixes"
          className={`${errors.title ? "border-red-500" : ""}`}
          data-testid="input-title"
        />
        {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}
      </div>

      <div className="space-y-1">
        <Label htmlFor="message" className="text-sm">Message</Label>
        <Textarea
          id="message"
          value={formData.message}
          onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
          placeholder="Short description shown to users"
          rows={2}
          className={`resize-none ${errors.message ? "border-red-500" : ""}`}
          data-testid="input-message"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          {errors.message && <span className="text-red-500">{errors.message}</span>}
          <span className="ml-auto">{formData.message.length}/500</span>
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="changelog" className="text-sm">Changelog (Optional)</Label>
        <Textarea
          id="changelog"
          value={formData.changelog}
          onChange={(e) => setFormData(prev => ({ ...prev, changelog: e.target.value }))}
          placeholder="- Added new feature X&#10;- Fixed crash on startup&#10;- Improved performance"
          rows={4}
          className="resize-none"
          data-testid="input-changelog"
        />
        <div className="flex justify-end text-xs text-muted-foreground">
          <span>{formData.changelog.length}/2000</span>
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="downloadUrl" className="text-sm">Download URL (Optional)</Label>
        <Input
          id="downloadUrl"
          type="url"
          value={formData.downloadUrl}
          onChange={(e) => setFormData(prev => ({ ...prev, downloadUrl: e.target.value }))}
          placeholder="https://example.com/download/app-v2.0.0.apk"
          className={`${errors.downloadUrl ? "border-red-500" : ""}`}
          data-testid="input-download-url"
        />
        {errors.downloadUrl && <p className="text-xs text-red-500">{errors.downloadUrl}</p>}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex items-center space-x-2">
          <Switch
            id="forceUpdate"
            checked={formData.forceUpdate}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, forceUpdate: checked }))}
            data-testid="switch-force-update"
          />
          <Label htmlFor="forceUpdate" className="text-sm">Force Update</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="isActive"
            checked={formData.isActive}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
            data-testid="switch-active"
          />
          <Label htmlFor="isActive" className="text-sm">Active</Label>
        </div>
      </div>

      {formData.forceUpdate && (
        <div className="flex items-start gap-2 p-3 bg-orange-900/20 border border-orange-500/30 rounded-md">
          <AlertTriangle className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-orange-300">
            Force update will require users to update before they can continue using the app.
          </p>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel">
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} className="bg-purple-600 hover:bg-purple-700" data-testid="button-submit">
          {isLoading ? "Saving..." : initialData ? "Save Changes" : "Create Update"}
        </Button>
      </div>
    </form>
  );
}

export default function AdminOnlineUpdate() {
  const [showForm, setShowForm] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState<OnlineUpdate | null>(null);
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [expandedChangelog, setExpandedChangelog] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: updates, isLoading } = useQuery<OnlineUpdate[]>({
    queryKey: ['/api/admin/online-updates'],
  });

  const uniqueApps = updates 
    ? Array.from(new Set(updates.map(u => u.appName)))
    : [];

  const filteredUpdates = updates
    ? selectedApp 
      ? updates.filter(u => u.appName === selectedApp)
      : updates
    : [];

  const appGroups = uniqueApps.map(appName => {
    const appUpdates = updates?.filter(u => u.appName === appName) || [];
    const latestUpdate = appUpdates[0];
    const activeCount = appUpdates.filter(u => u.isActive).length;
    return { appName, updates: appUpdates, latestUpdate, activeCount, totalCount: appUpdates.length };
  });

  const createMutation = useMutation({
    mutationFn: async (data: UpdateFormData) => {
      const response = await apiRequest('POST', '/api/admin/online-updates', data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create update');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/online-updates'] });
      setShowForm(false);
      toast({ title: "Success", description: "Update created successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateFormData }) => {
      const response = await apiRequest('PUT', `/api/admin/online-updates/${id}`, data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/online-updates'] });
      setEditingUpdate(null);
      toast({ title: "Success", description: "Update saved successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest('DELETE', `/api/admin/online-updates/${id}`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete update');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/online-updates'] });
      toast({ title: "Success", description: "Update deleted successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleDelete = (update: OnlineUpdate) => {
    if (window.confirm(`Are you sure you want to delete "${update.title}" (v${update.version})?`)) {
      deleteMutation.mutate(update.id);
    }
  };

  if (showForm || editingUpdate) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { setShowForm(false); setEditingUpdate(null); }}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">
                {editingUpdate ? "Edit Update" : "New Update"}
              </h2>
              <p className="text-muted-foreground text-sm">
                {editingUpdate ? `Editing ${editingUpdate.appName} v${editingUpdate.version}` : "Create a new version update for an APK"}
              </p>
            </div>
          </div>
          
          <Card className="border border-purple-500/20">
            <CardContent className="p-4 sm:p-6">
              <UpdateForm
                initialData={editingUpdate || undefined}
                onSubmit={(data) => {
                  if (editingUpdate) {
                    updateMutation.mutate({ id: editingUpdate.id, data });
                  } else {
                    createMutation.mutate(data);
                  }
                }}
                onCancel={() => { setShowForm(false); setEditingUpdate(null); }}
                isLoading={createMutation.isPending || updateMutation.isPending}
                existingApps={uniqueApps}
              />
            </CardContent>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">
              Online Updates
            </h2>
            <p className="text-muted-foreground text-sm">
              Manage version updates for multiple APKs with version control
            </p>
          </div>
          
          <Button 
            className="bg-purple-600 hover:bg-purple-700" 
            onClick={() => setShowForm(true)}
            data-testid="button-create-update"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Update
          </Button>
        </div>

        {/* API Info */}
        <Card className="border border-blue-500/20 bg-blue-900/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-blue-400 flex items-center gap-2">
              <Smartphone className="h-4 w-4" />
              App Integration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-muted/50 rounded-md p-3">
                <p className="text-xs text-muted-foreground mb-1">All active updates:</p>
                <code className="text-xs bg-background px-2 py-1 rounded font-mono">GET /api/updates</code>
              </div>
              <div className="bg-muted/50 rounded-md p-3">
                <p className="text-xs text-muted-foreground mb-1">Check for app update:</p>
                <code className="text-xs bg-background px-2 py-1 rounded font-mono break-all">GET /api/updates/check?app=NAME&version=1.0.0</code>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* App Filter Tabs */}
        {uniqueApps.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedApp(null)}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                selectedApp === null
                  ? "bg-purple-600 text-white"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
              data-testid="button-filter-all"
            >
              All Apps ({updates?.length || 0})
            </button>
            {appGroups.map(group => (
              <button
                key={group.appName}
                onClick={() => setSelectedApp(group.appName)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors flex items-center gap-2 ${
                  selectedApp === group.appName
                    ? "bg-purple-600 text-white"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
                data-testid={`button-filter-${group.appName}`}
              >
                <Package className="w-3.5 h-3.5" />
                {group.appName}
                <span className="text-xs opacity-70">({group.totalCount})</span>
              </button>
            ))}
          </div>
        )}

        {/* App Summary Cards - show only when "All" is selected */}
        {selectedApp === null && appGroups.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {appGroups.map(group => (
              <Card
                key={group.appName}
                className="border border-purple-500/20 cursor-pointer hover-elevate"
                onClick={() => setSelectedApp(group.appName)}
                data-testid={`card-app-${group.appName}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="bg-purple-900/30 p-2 rounded-md">
                        <Package className="h-5 w-5 text-purple-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{group.appName}</h3>
                        <p className="text-xs text-muted-foreground">{group.totalCount} version(s)</p>
                      </div>
                    </div>
                    {group.latestUpdate && (
                      <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                        <Tag className="w-3 h-3 mr-1" />
                        v{group.latestUpdate.version}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{group.activeCount} active</span>
                    {group.latestUpdate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(group.latestUpdate.createdAt)}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Updates List */}
        <div className="space-y-4">
          {selectedApp && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedApp(null)}
                data-testid="button-back-all"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                All Apps
              </Button>
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Package className="h-5 w-5 text-purple-400" />
                {selectedApp}
                <Badge variant="secondary" className="text-xs">{filteredUpdates.length} version(s)</Badge>
              </h3>
            </div>
          )}

          {isLoading ? (
            <div className="grid gap-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-muted rounded w-1/3 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-2/3 mb-4"></div>
                    <div className="h-8 bg-muted rounded w-20"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredUpdates.length > 0 ? (
            <div className="space-y-3">
              {filteredUpdates.map((update) => (
                <Card 
                  key={update.id} 
                  className={`border transition-all ${
                    update.isActive 
                      ? 'border-green-500/20' 
                      : 'border-gray-500/20 opacity-70'
                  }`}
                  data-testid={`card-update-${update.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-3">
                      {/* Header Row */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                            <Tag className="w-3 h-3 mr-1" />
                            v{update.version}
                          </Badge>
                          {!selectedApp && (
                            <Badge variant="secondary">
                              <Package className="w-3 h-3 mr-1" />
                              {update.appName}
                            </Badge>
                          )}
                          <Badge 
                            variant={update.isActive ? "default" : "secondary"}
                            className={update.isActive ? "bg-green-600" : ""}
                          >
                            {update.isActive ? (
                              <><Eye className="h-3 w-3 mr-1" />Active</>
                            ) : (
                              <><EyeOff className="h-3 w-3 mr-1" />Inactive</>
                            )}
                          </Badge>
                          {update.forceUpdate && (
                            <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
                              <Shield className="w-3 h-3 mr-1" />
                              Force
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setEditingUpdate(update)}
                            data-testid={`button-edit-${update.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleDelete(update)}
                            disabled={deleteMutation.isPending}
                            className="text-red-500 hover:text-red-400"
                            data-testid={`button-delete-${update.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Content */}
                      <div>
                        <h4 className="font-semibold text-sm mb-1">{update.title}</h4>
                        <p className="text-sm text-muted-foreground">{update.message}</p>
                      </div>

                      {/* Changelog */}
                      {update.changelog && (
                        <div>
                          <button
                            className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors"
                            onClick={() => setExpandedChangelog(expandedChangelog === update.id ? null : update.id)}
                            data-testid={`button-changelog-${update.id}`}
                          >
                            <FileText className="w-3 h-3" />
                            {expandedChangelog === update.id ? "Hide Changelog" : "View Changelog"}
                            {expandedChangelog === update.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                          {expandedChangelog === update.id && (
                            <div className="mt-2 p-3 bg-muted/30 rounded-md border border-border">
                              <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-mono">{update.changelog}</pre>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Footer */}
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        {update.downloadUrl && (
                          <a 
                            href={update.downloadUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-purple-400 hover:text-purple-300"
                            data-testid={`link-download-${update.id}`}
                          >
                            <Download className="w-3 h-3" />
                            Download
                          </a>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Created {formatDate(update.createdAt)}
                        </span>
                        {update.updatedAt !== update.createdAt && (
                          <span className="flex items-center gap-1">
                            <History className="w-3 h-3" />
                            Updated {formatDate(update.updatedAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border border-purple-500/20">
              <CardContent className="py-12">
                <div className="text-center space-y-4">
                  <div className="bg-purple-900/30 w-16 h-16 rounded-full mx-auto flex items-center justify-center">
                    <Package className="h-8 w-8 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">
                      {selectedApp ? `No updates for ${selectedApp}` : "No updates yet"}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedApp 
                        ? "Create a new version update for this app"
                        : "Create your first update to manage APK versions"}
                    </p>
                  </div>
                  <Button 
                    onClick={() => setShowForm(true)}
                    className="bg-purple-600 hover:bg-purple-700"
                    data-testid="button-create-first"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Update
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
