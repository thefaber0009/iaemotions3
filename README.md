# EmoLearn - Plataforma de Reconocimiento Emocional

Plataforma de reconocimiento emocional diseñada para detectar y analizar emociones de estudiantes a través de tecnología de reconocimiento facial.

## Características

- 🔐 Autenticación con usuario y contraseña
- 😊 Detección de emociones en tiempo real usando face-api.js
- 📊 Panel de administración con estadísticas y alertas
- 🎵 Recomendaciones personalizadas basadas en emociones
- 🔔 Sistema de alertas para patrones emocionales preocupantes
- 📈 Análisis y seguimiento de bienestar estudiantil

## Tecnologías

### Frontend
- React con TypeScript
- Vite como build tool
- TailwindCSS para estilos
- shadcn/ui componentes
- Wouter para rutas
- TanStack Query para manejo de estado

### Backend
- Express.js con TypeScript
- MySQL con Drizzle ORM
- Passport.js para autenticación
- WebSocket para actualizaciones en tiempo real
- bcrypt para hash de contraseñas

## Requisitos Previos

- Node.js 18+ o 20+
- MySQL 8.0+
- npm o pnpm

## Instalación

### 1. Clonar el repositorio

```bash
git clone <tu-repositorio>
cd emolearn
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar la base de datos

Crear una base de datos MySQL:

```sql
CREATE DATABASE emolearn;
```

### 4. Configurar variables de entorno

Copiar el archivo de ejemplo y configurar tus credenciales:

```bash
cp .env.example .env
```

Editar `.env` con tus credenciales de MySQL:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña
DB_NAME=emolearn
DB_PORT=3306
SESSION_SECRET=genera-un-secreto-aleatorio-aqui
NODE_ENV=development
```

### 5. Ejecutar migraciones de base de datos

```bash
npm run db:push
```

Esto creará todas las tablas necesarias en tu base de datos.

## Desarrollo

### Iniciar el servidor de desarrollo

```bash
npm run dev
```

El servidor estará disponible en:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

### Compilación

Para compilar el proyecto para producción:

```bash
npm run build
```

### Producción

Para ejecutar en modo producción:

```bash
npm run start
```

## Estructura del Proyecto

```
.
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── hooks/         # Custom hooks
│   │   ├── lib/          # Utilidades
│   │   └── pages/        # Páginas
│   └── index.html
├── server/                # Backend Express
│   ├── auth.ts           # Sistema de autenticación
│   ├── db.ts             # Configuración de base de datos
│   ├── index.ts          # Punto de entrada del servidor
│   ├── routes.ts         # Rutas de la API
│   └── storage.ts        # Operaciones de base de datos
├── shared/               # Código compartido
│   └── schema.ts         # Esquema de base de datos
└── package.json

```

## Base de Datos

El proyecto usa MySQL con Drizzle ORM. El esquema incluye:

- **users**: Usuarios del sistema (estudiantes y administradores)
- **students**: Perfiles de estudiantes con información adicional
- **emotion_records**: Registro histórico de emociones detectadas
- **alerts**: Alertas generadas por patrones emocionales
- **sessions**: Sesiones de usuario

## API Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/user` - Obtener usuario actual

### Estudiantes
- `GET /api/student/profile` - Obtener perfil del estudiante
- `POST /api/student/register` - Crear perfil de estudiante

### Emociones
- `POST /api/emotions/record` - Registrar emoción
- `GET /api/emotions/history` - Obtener historial de emociones

### Administración (requiere rol admin)
- `GET /api/admin/students` - Listar todos los estudiantes
- `GET /api/admin/students/:id` - Detalles de un estudiante
- `GET /api/admin/alerts` - Obtener alertas no leídas
- `POST /api/admin/alerts/:id/read` - Marcar alerta como leída
- `GET /api/admin/stats` - Obtener estadísticas generales

## Despliegue en AWS

### Requisitos
- EC2 instance (t2.small o superior)
- RDS MySQL instance
- Load Balancer (opcional)
- Route 53 para dominio (opcional)

### Pasos para despliegue

1. **Configurar RDS MySQL**
   - Crear instancia RDS MySQL 8.0
   - Configurar security groups
   - Guardar endpoint y credenciales

2. **Configurar EC2**
   ```bash
   # Conectar a EC2
   ssh -i tu-llave.pem ubuntu@tu-ip
   
   # Instalar Node.js
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Instalar PM2
   sudo npm install -g pm2
   
   # Clonar proyecto
   git clone <tu-repositorio>
   cd emolearn
   
   # Instalar dependencias
   npm install
   
   # Configurar .env con credenciales de RDS
   nano .env
   
   # Ejecutar migraciones
   npm run db:push
   
   # Compilar
   npm run build
   
   # Iniciar con PM2
   pm2 start npm --name "emolearn" -- start
   pm2 save
   pm2 startup
   ```

3. **Configurar Nginx (opcional)**
   ```nginx
   server {
       listen 80;
       server_name tu-dominio.com;
       
       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

4. **SSL con Let's Encrypt**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d tu-dominio.com
   ```

## Variables de Entorno para Producción

```env
DB_HOST=tu-endpoint-rds.amazonaws.com
DB_USER=admin
DB_PASSWORD=tu-contraseña-segura
DB_NAME=emolearn
DB_PORT=3306
SESSION_SECRET=un-secreto-muy-aleatorio-y-largo
NODE_ENV=production
```

## Seguridad

- Las contraseñas se hashean con bcrypt
- Las sesiones usan cookies HTTP-only
- HTTPS requerido en producción
- Variables de entorno para secretos
- Validación de entrada con Zod

## Primer Usuario Admin

Después de registrar el primer usuario, promoverlo a admin:

```bash
# Desde MySQL
USE emolearn;
UPDATE users SET role = 'admin' WHERE id = 1;
```

O usar el endpoint (solo funciona para el primer admin):

```bash
POST /api/admin/promote/:userId
```

## Soporte

Para problemas o preguntas, crear un issue en el repositorio.

## Licencia

MIT
