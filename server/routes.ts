import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, isAdmin } from "./auth";
import { insertStudentSchema, insertEmotionRecordSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      const { password: _, ...userWithoutPassword } = user || {};
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get current student profile
  app.get('/api/student/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const student = await storage.getStudentByUserId(userId);
      res.json(student);
    } catch (error) {
      console.error("Error fetching student profile:", error);
      res.status(500).json({ message: "Failed to fetch student profile" });
    }
  });

  // Create or update student profile
  app.post('/api/student/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Validar datos
      const validatedData = insertStudentSchema.parse({ 
        ...req.body, 
        userId 
      });
      
      // Verificar si ya existe un perfil
      const existingStudent = await storage.getStudentByUserId(userId);
      
      if (existingStudent) {
        // Si existe, podrías actualizarlo aquí
        return res.status(400).json({ 
          message: "Ya existe un perfil de estudiante para este usuario" 
        });
      }
      
      const student = await storage.createStudent(validatedData);
      res.json(student);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Datos inválidos", 
          errors: error.errors 
        });
      }
      console.error("Error creating student profile:", error);
      res.status(500).json({ message: "Error al crear perfil de estudiante" });
    }
  });

  // Create student profile (legacy endpoint)
  app.post('/api/student/register', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Verificar que userId sea válido
      if (!userId || isNaN(userId)) {
        console.error("Invalid userId:", userId, "User object:", req.user);
        return res.status(400).json({ message: "Usuario no válido" });
      }
      
      // Verificar si ya existe un perfil de estudiante
      const existingStudent = await storage.getStudentByUserId(userId);
      if (existingStudent) {
        return res.status(400).json({ 
          message: "Ya existe un perfil de estudiante para este usuario" 
        });
      }
      
      const validatedData = insertStudentSchema.parse({ ...req.body, userId });
      
      const student = await storage.createStudent(validatedData);
      res.json(student);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating student profile:", error);
      res.status(500).json({ message: "Failed to create student profile" });
    }
  });

  // Record emotion
  app.post('/api/emotions/record', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const student = await storage.getStudentByUserId(userId);
      
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      const validatedData = insertEmotionRecordSchema.parse({
        ...req.body,
        studentId: student.id,
      });
      
      const emotion = await storage.recordEmotion(validatedData);
      
      // Broadcast emotion update to admin clients
      broadcastToAdmins({
        type: 'emotion_update',
        data: {
          studentId: student.id,
          studentName: `${student.user.firstName} ${student.user.lastName}`,
          emotion: validatedData.emotion,
          confidence: validatedData.confidence,
          timestamp: new Date(),
        }
      });
      
      res.json(emotion);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error recording emotion:", error);
      res.status(500).json({ message: "Failed to record emotion" });
    }
  });

  // Get emotion history
  app.get('/api/emotions/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const student = await storage.getStudentByUserId(userId);
      
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const emotions = await storage.getEmotionHistory(student.id, limit);
      res.json(emotions);
    } catch (error) {
      console.error("Error fetching emotion history:", error);
      res.status(500).json({ message: "Failed to fetch emotion history" });
    }
  });

  // Get all emotions (for testing/development)
  app.get('/api/emotions', async (req, res) => {
    try {
      // Return available emotions for the emotion detection system
      const emotions = [
        { id: 'happy', label: 'Feliz', color: '#10b981' },
        { id: 'sad', label: 'Triste', color: '#3b82f6' },
        { id: 'angry', label: 'Enojado', color: '#ef4444' },
        { id: 'surprised', label: 'Sorprendido', color: '#f59e0b' },
        { id: 'fear', label: 'Miedo', color: '#8b5cf6' },
        { id: 'disgust', label: 'Disgusto', color: '#84cc16' },
        { id: 'neutral', label: 'Neutral', color: '#6b7280' }
      ];
      res.json(emotions);
    } catch (error) {
      console.error("Error fetching emotions:", error);
      res.status(500).json({ message: "Failed to fetch emotions" });
    }
  });

  // Admin promotion route (temporary for testing - remove in production)
  app.post('/api/admin/promote/:userId', isAuthenticated, async (req: any, res) => {
    try {
      // In production, this should have additional security checks
      const userId = parseInt(req.params.userId);
      const requestingUser = await storage.getUser(req.user.id);
      
      // Only allow existing admins to promote users, or allow self-promotion for first admin
      if (requestingUser?.role !== 'admin') {
        // Check if there are any admins in the system - if not, allow self-promotion
        const existingAdmins = await storage.getUsersByRole('admin');
        if (existingAdmins.length > 0) {
          return res.status(403).json({ message: "Only admins can promote users" });
        }
      }
      
      await storage.updateUserRole(userId, 'admin');
      res.json({ message: `User ${userId} promoted to admin successfully` });
    } catch (error) {
      console.error("Error promoting user to admin:", error);
      res.status(500).json({ message: "Failed to promote user to admin" });
    }
  });

  // Admin routes
  app.get('/api/admin/students', isAdmin, async (req: any, res) => {
    try {
      const students = await storage.getAllStudents();
      res.json(students);
    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  app.get('/api/admin/students/:id', isAdmin, async (req: any, res) => {
    try {
      const studentId = parseInt(req.params.id);
      if (isNaN(studentId)) {
        return res.status(400).json({ message: "Invalid student ID" });
      }
      
      const student = await storage.getStudentById(studentId);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      
      // Get emotion history for the student
      const emotionHistory = await storage.getEmotionHistory(studentId, 50);
      
      // Get alerts for the student
      const allAlerts = await storage.getUnreadAlerts();
      const studentAlerts = allAlerts.filter(alert => alert.student.id === studentId);
      
      // Calculate some basic stats
      const positiveEmotions = emotionHistory.filter(e => ['happy', 'surprised'].includes(e.emotion)).length;
      const totalEmotions = emotionHistory.length;
      const wellbeingScore = totalEmotions > 0 ? Math.round((positiveEmotions / totalEmotions) * 100) : 0;
      
      const detailedProfile = {
        ...student,
        emotionHistory,
        alerts: studentAlerts,
        stats: {
          totalSessions: totalEmotions,
          wellbeingScore,
          alertsCount: studentAlerts.length,
          lastActivity: emotionHistory.length > 0 ? emotionHistory[0].timestamp : student.updatedAt
        }
      };
      
      res.json(detailedProfile);
    } catch (error) {
      console.error("Error fetching student details:", error);
      res.status(500).json({ message: "Failed to fetch student details" });
    }
  });

  app.get('/api/admin/alerts', isAdmin, async (req: any, res) => {
    try {
      const alerts = await storage.getUnreadAlerts();
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching alerts:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  app.post('/api/admin/alerts/:id/read', isAdmin, async (req: any, res) => {
    try {
      const alertId = parseInt(req.params.id);
      await storage.markAlertAsRead(alertId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking alert as read:", error);
      res.status(500).json({ message: "Failed to mark alert as read" });
    }
  });

  app.get('/api/admin/stats', isAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getEmotionStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Get music recommendations based on emotion
  app.get('/api/recommendations/music/:emotion', isAuthenticated, async (req: any, res) => {
    const emotion = req.params.emotion;
    const recommendations = getMusicRecommendations(emotion);
    res.json(recommendations);
  });

  // Get motivational messages based on emotion
  app.get('/api/recommendations/messages/:emotion', isAuthenticated, async (req: any, res) => {
    const emotion = req.params.emotion;
    const messages = getMotivationalMessages(emotion);
    res.json(messages);
  });

  // Get practice exercises based on emotion
  app.get('/api/recommendations/exercises/:emotion', isAuthenticated, async (req: any, res) => {
    const emotion = req.params.emotion;
    const exercises = getPracticeExercises(emotion);
    res.json(exercises);
  });

  // Emotional Support Chat Bot endpoint
  app.post('/api/chat/support', isAuthenticated, async (req: any, res) => {
    try {
      const { message, emotion, confidence, conversationHistory = [] } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }

      // ✅ CORREGIDO: Usa req.user.id en lugar de req.user.claims.sub
      const userId = req.user.id;
      const student = await storage.getStudentByUserId(userId);
      
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      // Get recent emotion history for context
      const recentEmotions = await storage.getEmotionHistory(student.id, 5);
      
      const { generateChatResponse } = await import('./openai');
      const response = await generateChatResponse({
        message,
        currentEmotion: emotion,
        confidence,
        studentAge: student.age,
        studentGrade: student.grade,
        conversationHistory,
        recentEmotions: recentEmotions.map(e => ({
          emotion: e.emotion,
          confidence: e.confidence,
          timestamp: e.timestamp || new Date()
        }))
      });

      res.json(response);
    } catch (error) {
      console.error("Error in chat support:", error);
      res.status(500).json({ 
        message: "No pude procesar tu mensaje en este momento. Por favor, intenta de nuevo.",
        error: true 
      });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time admin alerts
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws: WebSocket) => {
    console.log('Admin client connected');
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        if (data.type === 'subscribe_admin') {
          (ws as any).isAdmin = true;
        }
      } catch (error) {
        console.error('Invalid WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('Admin client disconnected');
    });
  });

  // Broadcast function for admin notifications
  function broadcastToAdmins(data: any) {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN && (client as any).isAdmin) {
        client.send(JSON.stringify(data));
      }
    });
  }

  // Store broadcast function for use in emotion recording
  (global as any).broadcastToAdmins = broadcastToAdmins;

  return httpServer;
}

// Recommendation functions
function getMusicRecommendations(emotion: string) {
  const recommendations = {
    happy: [
      { title: "Happy Vibes", artist: "Feel Good Mix", genre: "Pop", cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop" },
      { title: "Sunshine Day", artist: "Positive Beats", genre: "Pop", cover: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=100&h=100&fit=crop" },
      { title: "Good Mood", artist: "Upbeat Collection", genre: "Pop", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100&h=100&fit=crop" }
    ],
    sad: [
      { title: "Healing Sounds", artist: "Calm Melodies", genre: "Ambient", cover: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=100&h=100&fit=crop" },
      { title: "Hope Rising", artist: "Gentle Waves", genre: "Instrumental", cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop" },
      { title: "Tomorrow's Light", artist: "Peaceful Vibes", genre: "Acoustic", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100&h=100&fit=crop" }
    ],
    angry: [
      { title: "Calm Waters", artist: "Relaxation Station", genre: "Ambient", cover: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=100&h=100&fit=crop" },
      { title: "Peace Within", artist: "Mindful Moments", genre: "Meditation", cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop" },
      { title: "Deep Breaths", artist: "Serenity Sounds", genre: "Nature", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100&h=100&fit=crop" }
    ],
    neutral: [
      { title: "Focus Flow", artist: "Concentration Mix", genre: "Lo-fi", cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop" },
      { title: "Steady Rhythm", artist: "Study Beats", genre: "Instrumental", cover: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=100&h=100&fit=crop" },
      { title: "Balanced Mind", artist: "Harmonious Tunes", genre: "Classical", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100&h=100&fit=crop" }
    ]
  };
  
  return recommendations[emotion as keyof typeof recommendations] || recommendations.neutral;
}

function getMotivationalMessages(emotion: string) {
  const messages = {
    happy: [
      { message: "¡Tu sonrisa puede cambiar el mundo! Sigue brillando.", category: "Inspiración diaria" },
      { message: "La felicidad que sientes es contagiosa. Compártela con otros.", category: "Mensaje del día" },
      { message: "Cada momento de alegría es un regalo. Disfrútalo plenamente.", category: "Alegría" }
    ],
    sad: [
      { message: "Es normal sentirse triste a veces. Esto también pasará.", category: "Fortaleza" },
      { message: "Eres más fuerte de lo que crees. Un paso a la vez.", category: "Esperanza" },
      { message: "Después de la lluvia siempre sale el sol. Tu momento llegará.", category: "Superación" }
    ],
    angry: [
      { message: "La calma es tu superpoder. Respira profundo y encuentra tu centro.", category: "Tranquilidad" },
      { message: "Tu paz interior es más poderosa que cualquier tormenta externa.", category: "Paz interior" },
      { message: "Cada respiración profunda te acerca a la serenidad.", category: "Control emocional" }
    ],
    neutral: [
      { message: "Cada día es una nueva oportunidad para crecer y aprender.", category: "Crecimiento" },
      { message: "La estabilidad emocional es una fortaleza admirable.", category: "Equilibrio" },
      { message: "En la calma encuentras claridad. Confía en tu camino.", category: "Sabiduría" }
    ]
  };
  
  return messages[emotion as keyof typeof messages] || messages.neutral;
}

function getPracticeExercises(emotion: string) {
  const exercises = {
    happy: [
      {
        title: "Gratitud Diaria",
        description: "Escribe 3 cosas por las que te sientes agradecido hoy.",
        duration: "5 minutos",
        icon: "smile",
        color: "green"
      },
      {
        title: "Comparte Alegría",
        description: "Llama o envía un mensaje a alguien especial para alegrar su día.",
        duration: "10 minutos",
        icon: "heart",
        color: "pink"
      }
    ],
    sad: [
      {
        title: "Respiración Calmante",
        description: "Inhala por 4 segundos, mantén por 4, exhala por 6. Repite 10 veces.",
        duration: "5 minutos",
        icon: "lungs",
        color: "blue"
      },
      {
        title: "Escritura Terapéutica",
        description: "Escribe libremente sobre tus sentimientos durante 10 minutos.",
        duration: "10 minutos",
        icon: "edit",
        color: "purple"
      }
    ],
    angry: [
      {
        title: "Respiración Profunda",
        description: "Respiración diafragmática lenta para calmar el sistema nervioso.",
        duration: "8 minutos",
        icon: "lungs",
        color: "amber"
      },
      {
        title: "Relajación Muscular",
        description: "Tensa y relaja cada grupo muscular progresivamente.",
        duration: "15 minutos",
        icon: "dumbbell",
        color: "red"
      }
    ],
    neutral: [
      {
        title: "Mindfulness",
        description: "Meditación de atención plena para mantener el equilibrio.",
        duration: "10 minutos",
        icon: "brain",
        color: "indigo"
      },
      {
        title: "Visualización Positiva",
        description: "Imagina un lugar peaceful y visualiza tu día ideal.",
        duration: "8 minutos",
        icon: "eye",
        color: "teal"
      }
    ]
  };
  
  return exercises[emotion as keyof typeof exercises] || exercises.neutral;
}