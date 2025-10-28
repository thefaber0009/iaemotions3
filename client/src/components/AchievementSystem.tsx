import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Trophy, 
  Star, 
  Target, 
  Calendar, 
  Heart, 
  Brain,
  Zap,
  Crown,
  Medal,
  Award,
  Lock,
  CheckCircle
} from "lucide-react";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  unlockedDate?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  xpReward: number;
}

const ACHIEVEMENT_ICONS = {
  trophy: Trophy,
  star: Star,
  target: Target,
  calendar: Calendar,
  heart: Heart,
  brain: Brain,
  zap: Zap,
  crown: Crown,
  medal: Medal,
  award: Award
};

const RARITY_COLORS = {
  common: 'from-gray-400 to-gray-600',
  rare: 'from-blue-400 to-blue-600', 
  epic: 'from-purple-400 to-purple-600',
  legendary: 'from-yellow-400 to-orange-600'
};

const RARITY_BORDERS = {
  common: 'border-gray-300',
  rare: 'border-blue-300',
  epic: 'border-purple-300', 
  legendary: 'border-yellow-300'
};

export default function AchievementSystem() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Sample achievements data (replace with real API)
  const achievements: Achievement[] = [
    {
      id: '1',
      title: 'Primer Paso',
      description: 'Completa tu primer análisis emocional',
      icon: 'star',
      category: 'inicio',
      progress: 1,
      maxProgress: 1,
      unlocked: true,
      unlockedDate: '2025-09-10',
      rarity: 'common',
      xpReward: 100
    },
    {
      id: '2', 
      title: 'Racha de Fuego',
      description: 'Mantén una racha de 7 días consecutivos',
      icon: 'zap',
      category: 'consistencia',
      progress: 5,
      maxProgress: 7,
      unlocked: false,
      rarity: 'rare',
      xpReward: 500
    },
    {
      id: '3',
      title: 'Maestro del Bienestar',
      description: 'Alcanza 90% de bienestar por 10 días',
      icon: 'crown',
      category: 'bienestar',
      progress: 3,
      maxProgress: 10,
      unlocked: false,
      rarity: 'epic',
      xpReward: 1000
    },
    {
      id: '4',
      title: 'Explorador Emocional',
      description: 'Experimenta todas las emociones básicas',
      icon: 'brain',
      category: 'exploración',
      progress: 6,
      maxProgress: 7,
      unlocked: false,
      rarity: 'rare',
      xpReward: 750
    },
    {
      id: '5',
      title: 'Leyenda Emocional',
      description: 'Completa 100 sesiones de análisis',
      icon: 'trophy',
      category: 'dedicación',
      progress: 23,
      maxProgress: 100,
      unlocked: false,
      rarity: 'legendary',
      xpReward: 2000
    },
    {
      id: '6',
      title: 'Corazón Feliz',
      description: 'Mantén felicidad como emoción dominante por una semana',
      icon: 'heart',
      category: 'felicidad',
      progress: 4,
      maxProgress: 7,
      unlocked: false,
      rarity: 'epic',
      xpReward: 1200
    }
  ];

  const categories = [
    { id: 'all', name: 'Todos', icon: Trophy },
    { id: 'inicio', name: 'Inicio', icon: Star },
    { id: 'consistencia', name: 'Consistencia', icon: Calendar },
    { id: 'bienestar', name: 'Bienestar', icon: Heart },
    { id: 'exploración', name: 'Exploración', icon: Brain },
    { id: 'dedicación', name: 'Dedicación', icon: Medal },
    { id: 'felicidad', name: 'Felicidad', icon: Heart }
  ];

  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory);

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalXP = achievements.filter(a => a.unlocked).reduce((sum, a) => sum + a.xpReward, 0);

  const AchievementIcon = ({ iconName, className }: { iconName: string, className?: string }) => {
    const Icon = ACHIEVEMENT_ICONS[iconName as keyof typeof ACHIEVEMENT_ICONS] || Trophy;
    return <Icon className={className} />;
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center bg-gradient-to-br from-yellow-50 to-orange-50 border-orange-200">
          <CardContent className="p-4">
            <Trophy className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-orange-700">{unlockedCount}</div>
            <div className="text-sm text-orange-600">Logros Desbloqueados</div>
          </CardContent>
        </Card>
        <Card className="text-center bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
          <CardContent className="p-4">
            <Star className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-700">{totalXP}</div>
            <div className="text-sm text-purple-600">XP Total</div>
          </CardContent>
        </Card>
        <Card className="text-center bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-4">
            <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-700">
              {Math.round((unlockedCount / achievements.length) * 100)}%
            </div>
            <div className="text-sm text-green-600">Completado</div>
          </CardContent>
        </Card>
        <Card className="text-center bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardContent className="p-4">
            <Calendar className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-700">12</div>
            <div className="text-sm text-blue-600">Racha Actual</div>
          </CardContent>
        </Card>
      </div>

      {/* Category Filter */}
      <Card className="bg-white/70 backdrop-blur-sm shadow-lg">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="flex items-center space-x-2"
                >
                  <Icon className="w-4 h-4" />
                  <span>{category.name}</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Achievements Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAchievements.map((achievement) => (
          <Dialog key={achievement.id}>
            <DialogTrigger asChild>
              <Card className={`
                cursor-pointer transform transition-all duration-300 hover:scale-105 
                ${achievement.unlocked ? 'shadow-lg bg-white' : 'opacity-60 bg-gray-50'}
                ${RARITY_BORDERS[achievement.rarity]} border-2 hover:shadow-xl
              `}>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className={`
                      w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br
                      ${RARITY_COLORS[achievement.rarity]} ${achievement.unlocked ? 'text-white' : 'text-gray-400'}
                    `}>
                      {achievement.unlocked ? (
                        <AchievementIcon iconName={achievement.icon} className="w-8 h-8" />
                      ) : (
                        <Lock className="w-8 h-8" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className={`font-bold ${achievement.unlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                          {achievement.title}
                        </h3>
                        <Badge 
                          variant="secondary" 
                          className={`text-xs ${achievement.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800' : 
                            achievement.rarity === 'epic' ? 'bg-purple-100 text-purple-800' :
                            achievement.rarity === 'rare' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}
                        >
                          {achievement.rarity}
                        </Badge>
                      </div>
                      <p className={`text-sm mb-3 ${achievement.unlocked ? 'text-gray-600' : 'text-gray-400'}`}>
                        {achievement.description}
                      </p>
                      {achievement.unlocked ? (
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-sm text-green-600 font-medium">Desbloqueado</span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Progreso</span>
                            <span className="text-gray-700 font-medium">
                              {achievement.progress}/{achievement.maxProgress}
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full bg-gradient-to-r ${RARITY_COLORS[achievement.rarity]}`}
                              style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-3">
                  <div className={`
                    w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br
                    ${RARITY_COLORS[achievement.rarity]} text-white
                  `}>
                    <AchievementIcon iconName={achievement.icon} className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{achievement.title}</h2>
                    <Badge 
                      variant="secondary" 
                      className={`${achievement.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800' : 
                        achievement.rarity === 'epic' ? 'bg-purple-100 text-purple-800' :
                        achievement.rarity === 'rare' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}
                    >
                      {achievement.rarity}
                    </Badge>
                  </div>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-gray-600">{achievement.description}</p>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Recompensa XP</span>
                    <span className="text-lg font-bold text-indigo-600">+{achievement.xpReward}</span>
                  </div>
                  {achievement.unlocked ? (
                    <div className="flex items-center space-x-2 text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        Desbloqueado el {achievement.unlockedDate && new Date(achievement.unlockedDate).toLocaleDateString('es-ES')}
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progreso</span>
                        <span className="font-medium">{achievement.progress}/{achievement.maxProgress}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                          className={`h-3 rounded-full bg-gradient-to-r ${RARITY_COLORS[achievement.rarity]}`}
                          style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </div>
  );
}