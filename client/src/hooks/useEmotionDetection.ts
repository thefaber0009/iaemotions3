import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface UseEmotionDetectionProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onEmotionDetected: (emotion: string, confidence: number) => void;
}

export function useEmotionDetection({
  videoRef,
  canvasRef,
  onEmotionDetected,
}: UseEmotionDetectionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [faceApiLoaded, setFaceApiLoaded] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Mutation to record emotions
  const recordEmotionMutation = useMutation({
    mutationFn: async (emotionData: { emotion: string; confidence: number }) => {
      await apiRequest("POST", "/api/emotions/record", emotionData);
    },
    onSuccess: () => {
      // Refresh emotion history
      queryClient.invalidateQueries({ queryKey: ["/api/emotions/history"] });
    },
    onError: (error) => {
      console.error("Error recording emotion:", error);
    },
  });

  // Load face-api.js models
  useEffect(() => {
    const loadFaceApi = async () => {
      setIsLoading(true);
      try {
        // Dynamically import face-api.js
        const faceapi = await import('face-api.js');
        
        // Load models from CDN
        const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
        
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        
        setFaceApiLoaded(true);
        console.log('Face-api.js models loaded successfully');
      } catch (error) {
        console.error('Error loading face-api.js:', error);
        toast({
          title: "Error",
          description: "No se pudieron cargar los modelos de reconocimiento facial",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadFaceApi();
  }, [toast]);

  const detectEmotions = async () => {
    if (!faceApiLoaded || !videoRef.current || !canvasRef.current) return;

    try {
      const faceapi = await import('face-api.js');
      const video = videoRef.current;
      const canvas = canvasRef.current;

      // Detect faces with expressions
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceExpressions();

      if (detections.length > 0) {
        const expressions = detections[0].expressions;
        
        // Find the dominant emotion
        let maxEmotion = 'neutral';
        let maxConfidence = 0;
        
        Object.entries(expressions).forEach(([emotion, confidence]) => {
          if (confidence > maxConfidence) {
            maxConfidence = confidence;
            maxEmotion = emotion;
          }
        });

        const confidencePercentage = Math.round(maxConfidence * 100);
        
        // Only process if confidence is above 50%
        if (confidencePercentage > 50) {
          onEmotionDetected(maxEmotion, confidencePercentage);
          
          // Record emotion every 10 seconds or when emotion changes significantly
          if (Math.random() < 0.1) { // 10% chance each detection cycle (~1 per 10 seconds)
            recordEmotionMutation.mutate({
              emotion: maxEmotion,
              confidence: confidencePercentage,
            });
          }
        }
      }
    } catch (error) {
      console.error('Error detecting emotions:', error);
    }
  };

  const startDetection = () => {
    if (!faceApiLoaded) {
      toast({
        title: "Cargando",
        description: "Los modelos de reconocimiento facial aún se están cargando...",
      });
      return;
    }

    // Start detection every 1 second
    intervalRef.current = setInterval(detectEmotions, 1000);
    console.log('Emotion detection started');
  };

  const stopDetection = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      console.log('Emotion detection stopped');
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopDetection();
    };
  }, []);

  return {
    startDetection,
    stopDetection,
    isLoading,
    faceApiLoaded,
  };
}
