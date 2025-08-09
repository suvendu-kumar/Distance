import { useState, useEffect, useRef } from "react";
import * as tf from '@tensorflow/tfjs';
import * as blazeface from '@tensorflow-models/blazeface';

interface FaceRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Real face detection using BlazeFace model (exactly like the HTML file)
export function useFaceDetection(videoElement: HTMLVideoElement | null, isEnabled: boolean = true) {
  const [faceRect, setFaceRect] = useState<FaceRect | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const modelRef = useRef<blazeface.BlazeFaceModel | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const distanceHistoryRef = useRef<number[]>([]);

  // Initialize TensorFlow.js and load BlazeFace model
  useEffect(() => {
    const loadModel = async () => {
      try {
        // Set TensorFlow.js backend
        await tf.ready();
        console.log('TensorFlow.js loaded');
        
        // Load BlazeFace model
        const model = await blazeface.load();
        modelRef.current = model;
        setIsModelLoaded(true);
        console.log("BlazeFace model loaded!");
      } catch (error) {
        console.error('Error loading BlazeFace model:', error);
      }
    };

    loadModel();
  }, []);

  // Start face detection when video is ready and model is loaded
  useEffect(() => {
    if (!videoElement || !isModelLoaded || !modelRef.current || !isEnabled) {
      return;
    }

    const runDetection = async () => {
      if (!modelRef.current || !videoElement) return;

      try {
        // Run BlazeFace detection (exactly like the HTML file)
        const predictions = await modelRef.current.estimateFaces(videoElement, false);

        if (predictions.length > 0) {
          const face = predictions[0];
          const topLeft = face.topLeft as [number, number];
          const bottomRight = face.bottomRight as [number, number];
          const x = topLeft[0];
          const y = topLeft[1];
          const width = bottomRight[0] - x;
          const height = bottomRight[1] - y;

          // Create face rectangle
          const faceRect: FaceRect = { x, y, width, height };
          setFaceRect(faceRect);

          // Calculate distance using the same formula as the HTML file
          const faceWidth = width;
          const calculatedDistance = Math.round(5000 / faceWidth);

          // Apply smoothing to reduce jitter
          distanceHistoryRef.current.push(calculatedDistance);
          if (distanceHistoryRef.current.length > 5) {
            distanceHistoryRef.current.shift();
          }

          // Use median filtering for stability
          const sortedHistory = [...distanceHistoryRef.current].sort((a, b) => a - b);
          const medianDistance = sortedHistory[Math.floor(sortedHistory.length / 2)];

          setDistance(medianDistance);

          // Debug logging to verify real calculations
          if (Math.random() < 0.1) {
            console.log('BlazeFace detected:', {
              faceWidthPixels: faceWidth,
              calculatedDistance,
              smoothedDistance: medianDistance,
              faceRect: { x, y, width, height }
            });
          }
        } else {
          setFaceRect(null);
          setDistance(null);
          distanceHistoryRef.current = [];
        }
      } catch (error) {
        console.error('Error during face detection:', error);
      }
    };

    // Run detection every 300ms (same as HTML file)
    intervalRef.current = setInterval(runDetection, 300);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [videoElement, isModelLoaded, isEnabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const calibrate = (knownDistance: number, faceWidthPixels: number) => {
    // For BlazeFace, we can adjust the distance calculation constant
    // The original formula is: distance = 5000 / faceWidth
    // We can calibrate by finding the right constant
    const newConstant = knownDistance * faceWidthPixels;
    console.log('Calibrated distance constant:', newConstant);
    // Note: You would store this constant and use it instead of 5000
  };

  return {
    faceRect,
    distance,
    isModelLoaded,
    calibrate,
    currentFaceWidth: faceRect?.width || 0
  };
}