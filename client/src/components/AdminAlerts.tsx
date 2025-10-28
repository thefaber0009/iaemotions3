import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { AlertTriangle, CircleAlert, CheckCircle, Eye, MessageSquare, Clock } from "lucide-react";
import { Alert } from "@shared/schema";

interface AdminAlertsProps {
  alerts: Array<Alert & { student: any }>;
}

export default function AdminAlerts({ alerts }: AdminAlertsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const markAsReadMutation = useMutation({
    mutationFn: async (alertId: number) => {
      await apiRequest("POST", `/api/admin/alerts/${alertId}/read`);
    },
    onSuccess: () => {
      toast({
        title: "Alerta marcada como leída",
        description: "La alerta ha sido procesada correctamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return AlertTriangle;
      case 'warning': return CircleAlert;
      default: return CheckCircle;
    }
  };

  const getAlertBadgeVariant = (type: string) => {
    switch (type) {
      case 'critical': return 'destructive';
      case 'warning': return 'secondary';
      default: return 'default';
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical': return 'border-red-400 bg-red-50';
      case 'warning': return 'border-yellow-400 bg-yellow-50';
      default: return 'border-green-400 bg-green-50';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Ahora";
    if (diffInMinutes < 60) return `Hace ${diffInMinutes} min`;
    const hours = Math.floor(diffInMinutes / 60);
    if (hours < 24) return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
    const days = Math.floor(hours / 24);
    return `Hace ${days} día${days > 1 ? 's' : ''}`;
  };

  // Group alerts by type
  const criticalAlerts = alerts?.filter(alert => alert.type === 'critical') || [];
  const warningAlerts = alerts?.filter(alert => alert.type === 'warning') || [];
  const infoAlerts = alerts?.filter(alert => alert.type === 'info') || [];

  return (
    <div className="grid lg:grid-cols-3 gap-6 mb-8">
      {/* Critical Alerts */}
      <Card className="card-shadow alert-critical">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
              <AlertTriangle className="text-warning mr-2 w-5 h-5" />
              Alertas Críticas
            </CardTitle>
            <Badge variant="destructive" className="text-xs">
              {criticalAlerts.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {criticalAlerts.length > 0 ? (
              criticalAlerts.map((alert) => (
                <div key={alert.id} className="p-3 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900 text-sm">
                      {alert.student.user.firstName} {alert.student.user.lastName} - {alert.student.grade}
                    </span>
                    <span className="text-xs text-red-600">
                      {formatTimeAgo(alert.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">{alert.message}</p>
                  
                  {/* Show emotion pattern if available */}
                  {alert.emotionPattern && Array.isArray(alert.emotionPattern) && (
                    <div className="flex items-center space-x-2 mb-3">
                      {alert.emotionPattern.slice(0, 3).map((emotion: any, index: number) => (
                        <Badge key={index} variant="outline" className="text-xs bg-red-100 text-red-800">
                          {emotion.emotion}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => markAsReadMutation.mutate(alert.id)}
                      disabled={markAsReadMutation.isPending}
                      className="text-xs"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      {markAsReadMutation.isPending ? "..." : "Revisar"}
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs">
                      <MessageSquare className="w-3 h-3 mr-1" />
                      Contactar
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-gray-500">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <p className="text-sm">No hay alertas críticas</p>
              </div>
            )}
          </div>
          
          {criticalAlerts.length > 0 && (
            <Button className="w-full mt-4 bg-warning hover:bg-red-600 text-white">
              Ver Todas las Alertas ({criticalAlerts.length})
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Warning Alerts */}
      <Card className="card-shadow alert-warning">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
              <CircleAlert className="text-accent mr-2 w-5 h-5" />
              Seguimiento
            </CardTitle>
            <Badge variant="secondary" className="text-xs">
              {warningAlerts.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {warningAlerts.length > 0 ? (
              warningAlerts.map((alert) => (
                <div key={alert.id} className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900 text-sm">
                      {alert.student.user.firstName} {alert.student.user.lastName} - {alert.student.grade}
                    </span>
                    <span className="text-xs text-yellow-600">
                      {formatTimeAgo(alert.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">{alert.message}</p>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => markAsReadMutation.mutate(alert.id)}
                      disabled={markAsReadMutation.isPending}
                      className="text-xs"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Revisar
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-gray-500">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <p className="text-sm">No hay alertas de seguimiento</p>
              </div>
            )}
          </div>
          
          {warningAlerts.length > 0 && (
            <Button className="w-full mt-4 bg-accent hover:bg-yellow-600 text-white">
              Revisar Casos ({warningAlerts.length})
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Positive Progress */}
      <Card className="card-shadow alert-success">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
              <CheckCircle className="text-success mr-2 w-5 h-5" />
              Progreso Positivo
            </CardTitle>
            <Badge variant="default" className="text-xs bg-green-100 text-green-800">
              {infoAlerts.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {infoAlerts.length > 0 ? (
              infoAlerts.map((alert) => (
                <div key={alert.id} className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900 text-sm">
                      {alert.student.user.firstName} {alert.student.user.lastName} - {alert.student.grade}
                    </span>
                    <span className="text-xs text-green-600">Mejorando</span>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">{alert.message}</p>
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => markAsReadMutation.mutate(alert.id)}
                    disabled={markAsReadMutation.isPending}
                    className="text-xs"
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    Ver Progreso
                  </Button>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-gray-500">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No hay actualizaciones de progreso</p>
              </div>
            )}
          </div>
          
          {infoAlerts.length > 0 && (
            <Button className="w-full mt-4 bg-success hover:bg-green-600 text-white">
              Ver Progreso ({infoAlerts.length})
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
