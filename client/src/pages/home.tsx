import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EmotionDetection from "@/components/EmotionDetection";
import Recommendations from "@/components/Recommendations";
import AchievementSystem from "@/components/AchievementSystem";
import StudentRegistration from "@/components/StudentRegistration";
import { useToast } from "@/hooks/use-toast";
import DarkModeToggle from "@/components/DarkModeToggle";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentEmotion, setCurrentEmotion] = useState<string | null>(null);

  const { data: user } = useQuery({
    queryKey: ["/api/auth/user"],
  });

  const { data: student } = useQuery({
    queryKey: ["/api/student/profile"],
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      
      if (!res.ok) {
        throw new Error("Error al cerrar sesión");
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Sesión cerrada",
        description: "Has cerrado sesión exitosamente",
      });
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  if (!student) {
    return <StudentRegistration />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <nav className="bg-white border-b shadow-sm p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">😊 EmoLearn</h1>
          <div className="flex gap-2 items-center">
            <DarkModeToggle />
            {user?.role === 'admin' && (
              <Button variant="outline" onClick={() => setLocation("/admin")}>
                Panel Admin
              </Button>
            )}
            <Button variant="outline" onClick={handleLogout}>
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-4 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Bienvenido, {user?.firstName || user?.email}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              Institución: {student.institution} | Grado: {student.grade}
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EmotionDetection onEmotionDetected={setCurrentEmotion} />
          <Recommendations emotion={currentEmotion} />
        </div>

        <AchievementSystem />
      </div>
    </div>
  );
}
