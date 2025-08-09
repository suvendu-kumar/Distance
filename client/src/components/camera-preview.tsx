import { useEffect } from "react";
import { useCamera } from "@/hooks/use-camera";
import { useFaceDetection } from "@/hooks/use-face-detection";
import { useVibration } from "@/hooks/use-vibration";
import { Button } from "@/components/ui/button";

interface CameraPreviewProps {
  onDistanceUpdate: (distance: number | null) => void;
  onFaceDataUpdate: (faceWidth: number | null, isCalibrated: boolean) => void;
  onCalibrate: (knownDistance: number, faceWidthPixels: number) => void;
  threshold: number;
  vibrationEnabled: boolean;
}

export default function CameraPreview({ onDistanceUpdate, onFaceDataUpdate, onCalibrate, threshold, vibrationEnabled }: CameraPreviewProps) {
  const { videoRef, stream, error, isLoading, requestCamera } = useCamera();
  const { faceRect, distance, isModelLoaded, calibrate, currentFaceWidth } = useFaceDetection(videoRef.current, !!stream);
  const { vibrate } = useVibration();

  // Update parent component with distance
  useEffect(() => {
    onDistanceUpdate(distance);
  }, [distance, onDistanceUpdate]);

  // Update parent component with face data
  useEffect(() => {
    onFaceDataUpdate(currentFaceWidth || null, isModelLoaded);
  }, [currentFaceWidth, isModelLoaded, onFaceDataUpdate]);

  // Handle calibration callback
  const handleCalibrate = (knownDistance: number, faceWidthPixels: number) => {
    calibrate(knownDistance, faceWidthPixels);
    onCalibrate(knownDistance, faceWidthPixels);
  };

  // Handle vibration feedback
  useEffect(() => {
    if (vibrationEnabled && distance && distance < threshold) {
      vibrate(200);
    }
  }, [distance, threshold, vibrationEnabled, vibrate]);

  // Auto-request camera on mount
  useEffect(() => {
    requestCamera();
  }, []);

  return (
    <div className="bg-surface rounded-xl shadow-lg overflow-hidden mb-6">
      <div className="bg-gray-900 relative" style={{ aspectRatio: "4/3" }}>
        {/* Video Element */}
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          autoPlay
          muted
          playsInline
          data-testid="video-camera-feed"
        />
        
        {/* Face Detection Overlay */}
        {faceRect && stream && (
          <div
            className="absolute border-2 border-secondary rounded-lg opacity-75 transition-all duration-300"
            style={{
              left: `${(faceRect.x / (videoRef.current?.videoWidth || 1)) * 100}%`,
              top: `${(faceRect.y / (videoRef.current?.videoHeight || 1)) * 100}%`,
              width: `${(faceRect.width / (videoRef.current?.videoWidth || 1)) * 100}%`,
              height: `${(faceRect.height / (videoRef.current?.videoHeight || 1)) * 100}%`,
            }}
            data-testid="overlay-face-detection"
          />
        )}

        {/* Camera Status Indicator */}
        {stream && (
          <div className="absolute top-4 right-4 flex items-center space-x-2">
            <div className="w-2 h-2 bg-secondary rounded-full animate-pulse"></div>
            <span className="text-white text-xs bg-black bg-opacity-50 px-2 py-1 rounded">LIVE</span>
          </div>
        )}

        {/* Camera Error State */}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 text-white">
            <span className="material-icons text-6xl text-gray-400 mb-4">no_photography</span>
            <p className="text-center px-4">
              <span className="block text-lg font-medium mb-2">Camera Access Required</span>
              <span className="text-sm text-gray-300">Please allow camera access to measure face distance</span>
            </p>
            <Button 
              className="mt-4 bg-primary px-4 py-2 rounded-lg font-medium" 
              onClick={requestCamera}
              data-testid="button-enable-camera"
            >
              Enable Camera
            </Button>
          </div>
        )}

        {/* Loading State */}
        {(isLoading || !isModelLoaded) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
            <span className="text-sm">
              {isLoading ? "Accessing camera..." : "Loading BlazeFace model..."}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
