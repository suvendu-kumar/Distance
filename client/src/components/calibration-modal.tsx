import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CalibrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCalibrate: (knownDistance: number, faceWidthPixels: number) => void;
  currentFaceWidth: number | null;
}

export default function CalibrationModal({ 
  isOpen, 
  onClose, 
  onCalibrate, 
  currentFaceWidth 
}: CalibrationModalProps) {
  const [knownDistance, setKnownDistance] = useState<string>("50");

  const handleCalibrate = () => {
    const distance = parseFloat(knownDistance);
    if (distance >= 20 && distance <= 100 && currentFaceWidth) {
      onCalibrate(distance, currentFaceWidth);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <span className="material-icons">tune</span>
            <span>Calibrate Distance</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <span className="material-icons text-blue-600 text-lg flex-shrink-0 mt-0.5">info</span>
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Calibration Instructions:</p>
                <ol className="text-xs space-y-1 list-decimal list-inside">
                  <li>Measure the actual distance from your face to the phone</li>
                  <li>Make sure your face is clearly visible in the camera</li>
                  <li>Enter the measured distance below</li>
                  <li>Click "Calibrate" to improve accuracy</li>
                </ol>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="distance-input">Current distance from your face (cm):</Label>
            <Input
              id="distance-input"
              type="number"
              value={knownDistance}
              onChange={(e) => setKnownDistance(e.target.value)}
              min={20}
              max={100}
              step={1}
              placeholder="50"
              data-testid="input-calibration-distance"
            />
          </div>

          {!currentFaceWidth && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <span className="material-icons text-yellow-600 text-sm">warning</span>
                <span className="text-sm text-yellow-800">
                  No face detected. Make sure your face is visible in the camera.
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose} data-testid="button-cancel-calibration">
              Cancel
            </Button>
            <Button 
              onClick={handleCalibrate} 
              disabled={!currentFaceWidth || !knownDistance}
              data-testid="button-confirm-calibration"
            >
              Calibrate
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}