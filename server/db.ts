import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "../shared/schema.js";

// Pool de conexiones MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "emolearn",
  port: parseInt(process.env.DB_PORT || "3306"),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Exportamos la instancia de drizzle con el pool
export const db = drizzle(pool, {
  schema,
  mode: "default",
});

// Función para verificar la conexión (opcional, se puede llamar al inicio)
export async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log("✅ Conectado a MySQL exitosamente");
    connection.release();
    return true;
  } catch (error: any) {
    console.error("❌ Error al conectar a MySQL:", error.message);
    console.error("⚠️  Asegúrate de que MySQL esté corriendo y configurado correctamente.");
    console.error("📝 Instrucciones de configuración:");
    console.error("   1. Instala MySQL 8.0+ localmente");
    console.error("   2. Crea la base de datos: CREATE DATABASE emolearn;");
    console.error("   3. Configura las variables de entorno en .env");
    console.error("   4. Ejecuta: npm run db:push");
    return false;
  }
}
