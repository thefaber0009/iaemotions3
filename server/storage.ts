import {
  users,
  students,
  emotionRecords,
  alerts,
  type User,
  type UpsertUser,
  type Student,
  type InsertStudent,
  type StudentWithUser,
  type EmotionRecord,
  type InsertEmotionRecord,
  type Alert,
  type InsertAlert,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, count, gte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<UpsertUser, 'id'>): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUsersByRole(role: string): Promise<User[]>;
  updateUserRole(userId: number, role: string): Promise<User>;
  
  // Student operations
  getStudentByUserId(userId: number): Promise<StudentWithUser | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  getAllStudents(): Promise<StudentWithUser[]>;
  getStudentById(studentId: number): Promise<StudentWithUser | undefined>;
  
  // Emotion operations
  recordEmotion(emotion: InsertEmotionRecord): Promise<EmotionRecord>;
  getEmotionHistory(studentId: number, limit?: number): Promise<EmotionRecord[]>;
  getRecentNegativeEmotions(studentId: number, hours: number): Promise<EmotionRecord[]>;
  
  // Alert operations
  createAlert(alert: InsertAlert): Promise<Alert>;
  getUnreadAlerts(): Promise<Array<Alert & { student: StudentWithUser }>>;
  markAlertAsRead(alertId: number): Promise<void>;
  
  // Statistics
  getEmotionStats(): Promise<{
    totalStudents: number;
    averageWellbeing: number;
    criticalAlerts: number;
    sessionsThisWeek: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: Omit<UpsertUser, 'id'>): Promise<User> {
    const result = await db
      .insert(users)
      .values(userData);
    
    const insertId = Number(result.insertId);
    const user = await this.getUser(insertId);
    
    if (!user) {
      throw new Error("Failed to create user");
    }
    
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = await this.getUserByEmail(userData.email);
    
    if (existingUser) {
      await db
        .update(users)
        .set({ ...userData, updatedAt: new Date() })
        .where(eq(users.email, userData.email));
      
      const updatedUser = await this.getUserByEmail(userData.email);
      if (!updatedUser) throw new Error("Failed to update user");
      return updatedUser;
    }
    
    return this.createUser(userData);
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return db.select().from(users).where(eq(users.role, role));
  }

  async updateUserRole(userId: number, role: string): Promise<User> {
    await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId));
    
    const user = await this.getUser(userId);
    if (!user) throw new Error("Failed to update user role");
    return user;
  }

  async getStudentByUserId(userId: number): Promise<StudentWithUser | undefined> {
    const [result] = await db
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(students.userId, userId));
    
    if (!result) return undefined;
    
    return {
      ...result.students,
      user: result.users,
    };
  }

  async createStudent(studentData: InsertStudent): Promise<Student> {
    const result = await db
      .insert(students)
      .values(studentData);
    
    const insertId = Number(result.insertId);
    const [student] = await db
      .select()
      .from(students)
      .where(eq(students.id, insertId));
    
    if (!student) {
      throw new Error("Failed to create student");
    }
    
    return student;
  }

  async getAllStudents(): Promise<StudentWithUser[]> {
    const results = await db
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .orderBy(desc(students.createdAt));
    
    return results.map(result => ({
      ...result.students,
      user: result.users,
    }));
  }

  async recordEmotion(emotionData: InsertEmotionRecord): Promise<EmotionRecord> {
    const result = await db
      .insert(emotionRecords)
      .values(emotionData);
    
    const insertId = Number(result.insertId);
    const [emotion] = await db
      .select()
      .from(emotionRecords)
      .where(eq(emotionRecords.id, insertId));
    
    if (!emotion) {
      throw new Error("Failed to record emotion");
    }
    
    // Check if we need to create an alert
    await this.checkForEmotionAlert(emotionData.studentId, emotionData.emotion);
    
    return emotion;
  }

  async getEmotionHistory(studentId: number, limit = 10): Promise<EmotionRecord[]> {
    return db
      .select()
      .from(emotionRecords)
      .where(eq(emotionRecords.studentId, studentId))
      .orderBy(desc(emotionRecords.timestamp))
      .limit(limit);
  }

  async getRecentNegativeEmotions(studentId: number, hours: number): Promise<EmotionRecord[]> {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    return db
      .select()
      .from(emotionRecords)
      .where(
        and(
          eq(emotionRecords.studentId, studentId),
          gte(emotionRecords.timestamp, cutoff),
          sql`emotion IN ('sad', 'angry', 'fear', 'disgust')`
        )
      )
      .orderBy(desc(emotionRecords.timestamp));
  }

  private async checkForEmotionAlert(studentId: number, emotion: string): Promise<void> {
    const negativeEmotions = ['sad', 'angry', 'fear', 'disgust'];
    
    if (!negativeEmotions.includes(emotion)) return;
    
    // Check recent negative emotions in the last 24 hours
    const recentNegative = await this.getRecentNegativeEmotions(studentId, 24);
    
    if (recentNegative.length >= 3) {
      // Create critical alert
      await this.createAlert({
        studentId,
        type: 'critical',
        message: `Student showing repeated negative emotions (${recentNegative.length} instances in 24 hours)`,
        emotionPattern: recentNegative.map(e => ({ emotion: e.emotion, timestamp: e.timestamp })),
        isRead: false,
      });
    }
  }

  async createAlert(alertData: InsertAlert): Promise<Alert> {
    const result = await db
      .insert(alerts)
      .values(alertData);
    
    const insertId = Number(result.insertId);
    const [alert] = await db
      .select()
      .from(alerts)
      .where(eq(alerts.id, insertId));
    
    if (!alert) {
      throw new Error("Failed to create alert");
    }
    
    return alert;
  }

  async getUnreadAlerts(): Promise<Array<Alert & { student: StudentWithUser }>> {
    const results = await db
      .select()
      .from(alerts)
      .innerJoin(students, eq(alerts.studentId, students.id))
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(alerts.isRead, false))
      .orderBy(desc(alerts.createdAt));
    
    return results.map(result => ({
      ...result.alerts,
      student: {
        ...result.students,
        user: result.users,
      },
    }));
  }

  async markAlertAsRead(alertId: number): Promise<void> {
    await db
      .update(alerts)
      .set({ isRead: true })
      .where(eq(alerts.id, alertId));
  }

  async getEmotionStats(): Promise<{
    totalStudents: number;
    averageWellbeing: number;
    criticalAlerts: number;
    sessionsThisWeek: number;
  }> {
    const totalStudentsResult = await db.select({ count: count() }).from(students);
    const totalStudents = totalStudentsResult[0]?.count || 0;
    
    const criticalAlertsResult = await db
      .select({ count: count() })
      .from(alerts)
      .where(and(eq(alerts.type, 'critical'), eq(alerts.isRead, false)));
    const criticalAlerts = criticalAlertsResult[0]?.count || 0;
    
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const sessionsResult = await db
      .select({ count: count() })
      .from(emotionRecords)
      .where(gte(emotionRecords.timestamp, weekAgo));
    const sessionsThisWeek = sessionsResult[0]?.count || 0;
    
    // Calculate average wellbeing (simplified: percentage of positive emotions)
    const positiveEmotionsResult = await db
      .select({ count: count() })
      .from(emotionRecords)
      .where(sql`emotion IN ('happy', 'surprised')`);
    const positiveEmotions = positiveEmotionsResult[0]?.count || 0;
    
    const totalEmotionsResult = await db.select({ count: count() }).from(emotionRecords);
    const totalEmotions = totalEmotionsResult[0]?.count || 1;
    
    const averageWellbeing = Math.round((positiveEmotions / totalEmotions) * 100);
    
    return {
      totalStudents,
      averageWellbeing,
      criticalAlerts,
      sessionsThisWeek,
    };
  }

  async getStudentById(studentId: number): Promise<StudentWithUser | undefined> {
    const [result] = await db
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(students.id, studentId));
    
    if (!result) return undefined;
    
    return {
      ...result.students,
      user: result.users,
    };
  }
}

export const storage = new DatabaseStorage();
