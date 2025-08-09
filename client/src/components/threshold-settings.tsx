import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UserSettings } from "@shared/schema";

interface ThresholdSettingsProps {
  userId: string;
  settings: UserSettings | undefined;
}

export default function ThresholdSettings({ userId, settings }: ThresholdSettingsProps) {
  const [threshold, setThreshold] = useState(settings?.vibrationThreshold || 30);
  const [vibrationEnabled, setVibrationEnabled] = useState(settings?.vibrationEnabled ?? true);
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

  const handleThresholdChange = (value: string) => {
    const numValue = parseInt(value);
    if (numValue >= 10 && numValue <= 100) {
      setThreshold(numValue);
      updateSettingsMutation.mutate({ vibrationThreshold: numValue });
    }
  };

  const handleVibrationToggle = (enabled: boolean) => {
    setVibrationEnabled(enabled);
    updateSettingsMutation.mutate({ vibrationEnabled: enabled });
  };

  const setPresetThreshold = (value: number) => {
    setThreshold(value);
    updateSettingsMutation.mutate({ vibrationThreshold: value });
  };

  return (
    <div className="bg-surface rounded-xl shadow-lg p-6 mb-6">
      <h3 className="text-lg font-medium text-foreground mb-4">Vibration Threshold</h3>
      
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <Label htmlFor="thresholdInput" className="block text-sm font-medium text-muted-foreground mb-2">
            Distance (cm)
          </Label>
          <div className="relative">
            <Input
              id="thresholdInput"
              type="number"
              value={threshold}
              onChange={(e) => handleThresholdChange(e.target.value)}
              min={10}
              max={100}
              step={1}
              className="text-center text-xl font-medium pr-12"
              data-testid="input-threshold"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <span className="text-muted-foreground text-sm">cm</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col items-center">
          <Label className="text-sm font-medium text-muted-foreground mb-2">Vibration</Label>
          <Switch
            checked={vibrationEnabled}
            onCheckedChange={handleVibrationToggle}
            data-testid="switch-vibration"
          />
        </div>
      </div>

      {/* Threshold Presets */}
      <div className="mt-4">
        <p className="text-xs text-muted-foreground mb-2">Quick presets:</p>
        <div className="flex space-x-2">
          {[20, 30, 40, 50].map((preset) => (
            <Button
              key={preset}
              variant="outline"
              size="sm"
              onClick={() => setPresetThreshold(preset)}
              className="text-sm"
              data-testid={`button-preset-${preset}`}
            >
              {preset}cm
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
