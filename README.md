# SafeCode Guardian

Plataforma web centralizada para la gestión, sincronización y auditoría inteligente de archivos de código entre entornos locales y servidores remotos, potenciada por LLMs.

## Prerrequisitos
- Node.js (v18+)
- Docker y Docker Compose

## Instrucciones para Ejecutar y Probar (Fase 1)

El proyecto está dividido en un Backend (Node.js/Express) y un Frontend (React/Vite). Para facilitar las pruebas remotas locales, se incluye un contenedor Docker que simula un servidor SFTP remoto.

### 1. Levantar el Servidor Remoto (Docker)
En la raíz del proyecto, ejecuta:
```bash
docker-compose up -d
```
Esto levantará un servidor SFTP en `localhost:2222` con el usuario `foo` y contraseña `pass`.

### 2. Configurar Variables de Entorno del Backend

Antes de iniciar el backend, crea el archivo `backend/.env` con las siguientes variables:

```env
GEMINI_API_KEY=tu_api_key_de_gemini
GEMINI_MODEL=gemini-2.0-flash
PORT=3001
```

| Variable | Descripción | Ejemplo |
|---|---|---|
| `GEMINI_API_KEY` | API Key de Google Gemini (obtenla en [Google AI Studio](https://aistudio.google.com/)) | `AIzaSy...` |
| `GEMINI_MODEL` | Modelo de Gemini a utilizar | `gemini-2.0-flash` |
| `PORT` | Puerto en el que correrá el servidor backend | `3001` |

> **Nota:** El archivo `.env` está incluido en `.gitignore` para evitar exponer credenciales. Nunca lo subas al repositorio.

### 3. Iniciar el Backend
Abre una nueva terminal, ve a la carpeta `backend` y ejecuta:
```bash
cd backend
npm install
npm run dev
```
El servidor backend correrá en el puerto definido en `PORT` (por defecto `3001`).

### 4. Iniciar el Frontend
Abre otra terminal, ve a la carpeta `frontend` y ejecuta:
```bash
cd frontend
npm install
npm run dev
```
La aplicación web estará disponible en `http://localhost:5173`.

### 5. Flujo de Prueba
1. Abre tu navegador en `http://localhost:5173`.
2. En el modal de conexión, completa los datos:
   - **Ruta Base Local:** Ingresa la ruta absoluta de la carpeta `sftp-data` que está en este proyecto. Por ejemplo: `/Users/TU_USUARIO/Developer/.../sftp-data`
   - **Host:** `localhost`
   - **Puerto:** `2222`
   - **Usuario:** `foo`
   - **Contraseña:** `pass`
3. Haz clic en "Conectar y Explorar".
4. Verás dos paneles. En el panel **Local**, selecciona el archivo `local.js`.
5. En el panel **Remoto**, selecciona el archivo `remote.js`.
6. El visor central mostrará las diferencias del código resaltadas en verde (líneas nuevas) y rojo (líneas removidas).
