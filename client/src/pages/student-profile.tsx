import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, Calendar, School, User } from "lucide-react";
import { Link } from "wouter";

export default function StudentProfile() {
  const [, params] = useRoute("/admin/student/:id");
  const studentId = params?.id;

  const { data: student, isLoading } = useQuery({
    queryKey: ["student", studentId],
    queryFn: async () => {
      const response = await fetch(`/api/students/${studentId}`);
      if (!response.ok) throw new Error("Error al cargar el estudiante");
      return response.json();
    },
  });

  const { data: emotions } = useQuery({
    queryKey: ["student-emotions", studentId],
    queryFn: async () => {
      const response = await fetch(`/api/emotions?studentId=${studentId}`);
      if (!response.ok) throw new Error("Error al cargar emociones");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-purple-50 flex items-center justify-center">
        <p className="text-lg">Cargando...</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-purple-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-gray-600">Estudiante no encontrado</p>
            <Link href="/admin">
              <Button className="w-full mt-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver al Panel
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const recentEmotions = emotions?.slice(0, 10) || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href="/admin">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Panel
          </Button>
        </Link>

        <Card className="overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
            <div className="flex items-center gap-4">
              <Avatar className="w-20 h-20 border-4 border-white">
                <AvatarFallback className="text-2xl bg-white text-blue-600">
                  {getInitials(student.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-2xl">{student.name}</CardTitle>
                <p className="text-blue-100">Perfil del Estudiante</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                <User className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Edad</p>
                  <p className="font-semibold">{student.age} años</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
                <School className="w-8 h-8 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600">Grado</p>
                  <p className="font-semibold">{student.grade}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                <Calendar className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Institución</p>
                  <p className="font-semibold">{student.institution || "N/A"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Emociones Recientes</CardTitle>
          </CardHeader>
          <CardContent>
            {recentEmotions.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                No hay registros de emociones aún
              </p>
            ) : (
              <div className="space-y-3">
                {recentEmotions.map((emotion: any) => (
                  <div
                    key={emotion.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {emotion.emotion === "happy" && "😊"}
                        {emotion.emotion === "sad" && "😢"}
                        {emotion.emotion === "angry" && "😠"}
                        {emotion.emotion === "surprised" && "😲"}
                        {emotion.emotion === "neutral" && "😐"}
                        {emotion.emotion === "fearful" && "😨"}
                        {emotion.emotion === "disgusted" && "🤢"}
                      </span>
                      <div>
                        <p className="font-medium capitalize">{emotion.emotion}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(emotion.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {(emotion.confidence * 100).toFixed(0)}%
                      </p>
                      <p className="text-xs text-gray-500">Confianza</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
