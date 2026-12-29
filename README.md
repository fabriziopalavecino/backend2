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
- Passport.js
- passport-local
- passport-jwt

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
MONGO_URL=mongodb+srv://<USUARIO>:<PASSWORD>@<CLUSTER>.mongodb.net/backend2?retryWrites=true&w=majority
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

Permite ejecutar funciones intermedias antes de llegar al controlador. La autenticación se centraliza mediante estrategias de Passport.js, encargadas de validar el registro, las credenciales de inicio de sesión y los tokens JWT almacenados en cookies.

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

## Autenticación con Passport.js

El sistema utiliza Passport.js para centralizar la autenticación mediante estrategias independientes, manteniendo las responsabilidades separadas y facilitando la incorporación de nuevos métodos de autenticación.

Las estrategias se encuentran definidas en `src/config/passport.config.js` y Passport se inicializa en `src/app.js`.

### Estrategias implementadas

| Estrategia | Función |
|---|---|
| `register` | Valida los datos del registro, normaliza el email, comprueba duplicados, genera el hash de la contraseña mediante bcrypt y guarda el usuario en MongoDB. |
| `login` | Busca al usuario y verifica sus credenciales mediante bcrypt. |
| `current` | Extrae el JWT de la cookie `currentUser`, verifica su validez y establece los datos del usuario autenticado en `req.user`. |

### Generación del JWT

Una vez autenticado el usuario mediante la estrategia `login`, el controller genera el JWT utilizando `jsonwebtoken` y lo almacena en una cookie HTTP Only llamada `currentUser`.

La estrategia `current` utiliza esa cookie para validar las solicitudes a las rutas protegidas.

### Preparación para providers externos

La arquitectura permite incorporar futuras estrategias de autenticación mediante providers externos, como Google o GitHub, agregándolas en `src/config/passport.config.js` sin necesidad de modificar `app.js`.

## Endpoints

### Health

#### GET /api/health

Permite verificar que el servidor se encuentra activo.

#### Request

```http
GET /api/health
```

#### Respuesta exitosa — HTTP 200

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
- La contraseña no se incluye en la respuesta.

#### Respuesta exitosa — HTTP 201

```json
{
  "status": "success",
  "message": "Usuario registrado exitosamente",
  "payload": {
    "id": "ID_DEL_USUARIO",
    "first_name": "Juan",
    "last_name": "Perez",
    "email": "juan.prueba@example.com",
    "role": "user"
  }
}
```

#### Respuestas posibles

| Código | Descripción |
|---|---|
| 201 | Usuario registrado correctamente |
| 400 | Datos faltantes o inválidos |
| 409 | El email ya está registrado |
| 500 | Error interno del servidor |

### Login de usuarios

#### POST /api/sessions/login

Permite iniciar sesión con un usuario previamente registrado.

Request:

```json
{
  "email": "juan.prueba@example.com",
  "password": "12345678"
}
```

El sistema busca el usuario por email y compara la contraseña ingresada con el hash almacenado mediante bcrypt.

Si las credenciales son correctas, genera un token JWT con la siguiente información:

- id
- email
- role

El token se firma utilizando `JWT_SECRET` y su tiempo de expiración se configura mediante `JWT_EXPIRES_IN`.

El JWT se almacena en una cookie llamada `currentUser`.

#### Respuesta exitosa — HTTP 200

```json
{
  "status": "success",
  "message": "Login correcto",
  "payload": {
    "id": "ID_DEL_USUARIO",
    "email": "juan.prueba@example.com",
    "role": "user"
  }
}
```

La respuesta también incluye la cookie de autenticación `currentUser`.

#### Configuración de la cookie

| Propiedad | Valor |
|---|---|
| Nombre | currentUser |
| httpOnly | true |
| sameSite | lax |
| maxAge | 3600000 |
| secure | true solamente en producción |

#### Respuesta exitosa — HTTP 200

```json
{
  "status": "success",
  "message": "Inicio de sesión exitoso"
}
```

La respuesta también incluye la cookie de autenticación `currentUser`.

#### Respuestas posibles

| Código | Descripción |
|---|---|
| 200 | Inicio de sesión exitoso |
| 400 | Campos obligatorios faltantes o inválidos |
| 401 | Credenciales inválidas |
| 500 | Error interno del servidor |

Por motivos de seguridad, el sistema devuelve el mismo mensaje cuando el email no existe o la contraseña es incorrecta.

### Usuario autenticado

#### GET /api/sessions/current

