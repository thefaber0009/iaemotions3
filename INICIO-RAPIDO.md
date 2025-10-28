# 🚀 Inicio Rápido - EmoLearn

## Solución a los Errores Comunes

### ❌ Error 1: "password: ''" en npm run db:push

**Solución**: Debes configurar la contraseña de MySQL en el archivo `.env`

1. Si no existe, crea el archivo `.env` copiando el ejemplo:
   ```bash
   cp .env.example .env
   ```

2. Edita `.env` y **agrega la contraseña de tu MySQL**:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=TU_CONTRASEÑA_AQUI    # ← IMPORTANTE: Pon tu contraseña aquí
   DB_NAME=emolearn
   DB_PORT=3306
   SESSION_SECRET=mi_clave_secreta_aleatoria
   NODE_ENV=development
   ```

3. **Si NO tienes contraseña** en MySQL (no recomendado), déjalo vacío:
   ```env
   DB_PASSWORD=
   ```

4. Ahora intenta de nuevo:
   ```bash
   npm run db:push
   ```

### ❌ Error 2: "Failed to resolve import"

**Solución**: Ya está arreglado. El archivo `student-profile.tsx` que faltaba ya fue creado.

---

## 📖 Pasos Completos de Instalación

### 1. Instalar MySQL

Si aún no tienes MySQL instalado:

**Windows con WAMP/XAMPP**:
- Ya lo tienes instalado ✅
- Inicia el servicio MySQL desde el panel de control de WAMP/XAMPP

**Sin WAMP/XAMPP**:
- Descarga desde: https://dev.mysql.com/downloads/mysql/
- Durante la instalación, configura una contraseña para `root`

### 2. Crear la Base de Datos

Abre MySQL desde la terminal:

```bash
# Con WAMP
mysql -u root -p

# Te pedirá la contraseña de MySQL
```

Crea la base de datos:

```sql
CREATE DATABASE emolearn CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### 3. Configurar Variables de Entorno

Crea el archivo `.env` si no existe:

```bash
cp .env.example .env
```

Edita `.env` con tus datos de MySQL:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña_mysql
DB_NAME=emolearn
DB_PORT=3306
SESSION_SECRET=cualquier_texto_aleatorio_largo
NODE_ENV=development
```

**IMPORTANTE**: Cambia `tu_contraseña_mysql` por tu contraseña real de MySQL.

### 4. Instalar Dependencias

```bash
npm install
```

### 5. Crear las Tablas

```bash
npm run db:push
```

Deberías ver un mensaje de éxito.

### 6. Iniciar el Servidor

```bash
npm run dev
```

Deberías ver:
```
✅ Conectado a MySQL exitosamente
🚀 Servidor corriendo en http://localhost:5000
```

### 7. Abrir en el Navegador

Abre: **http://localhost:5000**

¡Listo! 🎉

---

## 🆘 Problemas Comunes

### "Error: connect ECONNREFUSED 127.0.0.1:3306"

**Causa**: MySQL no está corriendo.

**Solución**: 
- Si usas WAMP/XAMPP: Inicia el servicio MySQL desde el panel
- Si instalaste MySQL directamente:
  ```bash
  # Windows (como administrador)
  net start MySQL80
  
  # Linux/Mac
  sudo systemctl start mysql
  ```

### "Access denied for user 'root'@'localhost'"

**Causa**: Contraseña incorrecta en `.env`

**Solución**: Verifica que `DB_PASSWORD` en `.env` sea correcta.

### "Unknown database 'emolearn'"

**Causa**: No creaste la base de datos.

**Solución**: 
```bash
mysql -u root -p
CREATE DATABASE emolearn;
EXIT;
```

### Error de puerto 5000 en uso

**Solución**:
```bash
# Windows (PowerShell como administrador)
netstat -ano | findstr :5000
taskkill /PID <numero_PID> /F

# Linux/Mac
lsof -ti:5000 | xargs kill -9
```

---

## 📞 Más Ayuda

Para la guía completa con instrucciones para AWS y más detalles, consulta **INSTALACION.md**.
