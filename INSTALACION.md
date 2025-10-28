# Guía de Instalación EmoLearn

Esta guía te ayudará a ejecutar EmoLearn en **Visual Studio Code** (desarrollo local) y desplegarlo en **AWS** (producción).

## 📋 Requisitos Previos

### Para Visual Studio Code (Desarrollo Local)
- **Node.js** 18 o superior ([Descargar](https://nodejs.org/))
- **MySQL 8.0+** ([Descargar](https://dev.mysql.com/downloads/mysql/))
- **Git** ([Descargar](https://git-scm.com/))
- **Visual Studio Code** ([Descargar](https://code.visualstudio.com/))

### Para AWS (Producción)
- Cuenta de AWS
- AWS CLI configurado
- EC2 Instance (t2.small o superior recomendado)
- RDS MySQL 8.0+ Instance

---

## 🚀 Instalación en Visual Studio Code

### 1. Descargar el Proyecto

Abre una terminal y clona el repositorio:

```bash
git clone <tu-repositorio>
cd emolearn
```

### 2. Instalar Node.js y Dependencias

Verifica que tienes Node.js instalado:

```bash
node --version  # Debe ser v18 o superior
npm --version
```

Instala las dependencias del proyecto:

```bash
npm install
```

### 3. Instalar y Configurar MySQL

#### En Windows:
1. Descarga MySQL desde [https://dev.mysql.com/downloads/installer/](https://dev.mysql.com/downloads/installer/)
2. Ejecuta el instalador y sigue las instrucciones
3. Durante la instalación, configura una contraseña para el usuario `root`

#### En Mac:
```bash
brew install mysql
brew services start mysql
```

#### En Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
sudo systemctl enable mysql
```

### 4. Crear la Base de Datos

Abre MySQL desde la terminal:

```bash
# Windows
mysql -u root -p

# Mac/Linux
mysql -u root -p
```

Crea la base de datos:

```sql
CREATE DATABASE emolearn CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### 5. Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# Mac/Linux
cp .env.example .env
```

Edita el archivo `.env` con tus credenciales de MySQL:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña_mysql
DB_NAME=emolearn
DB_PORT=3306
SESSION_SECRET=genera_una_clave_secreta_aleatoria_aqui
NODE_ENV=development
```

**Importante**: Cambia `tu_contraseña_mysql` por la contraseña que configuraste en MySQL.

### 6. Crear las Tablas en la Base de Datos

Ejecuta las migraciones para crear las tablas:

```bash
npm run db:push
```

Deberías ver un mensaje de éxito indicando que las tablas fueron creadas.

### 7. Iniciar el Servidor de Desarrollo

Inicia el servidor:

```bash
npm run dev
```

Deberías ver:

```
✅ Conectado a MySQL exitosamente
🚀 Servidor corriendo en http://localhost:5000
```

### 8. Abrir en el Navegador

Abre tu navegador y ve a:

```
http://localhost:5000
```

¡Listo! Ya puedes crear una cuenta y usar la aplicación.

---

## 🔧 Desarrollo en Visual Studio Code

### Extensiones Recomendadas

Instala estas extensiones en VS Code:

- **ESLint** - Para linting de código
- **Prettier** - Para formateo de código  
- **Tailwind CSS IntelliSense** - Para autocompletado de Tailwind
- **MySQL** - Para gestionar la base de datos desde VS Code

### Scripts Disponibles

```bash
# Desarrollo (hot reload)
npm run dev

# Compilar para producción
npm run build

# Ejecutar en modo producción
npm start

# Verificar tipos TypeScript
npm run check

# Actualizar esquema de base de datos
npm run db:push
```

### Estructura de Carpetas

```
emolearn/
├── client/              # Frontend React
│   ├── src/
│   │   ├── components/  # Componentes reutilizables
│   │   ├── hooks/       # Custom hooks
│   │   ├── pages/       # Páginas de la aplicación
│   │   └── lib/         # Utilidades
│   └── index.html
├── server/              # Backend Express
│   ├── auth.ts          # Autenticación
│   ├── db.ts            # Conexión a MySQL
│   ├── index.ts         # Servidor principal
│   ├── routes.ts        # Rutas de la API
│   └── storage.ts       # Operaciones de BD
├── shared/              # Código compartido
│   └── schema.ts        # Esquema de base de datos
├── .env                 # Variables de entorno (no subir a Git)
├── .env.example         # Plantilla de variables
└── package.json
```

---

## ☁️ Despliegue en AWS

### Opción 1: Despliegue Rápido con EC2 + RDS

#### Paso 1: Crear Instancia RDS MySQL

1. Ve a AWS Console → RDS
2. Click en "Create database"
3. Selecciona:
   - Engine: MySQL 8.0
   - Templates: Free tier (o Production según necesites)
   - DB instance identifier: `emolearn-db`
   - Master username: `admin`
   - Master password: (genera una contraseña segura)
4. En Connectivity:
   - Public access: Yes (para desarrollo, No para producción)
   - VPC security group: Crear nuevo que permita MySQL (puerto 3306)
5. Click "Create database"
6. **Guarda el endpoint** (algo como: `emolearn-db.xxxxx.us-east-1.rds.amazonaws.com`)

#### Paso 2: Crear Instancia EC2

1. Ve a AWS Console → EC2
2. Click "Launch Instance"
3. Selecciona:
   - Name: `emolearn-server`
   - AMI: Ubuntu Server 22.04 LTS
   - Instance type: t2.small (mínimo recomendado)
   - Key pair: Crea o selecciona una para SSH
   - Security group: Permitir puertos 22 (SSH), 80 (HTTP), 443 (HTTPS), 5000 (App)
4. Click "Launch instance"

#### Paso 3: Conectar a EC2 y Configurar

Conéctate a tu instancia EC2:

```bash
ssh -i tu-llave.pem ubuntu@tu-ip-publica
```

Instala las dependencias:

```bash
# Actualizar sistema
sudo apt update
sudo apt upgrade -y

# Instalar Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PM2 para gestión de procesos
sudo npm install -g pm2

# Instalar Git
sudo apt install -y git
```

#### Paso 4: Clonar y Configurar el Proyecto

```bash
# Clonar proyecto
git clone <tu-repositorio>
cd emolearn

# Instalar dependencias
npm install

# Crear archivo .env
nano .env
```

Configura las variables de entorno en `.env`:

```env
DB_HOST=emolearn-db.xxxxx.us-east-1.rds.amazonaws.com
DB_USER=admin
DB_PASSWORD=tu_contraseña_rds
DB_NAME=emolearn
DB_PORT=3306
SESSION_SECRET=genera_clave_secreta_muy_larga_y_aleatoria
NODE_ENV=production
HOST=0.0.0.0
```

Guarda con `Ctrl+X`, luego `Y`, luego `Enter`.

#### Paso 5: Crear Tablas en RDS

```bash
npm run db:push
```

#### Paso 6: Compilar y Ejecutar

```bash
# Compilar para producción
npm run build

# Iniciar con PM2
pm2 start npm --name "emolearn" -- start

# Configurar PM2 para reinicio automático
pm2 save
pm2 startup
```

Tu aplicación ahora está corriendo en `http://tu-ip-ec2:5000`

#### Paso 7: Configurar Nginx (Opcional pero Recomendado)

```bash
# Instalar Nginx
sudo apt install -y nginx

# Crear configuración
sudo nano /etc/nginx/sites-available/emolearn
```

Pega esta configuración:

```nginx
server {
    listen 80;
    server_name tu-dominio.com;  # o usa la IP pública

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Activa la configuración:

```bash
sudo ln -s /etc/nginx/sites-available/emolearn /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

Ahora puedes acceder a `http://tu-ip-ec2` (sin especificar puerto).

#### Paso 8: SSL con Let's Encrypt (Recomendado)

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado SSL
sudo certbot --nginx -d tu-dominio.com

# Renovación automática ya está configurada
```

---

## 📝 Notas Importantes

### Seguridad

1. **Nunca** subas el archivo `.env` a Git
2. Usa contraseñas seguras para MySQL y SESSION_SECRET
3. En producción, configura HTTPS
4. Configura correctamente los security groups en AWS

### Primer Usuario Administrador

Después de crear tu primera cuenta, conéctate a MySQL y promover el usuario a admin:

```sql
USE emolearn;
UPDATE users SET role = 'admin' WHERE id = 1;
```

### Monitoreo en AWS

Ver logs de PM2:

```bash
pm2 logs emolearn
pm2 monit
```

### Actualizar el Código en AWS

```bash
cd emolearn
git pull
npm install
npm run build
pm2 restart emolearn
```

---

## 🆘 Solución de Problemas

### Error: "Cannot connect to MySQL"

- Verifica que MySQL esté corriendo: `sudo systemctl status mysql`
- Verifica las credenciales en `.env`
- Verifica el puerto (3306 por defecto)

### Error en npm install

- Asegúrate de tener Node.js 18+: `node --version`
- Elimina `node_modules` y `package-lock.json`, luego `npm install` de nuevo

### Error 502 Bad Gateway en Nginx

- Verifica que la app esté corriendo: `pm2 list`
- Revisa los logs: `pm2 logs emolearn`

### Puerto 5000 en uso

```bash
# Ver qué proceso usa el puerto
lsof -i :5000

# Matar el proceso (reemplaza PID)
kill -9 PID
```

---

## 📞 Soporte

Si tienes problemas, revisa:

1. Los logs de la aplicación: `pm2 logs` (AWS) o la consola (local)
2. Los logs de MySQL
3. Los logs de Nginx (si aplica): `sudo tail -f /var/log/nginx/error.log`

---

¡Listo! Tu aplicación EmoLearn debería estar funcionando. 🎉