Permite obtener los datos del usuario que inició sesión.

Esta ruta está protegida mediante la estrategia `current` de Passport.js, que obtiene el JWT desde la cookie `currentUser`, verifica su firma y expiración y deja los datos del usuario autenticado disponibles en `req.user`.

Para acceder a esta ruta es necesario enviar la cookie obtenida durante el login.

#### Request

```http
GET /api/sessions/current
Cookie: currentUser=<JWT>
```

#### Respuesta exitosa — HTTP 200

```json
{
  "status": "success",
  "data": {
    "id": "ID_DEL_USUARIO",
    "email": "juan.prueba@example.com",
    "role": "user"
  }
}
```

La respuesta también incluye la cookie de autenticación `currentUser`.

#### Respuestas posibles

| Código | Descripción |
|---|---|
| 200 | Usuario autenticado correctamente |
| 401 | No se proporcionó un token, o el token es inválido o expiró |

### Logout

#### POST /api/sessions/logout

Permite cerrar la sesión eliminando la cookie de autenticación `currentUser`.

No requiere enviar datos en el body.

#### Request

```http
POST /api/sessions/logout
Cookie: currentUser=<JWT>
```

#### Respuesta exitosa — HTTP 200

```json
{
  "status": "success",
  "message": "Cierre de sesión exitoso"
}
```

La cookie de autenticación se elimina mediante `clearCookie`.

### Usuarios

#### GET /api/users

Obtiene la lista de usuarios registrados en la plataforma.

No requiere enviar datos en el body.

#### Request

```http
GET /api/users
```

#### Respuesta exitosa — HTTP 200

```json
{
  "data": [
    {
      "_id": "ID_DEL_USUARIO",
      "first_name": "Juan",
      "last_name": "Perez",
      "email": "juan.prueba@example.com",
      "role": "user",
      "createdAt": "2026-12-23T12:00:00.000Z",
      "updatedAt": "2026-12-23T12:00:00.000Z",
      "__v": 0
    }
  ]
}
```

Las contraseñas no se incluyen en los resultados, ya que se excluyen mediante la consulta a MongoDB.

Código de respuesta exitoso: `200`.

### Eventos

#### GET /api/events

Obtiene la lista de eventos almacenados en MongoDB.

No requiere enviar datos en el body.

#### Request

```http
GET /api/events
```

#### Respuesta exitosa — HTTP 200

```json
{
  "data": [
    {
      "_id": "ID_DEL_EVENTO",
      "title": "Concierto de prueba",
      "description": "Evento musical",
      "date": "2026-12-30T20:00:00.000Z",
      "location": "Buenos Aires",
      "__v": 0
    }
  ]
}
```

Código de respuesta exitoso: `200`.

#### POST /api/events

Permite crear un nuevo evento en la plataforma.

Enviar los datos en formato JSON:

#### Request

```json
{
  "title": "Concierto de prueba",
  "description": "Evento musical",
  "date": "2026-12-30T20:00:00.000Z",
  "location": "Buenos Aires"
}
```

#### Campos

| Campo | Tipo | Descripción |
|---|---|---|
| title | String | Título del evento |
| description | String | Descripción del evento |
| date | Date | Fecha y hora del evento |
| location | String | Ubicación del evento |

Todos los campos son obligatorios.

La fecha debe proporcionarse en un formato válido, preferentemente ISO 8601.

#### Respuesta exitosa — HTTP 201

```json
{
  "data": {
    "_id": "ID_DEL_EVENTO",
    "title": "Concierto de prueba",
    "description": "Evento musical",
    "date": "2026-12-30T20:00:00.000Z",
    "location": "Buenos Aires",
    "__v": 0
  }
}
```

#### Respuestas posibles

| Código | Descripción |
|---|---|
| 201 | Evento creado correctamente |
| 400 | Fecha del evento obligatoria |
| 500 | Error interno del servidor |

## Manejo de errores

El proyecto cuenta con middleware para:

- Manejo centralizado de errores.
- Respuesta para rutas inexistentes (`404`).
- Manejo de errores internos del servidor (`500`).
- Verificación de autenticación mediante JWT.
- Rechazo de tokens inválidos o expirados (`401`).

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
- Que el registro de usuarios funcione correctamente, incluyendo la normalización del email, el hash de contraseña, las validaciones y el control de duplicados.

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
| POST | `/api/sessions/login` | Iniciar sesión |
| GET | `/api/sessions/current` | Obtener usuario autenticado |
| POST | `/api/sessions/logout` | Cerrar sesión |
| GET | `/api/users` | Listar usuarios |
| GET | `/api/events` | Listar eventos |
| POST | `/api/events` | Crear evento |

