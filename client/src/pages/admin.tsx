import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Home, Download, AlertTriangle, CheckCircle, Users, TrendingUp, Bell } from "lucide-react";
import AdminAlerts from "@/components/AdminAlerts";
import { useWebSocket } from "@/hooks/useWebSocket";

export default function Admin() {
  const { toast } = useToast();

  // WebSocket connection for real-time updates
  useWebSocket();

  // Fetch admin data
  const { data: students, isLoading: studentsLoading, error: studentsError } = useQuery({
    queryKey: ["/api/admin/students"],
    retry: false,
  });

  const { data: alerts, isLoading: alertsLoading, error: alertsError } = useQuery({
    queryKey: ["/api/admin/alerts"],
    retry: false,
  });

  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ["/api/admin/stats"],
    retry: false,
  });

  // Handle unauthorized and forbidden errors
  useEffect(() => {
    const errors = [studentsError, alertsError, statsError].filter(Boolean);
    errors.forEach(error => {
      const errorMessage = (error as any)?.message || '';
      const errorStatus = (error as any)?.status || 0;
      
      if (error && isUnauthorizedError(error as Error)) {
        toast({
          title: "No autorizado",
          description: "Has sido desconectado. Iniciando sesión nuevamente...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      // Handle 403 Forbidden (insufficient permissions)
      if (errorStatus === 403 || errorMessage.includes("INSUFFICIENT_PERMISSIONS")) {
        toast({
          title: "Acceso denegado",
          description: "No tienes permisos de administrador para acceder a esta sección.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
        return;
      }
    });
  }, [studentsError, alertsError, statsError, toast]);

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

  const getAlertBadgeVariant = (type: string) => {
    switch (type) {
      case 'critical': return 'destructive';
      case 'warning': return 'secondary';
      default: return 'default';
    }
  };

  const getStatusBadge = (alertsCount: number) => {
    if (alertsCount >= 3) return { variant: 'destructive' as const, text: 'Alerta Crítica' };
    if (alertsCount >= 1) return { variant: 'secondary' as const, text: 'Seguimiento' };
    return { variant: 'default' as const, text: 'Excelente' };
  };

  if (studentsLoading || alertsLoading || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando panel administrativo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-primary font-['Poppins']">EmoLearn Admin</h1>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-success rounded-full"></div>
                <span className="text-sm text-success font-medium">
                  {(stats as any)?.totalStudents || 0} estudiantes activos
                </span>
              </div>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Exportar Reporte
              </Button>
              <Link href="/">
                <Button variant="outline" size="sm">
                  <Home className="w-4 h-4 mr-2" />
                  Inicio
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 font-['Poppins']">Panel de Administrador</h1>
            <p className="text-gray-600 mt-2">Monitoreo y gestión del bienestar estudiantil</p>
          </div>
        </div>

        {/* Statistics Overview */}
        <div className="grid lg:grid-cols-4 gap-6 mb-8">
          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mx-auto mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div className="text-3xl font-bold text-primary mb-2">{(stats as any)?.totalStudents || 0}</div>
              <div className="text-sm text-gray-600">Estudiantes Registrados</div>
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-success/10 rounded-full mx-auto mb-4">
                <TrendingUp className="w-6 h-6 text-success" />
              </div>
              <div className="text-3xl font-bold text-success mb-2">{(stats as any)?.averageWellbeing || 0}%</div>
              <div className="text-sm text-gray-600">Bienestar Promedio</div>
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-accent/10 rounded-full mx-auto mb-4">
                <CheckCircle className="w-6 h-6 text-accent" />
              </div>
              <div className="text-3xl font-bold text-accent mb-2">{(stats as any)?.sessionsThisWeek || 0}</div>
              <div className="text-sm text-gray-600">Sesiones Esta Semana</div>
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-warning/10 rounded-full mx-auto mb-4">
                <Bell className="w-6 h-6 text-warning" />
              </div>
              <div className="text-3xl font-bold text-warning mb-2">{(stats as any)?.criticalAlerts || 0}</div>
              <div className="text-sm text-gray-600">Alertas Pendientes</div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts Component */}
        <AdminAlerts alerts={(alerts as any) || []} />

        {/* Students Table */}
        <Card className="card-shadow-lg overflow-hidden">
          <CardHeader className="border-b border-gray-200">
            <div className="flex items-center justify-between">
              <CardTitle className="font-['Poppins']">Lista de Estudiantes</CardTitle>
              <div className="flex items-center space-x-4">
                <input 
                  type="text" 
                  placeholder="Buscar estudiante..." 
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option value="">Todos los grados</option>
                  <option value="6">6° Grado</option>
                  <option value="7">7° Grado</option>
                  <option value="8">8° Grado</option>
                  <option value="9">9° Grado</option>
                  <option value="10">10° Grado</option>
                  <option value="11">11° Grado</option>
                </select>
              </div>
            </div>
          </CardHeader>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estudiante
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Grado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Última Actividad
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {(students as any)?.map((student: any) => {
                  const initials = `${student.user.firstName?.[0] || ''}${student.user.lastName?.[0] || ''}`;
                  const fullName = `${student.user.firstName || ''} ${student.user.lastName || ''}`;
                  const alertsCount = (alerts as any)?.filter((alert: any) => alert.student.id === student.id).length || 0;
                  const status = getStatusBadge(alertsCount);
                  
                  return (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-medium">
                            {initials}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{fullName}</div>
                            <div className="text-sm text-gray-500">{student.user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {student.grade}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={status.variant}>
                          {status.text}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(student.updatedAt).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <Link href={`/admin/student/${student.id}`}>
                          <Button variant="link" size="sm" className="text-primary hover:text-primary/80 p-0" data-testid={`button-view-profile-${student.id}`}>
                            Ver Perfil
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          {(!(students as any) || (students as any)?.length === 0) && (
            <div className="p-8 text-center text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No hay estudiantes registrados aún</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
