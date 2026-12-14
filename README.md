# Backend 2

## Descripción

Backend desarrollado para una plataforma de eventos, utilizando Node.js, Express y MongoDB.

El proyecto incluye registro de usuarios con validación de datos y almacenamiento seguro de contraseñas, gestión de eventos y una arquitectura organizada en capas.

## Tecnologías utilizadas

- Node.js
- Express
- MongoDB
- Mongoose
- dotenv
- JavaScript (ES Modules)
- bcrypt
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

Completar las variables de entorno:

| Variable | Descripción |
|---|---|
| PORT | Puerto en el que se ejecuta el servidor |
| NODE_ENV | Entorno de ejecución |
| MONGO_URL | Cadena de conexión a MongoDB |
| JWT_SECRET | Clave secreta para JWT |

No compartir ni subir el archivo `.env` al repositorio.

## Ejecución

### Modo desarrollo

npm run dev

### Modo normal

npm start

### Ejecutar pruebas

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

### Flujo de una solicitud

```text
Router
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

Código de respuesta: `200`

### Registro de usuarios

#### POST /api/sessions/register

Permite registrar un nuevo usuario en la plataforma.

Enviar los datos en formato JSON:

```json
{
  "first_name": "Juan",
  "last_name": "Perez",
  "email": "juan.prueba@example.com",
  "password": "12345678"
}
```

#### Campos

| Campo | Tipo | Descripción |
|---|---|---|
| first_name | String | Nombre del usuario |
| last_name | String | Apellido del usuario |
| email | String | Correo electrónico |
| password | String | Contraseña del usuario |

#### Validaciones

- Todos los campos son obligatorios.
- El email debe tener un formato válido.
- El email no puede contener espacios.
- La contraseña debe tener al menos 8 caracteres.
- No se permite registrar un email que ya exista.
- El email se guarda normalizado en minúsculas.
- La contraseña se almacena mediante un hash generado con bcrypt.
- El rol se asigna automáticamente como `user`.

#### Respuestas

| Código | Descripción |
|---|---|
| 201 | Usuario registrado correctamente |
| 400 | Datos faltantes o inválidos |
| 409 | El email ya está registrado |
| 500 | Error interno del servidor |

La contraseña no se incluye en la respuesta.

### Usuarios

#### GET /api/users

Obtiene la lista de usuarios registrados.

La respuesta contiene los usuarios dentro de la propiedad `data`. Las contraseñas no se incluyen en los resultados.

Código de respuesta exitoso: `200`

### Eventos

#### GET /api/events

Obtiene la lista de eventos almacenados en MongoDB.

La respuesta contiene los eventos dentro de la propiedad `data`.

Código de respuesta exitoso: `200`

#### POST /api/events

Permite crear un nuevo evento.

La fecha del evento es obligatoria. Si no se proporciona, el endpoint responde con código `400`.

Código de respuesta exitoso: `201`

## Manejo de errores

El proyecto cuenta con middleware para:

- Manejo centralizado de errores.
- Respuesta para rutas inexistentes (`404`).
- Manejo de errores internos del servidor (`500`).

También se utiliza CORS para permitir solicitudes desde otros orígenes.

## Pruebas automatizadas

El proyecto utiliza Vitest y Supertest para realizar pruebas automatizadas de los endpoints.

Ejecutar las pruebas:

```bash
npm test
```

Las pruebas actuales verifican:

- Que el endpoint de health responda correctamente.
- Que no se pueda crear un evento sin fecha.
- Que el listado de eventos responda correctamente.
- Que el listado de usuarios responda correctamente y no incluya contraseñas.

## Pruebas manuales con Postman

Para probar los endpoints, iniciar el servidor:

```bash
npm run dev
```

Utilizar la siguiente URL base:

```text
http://localhost:3000
```

Endpoints disponibles:

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/health` | Verificar estado del servidor |
| POST | `/api/sessions/register` | Registrar usuario |
| GET | `/api/users` | Listar usuarios |
| GET | `/api/events` | Listar eventos |
| POST | `/api/events` | Crear evento |

Para las solicitudes que envían datos, utilizar `Body > raw > JSON` en Postman.

## Evidencias de funcionamiento

Se incluyen capturas de pantalla que permiten verificar el funcionamiento del endpoint `POST /api/sessions/register` y el cumplimiento de los criterios de aceptación.

### 1. Registro exitoso con mail normalizado

Se verifica que el endpoint responda con HTTP 201 y que la respuesta no incluya el campo password.
Se verifica que los espacios exteriores sean eliminados y que el email se almacene en minúsculas.

![Registro exitoso](evidencias/01-registro-exitoso-con-mail-normalizado.png)

### 2. Contraseña hasheada

Se verifica en MongoDB que la contraseña se almacena mediante bcrypt y no en texto plano.

![Contraseña hasheada](evidencias/02-password-hasheada.png)

### 3. Validación de campos obligatorios

Se verifica que el endpoint responda con HTTP 400 cuando faltan campos requeridos.

![Campos faltantes](evidencias/03-campos-faltantes.png)

### 4. Validación del formato del email

Se verifica que un email con formato inválido sea rechazado con HTTP 400.

![Email inválido](evidencias/04-email-invalido.png)

### 5. Prevención de registros duplicados

Se verifica que intentar registrar un email existente devuelva HTTP 409.

![Email duplicado](evidencias/05-email-duplicado.png)

