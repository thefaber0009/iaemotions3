import { useRef, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, Camera } from "lucide-react";
import { useEmotionDetection } from "@/hooks/useEmotionDetection";
import { useQuery } from "@tanstack/react-query";

interface EmotionDetectionProps {
  studentProfile: any;
  onEmotionDetected?: (emotion: string, confidence: number) => void;
}

export default function EmotionDetection({ studentProfile, onEmotionDetected }: EmotionDetectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<{
    emotion: string;
    confidence: number;
  } | null>(null);

  const { startDetection, stopDetection, isLoading } = useEmotionDetection({
    videoRef,
    canvasRef,
    onEmotionDetected: (emotion, confidence) => {
      setCurrentEmotion({ emotion, confidence });
      // Call parent callback if provided
      onEmotionDetected?.(emotion, confidence);
    },
  });

  // Fetch recent emotion history
  const { data: emotionHistory } = useQuery({
    queryKey: ["/api/emotions/history"],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const handleStart = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsActive(true);
        startDetection();
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
    }
  };

  const handlePause = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
    stopDetection();
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojiMap: Record<string, string> = {
      happy: "😊",
      sad: "😢",
      angry: "😠",
      fear: "😰",
      surprised: "😮",
      disgust: "🤢",
      neutral: "😐"
    };
    return emojiMap[emotion] || "😐";
  };

  const getEmotionColor = (emotion: string) => {
    const colorMap: Record<string, string> = {
      happy: "text-green-500",
      sad: "text-blue-500",
      angry: "text-red-500",
      fear: "text-purple-500",
      surprised: "text-yellow-500",
      disgust: "text-orange-500",
      neutral: "text-gray-500"
    };
    return colorMap[emotion] || "text-gray-500";
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Ahora";
    if (diffInMinutes < 60) return `Hace ${diffInMinutes} min`;
    const hours = Math.floor(diffInMinutes / 60);
    return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
  };

  return (
    <div className="space-y-4">
      {/* Camera Preview */}
      <div className="relative camera-container aspect-video rounded-2xl overflow-hidden">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          muted
          playsInline
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ display: 'none' }}
        />
        
        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
            <div className="text-white text-center">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Camera className="w-8 h-8" />
              </div>
              <p className="text-lg mb-2 font-medium">Cámara lista</p>
              <p className="text-sm opacity-75">Toca el botón para iniciar</p>
            </div>
          </div>
        )}

        {/* Current Emotion Overlay */}
        {isActive && currentEmotion && (
          <div className="absolute top-4 left-4 glass rounded-xl px-3 py-2">
            <div className="flex items-center space-x-2">
              <span className="text-xl">{getEmotionEmoji(currentEmotion.emotion)}</span>
              <div>
                <div className="text-sm font-medium capitalize text-white">{currentEmotion.emotion}</div>
                <div className="text-xs text-white/75">{currentEmotion.confidence}% confianza</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Camera Controls */}
      <div className="flex justify-center">
        {!isActive ? (
          <Button
            onClick={handleStart}
            disabled={isLoading}
            className="app-button"
          >
            <Play className="w-4 h-4 mr-2" />
            {isLoading ? "Cargando..." : "Iniciar Detección"}
          </Button>
        ) : (
          <Button
            onClick={handlePause}
            className="app-button-secondary"
          >
            <Pause className="w-4 h-4 mr-2" />
            Pausar
          </Button>
        )}
      </div>

      {/* Recent Emotions History */}
      <div>
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Emociones Recientes</h4>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {emotionHistory && Array.isArray(emotionHistory) && emotionHistory.length > 0 ? (
            emotionHistory.map((record: any, index: number) => (
              <div
                key={record.id}
                className={`flex items-center justify-between p-3 rounded-2xl transition-colors ${
                  index === 0 
                    ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800' 
                    : 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getEmotionEmoji(record.emotion)}</span>
                  <div>
                    <span className={`font-medium capitalize ${getEmotionColor(record.emotion)}`}>
                      {record.emotion}
                    </span>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {record.confidence}% confianza
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {formatTimeAgo(record.timestamp)}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Camera className="w-6 h-6" />
              </div>
              <p className="text-sm">No hay emociones registradas</p>
              <p className="text-xs opacity-75">Inicia la detección para comenzar</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