Para las solicitudes que envían datos, utilizar `Body > raw > JSON` en Postman.

### Prueba del flujo de autenticación

1. Registrar un usuario mediante `POST /api/sessions/register`.
2. Iniciar sesión mediante `POST /api/sessions/login`.
3. Verificar que la respuesta incluya la cookie `currentUser`.
4. Acceder a `GET /api/sessions/current` enviando la cookie obtenida durante el login.
5. Comprobar que la respuesta devuelva los datos del usuario autenticado.
6. Intentar acceder a `/api/sessions/current` sin cookie y verificar que responda con HTTP 401.
7. Ejecutar `POST /api/sessions/logout` y comprobar que la cookie sea eliminada.
8. Intentar acceder nuevamente a `/api/sessions/current` después del logout y verificar que responda con HTTP 401.

## Evidencias de funcionamiento

Se incluyen capturas de pantalla realizadas con Postman que permiten verificar el funcionamiento de los endpoints y el cumplimiento de los criterios de aceptación de las entregas.

### Registro de usuarios

#### 1. Registro exitoso con email normalizado

Se verifica que el endpoint responda con HTTP 201, que el email se almacene normalizado y que la respuesta no incluya la contraseña.

![Registro exitoso](evidencias/01-registro-exitoso-con-mail-normalizado.png)

#### 2. Contraseña hasheada

Se verifica en MongoDB que la contraseña se almacena mediante bcrypt y no en texto plano.

![Contraseña hasheada](evidencias/02-password-hasheada.png)

#### 3. Validación de campos obligatorios

Se verifica que el endpoint responda con HTTP 400 cuando faltan campos requeridos.

![Campos faltantes](evidencias/03-campos-faltantes.png)

#### 4. Validación del formato del email

Se verifica que un email con formato inválido sea rechazado con HTTP 400.

![Email inválido](evidencias/04-email-invalido.png)

#### 5. Prevención de registros duplicados

Se verifica que intentar registrar un email existente devuelva HTTP 409.

![Email duplicado](evidencias/05-Registro-con-email-duplicado.png)

### Autenticación con JWT y cookies

#### 6. Login exitoso

Se verifica que el inicio de sesión responda con HTTP 200.

![Login exitoso](evidencias/06-login-exitoso.png)

#### 7. Cookie de autenticación creada

Se verifica la generación de la cookie `currentUser` al iniciar sesión correctamente.

![Cookie creada](evidencias/07-cookie-creada.png)

#### 8. Login con contraseña incorrecta

Se verifica que el sistema responda con HTTP 401 y el mensaje genérico de credenciales inválidas.

![Contraseña incorrecta](evidencias/08-contraseña-incorrecta.png)

#### 9. Login con email no registrado

Se verifica que el sistema responda con HTTP 401 sin revelar si el email existe o no.

![Email no registrado](evidencias/09-mail-no-registrado.png)

#### 10. Validación de contraseña obligatoria

Se verifica que el sistema responda con HTTP 400 cuando no se proporciona la contraseña.

![Campo contraseña vacío](evidencias/10-campo-vacio-contraseña.png)

#### 11. Validación de email obligatorio

Se verifica que el sistema responda con HTTP 400 cuando no se proporciona el email.

![Campo email vacío](evidencias/11-campo-vacio-email.png)

#### 12. Acceso a la ruta protegida con sesión iniciada

Se verifica que `GET /api/sessions/current` responda con HTTP 200 y devuelva los datos del usuario autenticado.

![Current con login](evidencias/12-current-login.png)

#### 13. Acceso a la ruta protegida sin cookie

Se verifica que `GET /api/sessions/current` responda con HTTP 401 cuando no se proporciona una cookie de autenticación.

![Current sin cookie](evidencias/13-current-sin-cookie.png)

#### 14. Logout exitoso

Se verifica que `POST /api/sessions/logout` responda correctamente y elimine la cookie `currentUser`.

![Logout exitoso](evidencias/14-logout-exitoso.png)

#### 15. Acceso con token inválido

Se verifica que el middleware rechace un token JWT inválido y responda con HTTP 401.

![Current con token inválido](evidencias/15-current-token-invalido.png)

Todas las evidencias estan actualizadas a la ultima version del proyecto.