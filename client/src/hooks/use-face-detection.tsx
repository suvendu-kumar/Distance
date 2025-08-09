import { useState, useEffect, useRef } from "react";

interface FaceRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Improved face detection with better distance calculation
export function useFaceDetection(videoElement: HTMLVideoElement | null, isEnabled: boolean = true) {
  const [faceRect, setFaceRect] = useState<FaceRect | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const calibrationRef = useRef<{ focalLength: number; isCalibrated: boolean }>({
    focalLength: 600, // Default focal length estimation
    isCalibrated: false
  });
  const [isCalibrated, setIsCalibrated] = useState(false);
  const distanceHistoryRef = useRef<number[]>([]);

  // Initialize canvas for processing
  useEffect(() => {
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
      contextRef.current = canvasRef.current.getContext('2d');
    }
  }, []);

  // Real face detection using contrast and edge detection
  const detectFaceInImage = (imageData: ImageData): FaceRect | null => {
    const { data, width, height } = imageData;
    
    // Convert to grayscale for better processing
    const grayData = new Uint8Array(width * height);
    for (let i = 0; i < data.length; i += 4) {
      const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      grayData[i / 4] = gray;
    }

    // Find regions with high contrast (likely face features)
    const edgeMap = new Uint8Array(width * height);
    const threshold = 30;
    
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;
        const current = grayData[idx];
        
        // Calculate gradient in all directions
        const gradientX = Math.abs(grayData[idx + 1] - grayData[idx - 1]);
        const gradientY = Math.abs(grayData[idx + width] - grayData[idx - width]);
        const gradient = Math.sqrt(gradientX * gradientX + gradientY * gradientY);
        
        edgeMap[idx] = gradient > threshold ? 255 : 0;
      }
    }

    // Find connected components (potential face regions)
    const visited = new Uint8Array(width * height);
    const components: Array<{x: number, y: number, width: number, height: number, size: number}> = [];
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (edgeMap[idx] && !visited[idx]) {
          const component = floodFill(edgeMap, visited, x, y, width, height);
          if (component.size > 100) { // Filter small noise
            components.push(component);
          }
        }
      }
    }

    if (components.length === 0) return null;

    // Find the largest component in the upper half of the image (likely face)
    const upperHalfComponents = components.filter(c => c.y < height * 0.7);
    if (upperHalfComponents.length === 0) return null;
    
    const largestComponent = upperHalfComponents.reduce((max, current) => 
      current.size > max.size ? current : max
    );

    // Validate face proportions
    const aspectRatio = largestComponent.width / largestComponent.height;
    if (aspectRatio < 0.5 || aspectRatio > 2.0) return null;
    
    // Expand the bounding box slightly for better face coverage
    const padding = 0.2;
    const expandedWidth = largestComponent.width * (1 + padding);
    const expandedHeight = largestComponent.height * (1 + padding);
    
    return {
      x: Math.max(0, largestComponent.x - expandedWidth * padding / 2),
      y: Math.max(0, largestComponent.y - expandedHeight * padding / 2),
      width: Math.min(width, expandedWidth),
      height: Math.min(height, expandedHeight)
    };
  };

  // Flood fill algorithm to find connected components
  const floodFill = (edgeMap: Uint8Array, visited: Uint8Array, startX: number, startY: number, width: number, height: number) => {
    const stack = [{x: startX, y: startY}];
    let minX = startX, maxX = startX, minY = startY, maxY = startY;
    let size = 0;
    
    while (stack.length > 0) {
      const {x, y} = stack.pop()!;
      const idx = y * width + x;
      
      if (x < 0 || x >= width || y < 0 || y >= height || visited[idx] || !edgeMap[idx]) {
        continue;
      }
      
      visited[idx] = 1;
      size++;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      
      // Add neighbors
      stack.push({x: x + 1, y}, {x: x - 1, y}, {x, y: y + 1}, {x, y: y - 1});
    }
    
    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
      size
    };
  };

  // Calculate distance using pinhole camera model with improved accuracy
  const calculateDistance = (faceWidthPixels: number): number => {
    // Average human face width measured from ear to ear
    const AVERAGE_FACE_WIDTH_CM = 14.0;
    
    let focalLengthPixels;
    
    if (calibrationRef.current.isCalibrated) {
      // Use calibrated focal length for better accuracy
      focalLengthPixels = calibrationRef.current.focalLength;
    } else {
      // More accurate estimation based on common mobile device camera specs
      const videoWidth = canvasRef.current?.width || 640;
      const videoHeight = canvasRef.current?.height || 480;
      
      // Most mobile cameras have 60-80 degree horizontal field of view
      const horizontalFOVDegrees = 70; // Typical mobile camera FOV
      const horizontalFOVRadians = (horizontalFOVDegrees * Math.PI) / 180;
      
      // Calculate focal length using field of view: f = (image_width / 2) / tan(FOV / 2)
      focalLengthPixels = (videoWidth / 2) / Math.tan(horizontalFOVRadians / 2);
    }
    
    // Distance = (Real_Width * Focal_Length) / Pixel_Width
    const distanceCM = (AVERAGE_FACE_WIDTH_CM * focalLengthPixels) / faceWidthPixels;
    
    // Apply reasonable bounds and round to nearest cm
    const boundedDistance = Math.max(20, Math.min(200, distanceCM));
    return Math.round(boundedDistance);
  };

  const detectFace = () => {
    if (!videoElement || !contextRef.current || !canvasRef.current || 
        videoElement.videoWidth === 0 || videoElement.videoHeight === 0) return;

    const canvas = canvasRef.current;
    const context = contextRef.current;
    
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    
    // Draw current video frame to canvas
    context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
    
    try {
      // Get image data for analysis
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      
      // Detect face in the image
      const detectedFace = detectFaceInImage(imageData);
      
      if (detectedFace) {
        setFaceRect(detectedFace);
        
        // Calculate actual distance
        const calculatedDistance = calculateDistance(detectedFace.width);
        
        // Apply smoothing to reduce jitter
        distanceHistoryRef.current.push(calculatedDistance);
        if (distanceHistoryRef.current.length > 5) {
          distanceHistoryRef.current.shift(); // Keep last 5 measurements
        }
        
        // Use median filtering for stability
        const sortedHistory = [...distanceHistoryRef.current].sort((a, b) => a - b);
        const medianDistance = sortedHistory[Math.floor(sortedHistory.length / 2)];
        
        setDistance(Math.round(medianDistance));
        
        // Debug logging to verify real calculations
        if (Math.random() < 0.1) { // Log 10% of the time to avoid spam
          console.log('Face detected:', {
            faceWidthPixels: detectedFace.width,
            calculatedDistance,
            smoothedDistance: medianDistance,
            focalLength: calibrationRef.current.focalLength,
            isCalibrated: calibrationRef.current.isCalibrated
          });
        }
      } else {
        // If no face detected, clear previous detection after a delay
        setTimeout(() => {
          setFaceRect(null);
          setDistance(null);
          distanceHistoryRef.current = []; // Clear history
        }, 1000);
      }
    } catch (error) {
      console.error('Face detection error:', error);
    }
  };

  useEffect(() => {
    if (!isEnabled || !videoElement) return;

    const interval = setInterval(detectFace, 200); // 5 FPS for better performance
    
    return () => clearInterval(interval);
  }, [videoElement, isEnabled]);

  // Calibration function
  const calibrate = (knownDistance: number, faceWidthPixels: number) => {
    // Calculate focal length based on known distance and face width
    const AVERAGE_FACE_WIDTH_CM = 14.5;
    const calculatedFocalLength = (faceWidthPixels * knownDistance) / AVERAGE_FACE_WIDTH_CM;
    
    calibrationRef.current = {
      focalLength: calculatedFocalLength,
      isCalibrated: true
    };
    setIsCalibrated(true);
    
    console.log('Camera calibrated with focal length:', calculatedFocalLength);
  };

  return {
    faceRect,
    distance,
    isCalibrated,
    calibrate,
  };
}
