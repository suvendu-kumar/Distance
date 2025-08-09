import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UserSettings } from "@shared/schema";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  settings: UserSettings | undefined;
}

export default function SettingsModal({ isOpen, onClose, userId, settings }: SettingsModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: Partial<UserSettings>) => {
      const response = await apiRequest("PUT", `/api/settings/${userId}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings", userId] });
      toast({
        title: "Settings updated",
        description: "Your preferences have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateSetting = (key: keyof UserSettings, value: any) => {
    updateSettingsMutation.mutate({ [key]: value });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <span className="material-icons">settings</span>
            <span>Settings</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Performance Settings */}
          <div>
            <h3 className="font-medium mb-3 text-foreground">Performance</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="high-accuracy" className="text-sm">High Accuracy Mode</Label>
                <Switch
                  id="high-accuracy"
                  checked={settings?.highAccuracyMode || false}
                  onCheckedChange={(checked) => updateSetting("highAccuracyMode", checked)}
                  data-testid="switch-high-accuracy"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="smooth-updates" className="text-sm">Smooth Distance Updates</Label>
                <Switch
                  id="smooth-updates"
                  checked={settings?.smoothUpdates ?? true}
                  onCheckedChange={(checked) => updateSetting("smoothUpdates", checked)}
                  data-testid="switch-smooth-updates"
                />
              </div>
            </div>
          </div>
          
          {/* Feedback Settings */}
          <div>
            <h3 className="font-medium mb-3 text-foreground">Feedback</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="vibration-intensity" className="text-sm">Vibration Intensity</Label>
                <Select
                  value={settings?.vibrationIntensity || "medium"}
                  onValueChange={(value) => updateSetting("vibrationIntensity", value)}
                >
                  <SelectTrigger className="w-24" data-testid="select-vibration-intensity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="strong">Strong</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="sound-alerts" className="text-sm">Sound Alerts</Label>
                <Switch
                  id="sound-alerts"
                  checked={settings?.soundAlerts || false}
                  onCheckedChange={(checked) => updateSetting("soundAlerts", checked)}
                  data-testid="switch-sound-alerts"
                />
              </div>
            </div>
          </div>
          
          {/* About */}
          <div>
            <h3 className="font-medium mb-3 text-foreground">About</h3>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>Version 1.0.0</p>
              <p>Face Distance Monitor</p>
              <p>Built with MediaPipe & Web APIs</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
