import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import CameraPreview from "@/components/camera-preview";
import DistanceDisplay from "@/components/distance-display";
import ThresholdSettings from "@/components/threshold-settings";
import SettingsModal from "@/components/settings-modal";
import CalibrationModal from "@/components/calibration-modal";
import Instructions from "@/components/instructions";
import { Button } from "@/components/ui/button";
import type { UserSettings } from "@shared/schema";

export default function Home() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCalibrationOpen, setIsCalibrationOpen] = useState(false);
  const [currentDistance, setCurrentDistance] = useState<number | null>(null);
  const [currentFaceWidth, setCurrentFaceWidth] = useState<number | null>(null);
  const [isCalibrated, setIsCalibrated] = useState(false);
  
  // Use a default user ID for this demo
  const userId = "default-user";

  const { data: settings, isLoading } = useQuery<UserSettings>({
    queryKey: ["/api/settings", userId],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-roboto">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-md">
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="material-icons text-2xl">face</span>
            <h1 className="text-lg font-medium">Face Distance Monitor</h1>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-primary-foreground hover:bg-blue-600"
            onClick={() => setIsSettingsOpen(true)}
            data-testid="button-settings"
          >
            <span className="material-icons">settings</span>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-md">
        <CameraPreview 
          onDistanceUpdate={setCurrentDistance}
          onFaceDataUpdate={(faceWidth, calibrated) => {
            setCurrentFaceWidth(faceWidth);
            setIsCalibrated(calibrated);
          }}
          onCalibrate={(knownDistance, faceWidthPixels) => {
            console.log('Calibrated with distance:', knownDistance, 'pixels:', faceWidthPixels);
          }}
          threshold={settings?.vibrationThreshold || 30}
          vibrationEnabled={settings?.vibrationEnabled || true}
        />
        
        <DistanceDisplay 
          distance={currentDistance}
          threshold={settings?.vibrationThreshold || 30}
        />
        
        <ThresholdSettings 
          userId={userId}
          settings={settings}
        />
        
        <Instructions />
        
        {/* Calibration Card */}
        <div className="bg-surface rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-foreground">Calibration</h3>
            <span className="material-icons text-muted-foreground">tune</span>
          </div>
          
          <div className="space-y-4">
            <Button 
              className="w-full bg-primary text-primary-foreground hover:bg-blue-700"
              onClick={() => setIsCalibrationOpen(true)}
              data-testid="button-calibrate"
            >
              Calibrate Distance
            </Button>
            
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Last calibrated:</span>
              <span className="text-muted-foreground">{isCalibrated ? "Recently" : "Never"}</span>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Accuracy:</span>
              <div className="flex items-center space-x-1">
                <div className="flex space-x-0.5">
                  <div className={`w-2 h-2 rounded-full ${isCalibrated ? 'bg-secondary' : 'bg-muted'}`}></div>
                  <div className={`w-2 h-2 rounded-full ${isCalibrated ? 'bg-secondary' : 'bg-muted'}`}></div>
                  <div className={`w-2 h-2 rounded-full ${isCalibrated ? 'bg-secondary' : 'bg-muted'}`}></div>
                  <div className="w-2 h-2 bg-muted rounded-full"></div>
                  <div className="w-2 h-2 bg-muted rounded-full"></div>
                </div>
                <span className="text-muted-foreground ml-2">{isCalibrated ? "Calibrated" : "Default"}</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        userId={userId}
        settings={settings}
      />

      <CalibrationModal
        isOpen={isCalibrationOpen}
        onClose={() => setIsCalibrationOpen(false)}
        onCalibrate={(knownDistance, faceWidthPixels) => {
          console.log('Calibrating with distance:', knownDistance, 'pixels:', faceWidthPixels);
          setIsCalibrated(true);
        }}
        currentFaceWidth={currentFaceWidth}
      />
    </div>
  );
}
