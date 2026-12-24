# Backend 2

## Descripción

Backend desarrollado para una plataforma de eventos, utilizando Node.js, Express y MongoDB.

El proyecto incluye registro y autenticación de usuarios mediante JWT y cookies HTTP Only, gestión de eventos y una arquitectura organizada en capas.

Las contraseñas se almacenan de forma segura utilizando bcrypt y las rutas protegidas requieren autenticación mediante un token JWT.

## Tecnologías utilizadas

- Node.js
- Express
- MongoDB
- Mongoose
- dotenv
- JavaScript (ES Modules)
- bcrypt
- jsonwebtoken
- cookie-parser
- cors
- Vitest
- Supertest

## Requisitos previos

- Node.js 20 o superior.
- npm.
- MongoDB instalado y en ejecución, o una instancia de MongoDB Atlas.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/fabriziopalavecino/backend2.git
```

Ingresar a la carpeta del proyecto:

```bash
cd backend2
```

Instalar las dependencias:

```bash
npm install
```

## Configuración

Crear un archivo `.env` en la raíz del proyecto, tomando como referencia el archivo `.env.example`.

Completar las siguientes variables de entorno:

| Variable | Descripción |
|---|---|
| PORT | Puerto en el que se ejecuta el servidor |
| NODE_ENV | Entorno de ejecución (development o production) |
| MONGO_URL | Cadena de conexión a MongoDB |
| JWT_SECRET | Clave secreta utilizada para firmar y verificar los JWT |
| JWT_EXPIRES_IN | Tiempo de expiración del token JWT |

Ejemplo de configuración:

```env
PORT=3000
NODE_ENV=development
MONGO_URL=mongodb://127.0.0.1:27017/backend2
JWT_SECRET=tu_clave_secreta
JWT_EXPIRES_IN=1h
```

No compartir ni subir el archivo `.env` al repositorio. El archivo `.env.example` debe estar disponible para mostrar las variables necesarias sin exponer credenciales reales.

## Ejecución

### Modo desarrollo

```bash
npm run dev
```

### Modo normal

```bash
npm start
```

### Ejecutar pruebas

```bash
npm test
```

El servidor se ejecuta en el puerto 3000 por defecto, salvo que se configure otro mediante la variable `PORT`.

## Arquitectura

El proyecto utiliza una arquitectura organizada en capas para separar responsabilidades y facilitar el mantenimiento del código.

### DAO

Se encarga de realizar las operaciones directamente sobre la base de datos utilizando los modelos de Mongoose.

### Repository

Actúa como intermediario entre el Service y el DAO, exponiendo las operaciones de acceso a datos.

### Service

Contiene la lógica de negocio y las validaciones correspondientes.

### Controller

Recibe las solicitudes HTTP, invoca los Services y devuelve las respuestas al cliente.

### Router

Define los endpoints y los conecta con sus respectivos Controllers.

### Middleware

Permite ejecutar funciones intermedias antes de llegar al controlador. Se utiliza para verificar la autenticación de los usuarios mediante JWT.

### Utils

Contiene funciones reutilizables para el manejo de contraseñas con bcrypt y la generación y verificación de tokens JWT.

### Flujo de una solicitud

```text
Router
  ↓
Middleware
  ↓
Controller
  ↓
Service
  ↓
Repository
  ↓
DAO
  ↓
MongoDB
```

Las respuestas recorren las capas en sentido inverso hasta llegar al cliente.

## Endpoints

### Health

#### GET /api/health

Permite verificar que el servidor se encuentra activo.

Respuesta exitosa:

```json
{
  "status": "ok",
  "message": "Servidor activo"
}
```

Código de respuesta: `200`.

### Registro de usuarios

#### POST /api/sessions/register

Permite registrar un nuevo usuario en la plataforma.

Enviar los datos en formato JSON:

```json
{
  "