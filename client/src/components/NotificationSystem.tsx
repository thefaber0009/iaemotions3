import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Bell, 
  X, 
  Star, 
  Heart, 
  AlertTriangle, 
  CheckCircle,
  Sparkles,
  Trophy,
  Target,
  TrendingUp
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Notification {
  id: string;
  type: 'achievement' | 'milestone' | 'reminder' | 'celebration' | 'warning';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionRequired?: boolean;
  data?: any;
}

const NOTIFICATION_ICONS = {
  achievement: Trophy,
  milestone: Star,
  reminder: Bell,
  celebration: Sparkles,
  warning: AlertTriangle
};

const NOTIFICATION_COLORS = {
  achievement: 'from-yellow-400 to-orange-500',
  milestone: 'from-purple-400 to-pink-500',
  reminder: 'from-blue-400 to-indigo-500',
  celebration: 'from-green-400 to-emerald-500',
  warning: 'from-red-400 to-orange-500'
};

export default function NotificationSystem() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { toast } = useToast();

  // Sample notifications (replace with real API)
  useEffect(() => {
    const sampleNotifications: Notification[] = [
      {
        id: '1',
        type: 'achievement',
        title: '🏆 ¡Nuevo Logro Desbloqueado!',
        message: 'Has completado "Racha de Fuego" - 7 días consecutivos',
        timestamp: new Date().toISOString(),
        read: false,
        actionRequired: false
      },
      {
        id: '2',
        type: 'milestone',
        title: '⭐ Hito Alcanzado',
        message: 'Has alcanzado el 85% de bienestar promedio esta semana',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        read: false,
        actionRequired: false
      },
      {
        id: '3',
        type: 'celebration',
        title: '🎉 ¡Felicitaciones!',
        message: 'Llevas 12 días consecutivos mejorando tu bienestar emocional',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        read: true,
        actionRequired: false
      },
      {
        id: '4',
        type: 'reminder',
        title: '💡 Recordatorio Amigable',
        message: 'No olvides hacer tu análisis emocional de hoy',
        timestamp: new Date(Date.now() - 10800000).toISOString(),
        read: false,
        actionRequired: true
      },
      {
        id: '5',
        type: 'milestone',
        title: '🎯 Meta Personal',
        message: 'Estás a solo 3 días de tu meta de 30 días consecutivos',
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        read: true,
        actionRequired: false
      }
    ];
    setNotifications(sampleNotifications);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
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

  const NotificationIcon = ({ type, className }: { type: string, className?: string }) => {
    const Icon = NOTIFICATION_ICONS[type as keyof typeof NOTIFICATION_ICONS] || Bell;
    return <Icon className={className} />;
  };

  // Show new notification toast
  useEffect(() => {
    const latestNotification = notifications.find(n => !n.read);
    if (latestNotification && notifications.length > 0) {
      toast({
        title: latestNotification.title,
        description: latestNotification.message,
        duration: 5000,
      });
    }
  }, [notifications.length]);

  return (
    <>
      {/* Notification Bell Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="relative text-white hover:bg-white/20"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </div>
        )}
      </Button>

      {/* Notification Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bell className="w-5 h-5 text-indigo-600" />
                <span>Notificaciones</span>
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </div>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={markAllAsRead}
                  className="text-xs text-indigo-600 hover:text-indigo-800"
                >
                  Marcar todo como leído
                </Button>
              )}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No tienes notificaciones</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <Card 
                  key={notification.id} 
                  className={`
                    transition-all duration-300 cursor-pointer hover:shadow-lg
                    ${notification.read ? 'opacity-60' : 'ring-2 ring-indigo-200'}
                    ${notification.actionRequired ? 'border-l-4 border-l-amber-400' : ''}
                  `}
                  onClick={() => markAsRead(notification.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className={`
                        w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br text-white
                        ${NOTIFICATION_COLORS[notification.type]}
                      `}>
                        <NotificationIcon type={notification.type} className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-sm font-semibold text-gray-900 truncate">
                            {notification.title}
                          </h4>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                            className="h-6 w-6 p-0 hover:bg-gray-100"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            {formatTimeAgo(notification.timestamp)}
                          </span>
                          <div className="flex items-center space-x-2">
                            {notification.actionRequired && (
                              <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                                Acción requerida
                              </Badge>
                            )}
                            {!notification.read && (
                              <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="pt-4 border-t border-gray-200">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setNotifications([])}
                className="w-full text-gray-600 hover:text-gray-800"
              >
                Limpiar todas las notificaciones
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}