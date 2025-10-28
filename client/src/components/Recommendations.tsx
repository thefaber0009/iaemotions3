import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Music, Heart, Dumbbell, Play, CheckCircle, Clock } from "lucide-react";

export default function Recommendations() {
  const [currentEmotion, setCurrentEmotion] = useState("happy"); // This would come from emotion detection

  // Fetch recommendations based on current emotion
  const { data: musicRecommendations } = useQuery({
    queryKey: ["/api/recommendations/music", currentEmotion],
    enabled: !!currentEmotion,
  });

  const { data: motivationalMessages } = useQuery({
    queryKey: ["/api/recommendations/messages", currentEmotion],
    enabled: !!currentEmotion,
  });

  const { data: practiceExercises } = useQuery({
    queryKey: ["/api/recommendations/exercises", currentEmotion],
    enabled: !!currentEmotion,
  });

  const getIconForExercise = (iconName: string) => {
    const iconMap: Record<string, any> = {
      smile: CheckCircle,
      heart: Heart,
      lungs: Clock,
      edit: CheckCircle,
      dumbbell: Dumbbell,
      brain: CheckCircle,
      eye: CheckCircle,
    };
    return iconMap[iconName] || CheckCircle;
  };

  const getColorForExercise = (color: string) => {
    const colorMap: Record<string, string> = {
      green: "bg-green-500 hover:bg-green-600",
      pink: "bg-pink-500 hover:bg-pink-600",
      blue: "bg-blue-500 hover:bg-blue-600",
      purple: "bg-purple-500 hover:bg-purple-600",
      amber: "bg-amber-500 hover:bg-amber-600",
      red: "bg-red-500 hover:bg-red-600",
      indigo: "bg-indigo-500 hover:bg-indigo-600",
      teal: "bg-teal-500 hover:bg-teal-600",
    };
    return colorMap[color] || "bg-gray-500 hover:bg-gray-600";
  };

  return (
    <div className="space-y-4">
      {/* Music Recommendations */}
      <div className="app-card">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center">
            <Music className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Música Sugerida</h3>
        </div>
          <div className="space-y-3">
          {musicRecommendations && Array.isArray(musicRecommendations) ? musicRecommendations.map((song: any, index: number) => (
            <div
              key={index}
              className="flex items-center space-x-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-2xl hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors cursor-pointer group"
            >
              <img
                src={song.cover}
                alt={`${song.title} album cover`}
                className="w-12 h-12 rounded-xl object-cover"
              />
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-300">
                  {song.title}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">{song.artist}</p>
                <Badge variant="secondary" className="text-xs mt-1">
                  {song.genre}
                </Badge>
              </div>
              <Play className="text-purple-500 w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          )) : (
            <div className="text-center py-4 text-gray-500 dark:text-gray-400">
              <Music className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Cargando recomendaciones...</p>
            </div>
          )}
        </div>
      </div>

      {/* Motivational Messages */}
      <div className="app-card">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-pink-100 dark:bg-pink-900/30 rounded-2xl flex items-center justify-center">
            <Heart className="w-5 h-5 text-pink-600 dark:text-pink-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Mensajes Motivacionales</h3>
        </div>
        <div className="space-y-3">
          {motivationalMessages && Array.isArray(motivationalMessages) ? motivationalMessages.map((message: any, index: number) => (
            <div
              key={index}
              className="bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 p-4 rounded-2xl border-l-4 border-rose-400"
            >
              <p className="text-gray-800 dark:text-gray-200 font-medium mb-2">
                "{message.message}"
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                - {message.category}
              </p>
            </div>
          )) : (
            <div className="text-center py-4 text-gray-500 dark:text-gray-400">
              <Heart className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Cargando mensajes...</p>
            </div>
          )}
        </div>
      </div>

      {/* Practice Exercises */}
      <div className="app-card">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center">
            <Dumbbell className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Ejercicios de Práctica</h3>
        </div>
        <div className="space-y-3">
          {practiceExercises && Array.isArray(practiceExercises) ? practiceExercises.map((exercise: any, index: number) => {
            const IconComponent = getIconForExercise(exercise.icon);
            const colorClass = getColorForExercise(exercise.color);
            
            return (
              <div
                key={index}
                className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl border border-gray-200 dark:border-gray-600"
              >
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center">
                  <IconComponent className="text-amber-600 dark:text-amber-400 mr-2 w-4 h-4" />
                  {exercise.title}
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                  {exercise.description}
                </p>
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    <Clock className="w-3 h-3 mr-1" />
                    {exercise.duration}
                  </Badge>
                  <Button
                    size="sm"
                    className="app-button text-xs px-3 py-1"
                  >
                    Comenzar
                  </Button>
                </div>
              </div>
            );
          }) : (
            <div className="text-center py-4 text-gray-500 dark:text-gray-400">
              <Dumbbell className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Cargando ejercicios...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
