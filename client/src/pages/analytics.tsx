import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowLeft, TrendingUp, Calendar, Clock, Target, Award, Brain, Heart, BarChart3 } from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  RadialBarChart,
  RadialBar,
  Legend
} from 'recharts';

const EMOTION_COLORS = {
  happy: '#22c55e',
  sad: '#3b82f6', 
  angry: '#ef4444',
  fear: '#8b5cf6',
  surprised: '#f59e0b',
  disgust: '#f97316',
  neutral: '#6b7280'
};

const EMOTION_EMOJIS = {
  happy: '😊',
  sad: '😢',
  angry: '😠',
  fear: '😰',
  surprised: '😮',
  disgust: '🤢',
  neutral: '😐'
};

export default function Analytics() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState('week'); // week, month, year

  // Fetch analytics data
  const { data: emotionAnalytics, isLoading: analyticsLoading, error } = useQuery({
    queryKey: ["/api/analytics/emotions", timeRange],
    retry: false,
  });

  const { data: streakData } = useQuery({
    queryKey: ["/api/analytics/streak"],
    retry: false,
  });

  const { data: achievementsData } = useQuery({
    queryKey: ["/api/analytics/achievements"],
    retry: false,
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  // Sample data for demo (replace with real API data)
  const emotionTrendData = [
    { date: 'Lun', happy: 85, sad: 10, angry: 5, neutral: 70 },
    { date: 'Mar', happy: 90, sad: 8, angry: 2, neutral: 75 },
    { date: 'Mié', happy: 78, sad: 15, angry: 7, neutral: 65 },
    { date: 'Jue', happy: 95, sad: 3, angry: 2, neutral: 80 },
    { date: 'Vie', happy: 88, sad: 12, angry: 0, neutral: 72 },
    { date: 'Sáb', happy: 92, sad: 5, angry: 3, neutral: 85 },
    { date: 'Dom', happy: 86, sad: 14, angry: 0, neutral: 78 }
  ];

  const emotionDistribution = [
    { emotion: 'Felicidad', value: 45, color: EMOTION_COLORS.happy },
    { emotion: 'Neutral', value: 30, color: EMOTION_COLORS.neutral },
    { emotion: 'Tristeza', value: 15, color: EMOTION_COLORS.sad },
    { emotion: 'Sorpresa', value: 7, color: EMOTION_COLORS.surprised },
    { emotion: 'Enojo', value: 3, color: EMOTION_COLORS.angry }
  ];

  const weeklyProgress = [
    { day: 'L', sessions: 3, wellbeing: 85 },
    { day: 'M', sessions: 4, wellbeing: 88 },
    { day: 'X', sessions: 2, wellbeing: 75 },
    { day: 'J', sessions: 5, wellbeing: 92 },
    { day: 'V', sessions: 3, wellbeing: 87 },
    { day: 'S', sessions: 4, wellbeing: 90 },
    { day: 'D', sessions: 2, wellbeing: 83 }
  ];

  const wellbeingData = [
    { name: 'Bienestar', value: 85, fill: '#22c55e' }
  ];

  if (authLoading || analyticsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Analizando tus emociones...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="text-indigo-600 hover:bg-indigo-50">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Volver
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                📊 Analytics Emocional
              </h1>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex bg-white rounded-lg shadow-sm border">
                {['week', 'month', 'year'].map((range) => (
                  <Button
                    key={range}
                    variant={timeRange === range ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setTimeRange(range)}
                    className={timeRange === range ? "bg-indigo-600 text-white" : "text-gray-600"}
                  >
                    {range === 'week' ? 'Semana' : range === 'month' ? 'Mes' : 'Año'}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Stats */}
        <div className="grid lg:grid-cols-4 gap-6 mb-8">
          {/* Bienestar General */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-green-500 to-emerald-600 text-white border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Bienestar General</p>
                  <p className="text-3xl font-bold">85%</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    <span className="text-sm">+5% esta semana</span>
                  </div>
                </div>
                <div className="w-16 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart data={wellbeingData}>
                      <RadialBar dataKey="value" cornerRadius={10} fill="rgba(255,255,255,0.3)" />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Racha Actual */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-purple-500 to-indigo-600 text-white border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Racha Actual</p>
                  <p className="text-3xl font-bold">12 días</p>
                  <div className="flex items-center mt-2">
                    <Target className="w-4 h-4 mr-1" />
                    <span className="text-sm">¡Increíble!</span>
                  </div>
                </div>
                <Award className="w-12 h-12 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          {/* Sesiones Completadas */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500 to-cyan-600 text-white border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Sesiones Esta Semana</p>
                  <p className="text-3xl font-bold">23</p>
                  <div className="flex items-center mt-2">
                    <Clock className="w-4 h-4 mr-1" />
                    <span className="text-sm">3.3 por día</span>
                  </div>
                </div>
                <Brain className="w-12 h-12 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          {/* Emoción Dominante */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-yellow-500 to-orange-600 text-white border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 text-sm font-medium">Emoción Dominante</p>
                  <p className="text-3xl font-bold">😊 Felicidad</p>
                  <div className="flex items-center mt-2">
                    <Heart className="w-4 h-4 mr-1" />
                    <span className="text-sm">45% del tiempo</span>
                  </div>
                </div>
                <div className="text-4xl">😊</div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Tendencia Emocional */}
          <Card className="shadow-xl border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center text-gray-800">
                <BarChart3 className="w-5 h-5 mr-2 text-indigo-600" />
                Tendencia Emocional
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={emotionTrendData}>
                    <defs>
                      <linearGradient id="happyGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={EMOTION_COLORS.happy} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={EMOTION_COLORS.happy} stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="sadGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={EMOTION_COLORS.sad} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={EMOTION_COLORS.sad} stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="happy"
                      stroke={EMOTION_COLORS.happy}
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#happyGradient)"
                      name="Felicidad"
                    />
                    <Area
                      type="monotone"
                      dataKey="sad"
                      stroke={EMOTION_COLORS.sad}
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#sadGradient)"
                      name="Tristeza"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Distribución de Emociones */}
          <Card className="shadow-xl border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center text-gray-800">
                <Target className="w-5 h-5 mr-2 text-indigo-600" />
                Distribución de Emociones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={emotionDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={40}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {emotionDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                      }}
                      formatter={(value) => [`${value}%`, 'Porcentaje']}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Progreso Semanal */}
        <Card className="shadow-xl border-0 bg-white/70 backdrop-blur-sm mb-8">
          <CardHeader>
            <CardTitle className="flex items-center text-gray-800">
              <Calendar className="w-5 h-5 mr-2 text-indigo-600" />
              Progreso Semanal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyProgress}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="day" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                    }}
                  />
                  <Bar yAxisId="left" dataKey="sessions" fill="#8b5cf6" name="Sesiones" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="wellbeing" stroke="#22c55e" strokeWidth={3} name="Bienestar %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Insights y Recomendaciones */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Insights */}
          <Card className="shadow-xl border-0 bg-gradient-to-br from-indigo-50 to-purple-50">
            <CardHeader>
              <CardTitle className="flex items-center text-gray-800">
                <Brain className="w-5 h-5 mr-2 text-indigo-600" />
                Insights Inteligentes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-white/60 rounded-xl border border-white/20">
                <h4 className="font-semibold text-green-700 mb-2">✨ Tendencia Positiva</h4>
                <p className="text-sm text-gray-700">
                  Tu nivel de felicidad ha aumentado un 15% en las últimas 2 semanas. ¡Sigue así!
                </p>
              </div>
              <div className="p-4 bg-white/60 rounded-xl border border-white/20">
                <h4 className="font-semibold text-blue-700 mb-2">📈 Mejor Día</h4>
                <p className="text-sm text-gray-700">
                  Los jueves son tus días más positivos. Promedio de bienestar: 92%
                </p>
              </div>
              <div className="p-4 bg-white/60 rounded-xl border border-white/20">
                <h4 className="font-semibold text-purple-700 mb-2">🎯 Meta Alcanzada</h4>
                <p className="text-sm text-gray-700">
                  Has completado 12 días consecutivos de seguimiento emocional.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Próximos Objetivos */}
          <Card className="shadow-xl border-0 bg-gradient-to-br from-orange-50 to-pink-50">
            <CardHeader>
              <CardTitle className="flex items-center text-gray-800">
                <Award className="w-5 h-5 mr-2 text-orange-600" />
                Próximos Objetivos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-white/60 rounded-xl border border-white/20">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-orange-700">🏆 Racha de 30 días</h4>
                  <Badge variant="secondary">60%</Badge>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-orange-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                </div>
                <p className="text-xs text-gray-600 mt-2">18 días más para desbloquear</p>
              </div>
              <div className="p-4 bg-white/60 rounded-xl border border-white/20">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-pink-700">💝 Maestro del Bienestar</h4>
                  <Badge variant="secondary">80%</Badge>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-pink-500 h-2 rounded-full" style={{ width: '80%' }}></div>
                </div>
                <p className="text-xs text-gray-600 mt-2">Mantén &gt;90% por 5 días más</p>
              </div>
              <div className="p-4 bg-white/60 rounded-xl border border-white/20">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-purple-700">🧠 Explorador Emocional</h4>
                  <Badge variant="secondary">NEW</Badge>
                </div>
                <p className="text-xs text-gray-600">Experimenta todas las categorías de recomendaciones</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}