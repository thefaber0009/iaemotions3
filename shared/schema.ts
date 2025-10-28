// ESQUEMA MYSQL PARA PRODUCCIÓN EN AWS Y DESARROLLO LOCAL
// Este archivo contiene el esquema de base de datos para MySQL

import {
  mysqlTable,
  text,
  varchar,
  timestamp,
  json,
  index,
  int,
  boolean,
  double,
} from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table (manejada por express-mysql-session)
// Esta tabla se crea automáticamente, no necesita ser manejada por Drizzle

// User storage table
export const users = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  email: varchar("email", { length: 191 }).unique().notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  firstName: varchar("first_name", { length: 255 }),
  lastName: varchar("last_name", { length: 255 }),
  profileImageUrl: varchar("profile_image_url", { length: 500 }),
  role: varchar("role", { length: 50 }).default("student").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow().onUpdateNow(),
});


// Students table with additional data
export const students = mysqlTable("students", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  age: int("age").notNull(),
  grade: varchar("grade", { length: 50 }).notNull(),
  institution: varchar("institution", { length: 255 }).notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow().onUpdateNow(),
});

// Emotion records table
export const emotionRecords = mysqlTable("emotion_records", {
  id: int("id").primaryKey().autoincrement(),
  studentId: int("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  emotion: varchar("emotion", { length: 50 }).notNull(),
  confidence: double("confidence").notNull(),
  timestamp: timestamp("timestamp", { mode: "date" }).notNull().defaultNow(),
});

// Alerts table for admin notifications
export const alerts = mysqlTable("alerts", {
  id: int("id").primaryKey().autoincrement(),
  studentId: int("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull(),
  message: text("message").notNull(),
  emotionPattern: json("emotion_pattern"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

// Define relations
export const usersRelations = relations(users, ({ one }) => ({
  student: one(students, {
    fields: [users.id],
    references: [students.userId],
  }),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  user: one(users, {
    fields: [students.userId],
    references: [users.id],
  }),
  emotionRecords: many(emotionRecords),
  alerts: many(alerts),
}));

export const emotionRecordsRelations = relations(emotionRecords, ({ one }) => ({
  student: one(students, {
    fields: [emotionRecords.studentId],
    references: [students.id],
  }),
}));

export const alertsRelations = relations(alerts, ({ one }) => ({
  student: one(students, {
    fields: [alerts.studentId],
    references: [students.id],
  }),
}));

// Zod schemas
export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmotionRecordSchema = createInsertSchema(emotionRecords).omit({
  id: true,
  timestamp: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type EmotionRecord = typeof emotionRecords.$inferSelect;
export type InsertEmotionRecord = z.infer<typeof insertEmotionRecordSchema>;
export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;

// Student with user data
export type StudentWithUser = Student & {
  user: User;
  emotionRecords?: EmotionRecord[];
  alerts?: Alert[];
};
