# 📄 CV Profesional - Generador Inteligente con Ollama TinyLlama

Crea hojas de vida profesionales y refinadas automáticamente usando **Ollama TinyLlama** para mejorar descripciones, experiencias y habilidades.

## 🚀 Características

✨ **Refinamiento Automático con IA**
- TinyLlama refina automáticamente tu descripción personal, experiencias y educación
- Las habilidades se organizan profesionalmente
- Todo suena más profesional sin esfuerzo extra

📱 **Diseño Moderno y Responsivo**
- Plantilla de dos columnas profesional (sidebar azul + contenido blanco)
- Optimizado para pantalla, impresión y descargas
- Diseño limpio y moderno basado en componentes

📥 **Múltiples Formatos de Descarga**
- Descargar como PNG (imagen de alta calidad)
- Descargar como PDF
- Imprimir directamente
- Vista en pantalla completa

🎯 **Fácil de Usar**
- Formulario intuitivo con campos dinámicos
- Soporte para múltiples cargos, experiencias y educación
- Sube tu foto de perfil
- Validación en tiempo real

## 📋 Requisitos

### Sistema
- **Node.js** 14+ (con npm)
- **Ollama** instalado y corriendo localmente en `127.0.0.1:11434`
- **TinyLlama** modelo instalado en Ollama

### Verificar Ollama
```bash
# Ollama debe estar corriendo
ollama serve

# En otra terminal, verifica que TinyLlama está disponible
ollama list
# Deberías ver: tinyllama:latest
```

## 🛠️ Instalación

1. **Clona o navega al proyecto:**
   ```bash
   cd "C:\Users\marsh\OneDrive\Documentos\Visual Studio Workshops\OpenCode\Project CV"
   ```

2. **Instala dependencias:**
   ```bash
   npm install
   ```

3. **Asegúrate que Ollama está corriendo:**
   ```bash
   ollama serve
   ```

4. **Inicia el servidor:**
   ```bash
   npm start
   # o
   node server.js
   ```

5. **Abre en tu navegador:**
   ```
   http://localhost:3001
   ```

## 📝 Estructura del Proyecto

```
Project CV/
├── server.js              # Backend Express + Ollama TinyLlama
├── index.html             # Frontend HTML
├── script.js              # Lógica de formulario y validación
├── styles.css             # Estilos del sitio
├── package.json           # Dependencias
└── img/                   # Imágenes (backgrounds, etc)
```

## 🔧 Cómo Funciona

### 1️⃣ Llenas el Formulario
- Información personal (nombre, email, teléfono)
- Tu descripción profesional
- Cargos / títulos
- Experiencia laboral
- Educación
- Habilidades
- Idiomas

### 2️⃣ TinyLlama Refina el Contenido
Cuando haces clic en "Generar mi Hoja de Vida con IA":
- Tu descripción se mejora para sonar más profesional
- Las experiencias se reescriben con verbos de acción fuertes
- La educación se formatea profesionalmente
- Las habilidades se organizan y categorizan

### 3️⃣ Se Genera tu CV
- Se crea un CV hermoso en HTML
- Diseño moderno de dos columnas
- Se abre en una nueva pestaña

### 4️⃣ Descargas o Imprimes
- PNG (imagen de alta resolución)
- PDF (documento portable)
- Impresión directa

## 📊 Validación de Datos

El sistema valida automáticamente:
- **Nombre**: Mínimo 2 caracteres
- **Apellido**: Mínimo 2 caracteres
- **Email**: Formato válido (nombre@dominio.com)
- **Teléfono**: Mínimo 8 caracteres (opcional)

Validación tanto en **cliente** (navegador) como en **servidor** (backend).

## 🎨 Plantilla CV

### Estructura
```
┌─────────────────────────┐
│   SIDEBAR (Azul)        │  ┌──────────────────┐
│  ┌─────────────────┐    │  │  Nombre Completo │
│  │   Foto Perfil   │    │  │  Cargo Principal │
│  └─────────────────┘    │  └──────────────────┘
│                         │
│  Contacto               │  Perfil Profesional
│  • Email                │  [Descripción refinada]
│  • Teléfono             │
│  • Ubicación            │  Experiencia Laboral
│                         │  • Cargo (Empresa)
│  Habilidades            │    Período
│  [Skills Tags]          │
│                         │  Educación
│  Idiomas                │  • Carrera (Universidad)
│  • Español (Nativo)     │    Año
│  • Inglés (B2)          │
└─────────────────────────┘─────────────────────┘
```

### Estilos
- **Sidebar**: Azul oscuro (#1a2942) con acentos en azul brillante (#3b82f6)
- **Contenido**: Blanco limpio (#ffffff)
- **Tipografía**: Inter (sans-serif moderna)
- **Contraste**: Alto para legibilidad

## 🤖 Prompts a TinyLlama

El sistema usa prompts especializados para cada sección:

### Perfil Personal
Reescribe para que sea profesional, impactante y atractivo. Enfatiza logros y valor agregado.

### Experiencia
Mejora con verbos de acción fuertes (Lideré, Implementé, Desarrollé, etc.)

### Educación
Formatea profesionalmente: [Institución] · [Título] · [Período]

### Habilidades
Organiza por categorías (técnicas, blandas) y capitaliza correctamente.

## ⚙️ Configuración (server.js)

```javascript
const OLLAMA_HOST = '127.0.0.1';    // Host de Ollama
const OLLAMA_PORT = 11434;           // Puerto de Ollama
const MODEL = 'tinyllama:latest';    // Modelo a usar
const PORT = 3001;                   // Puerto del servidor
```

## 🐛 Solucionar Problemas

### Error: "Ollama no respondió"
- ✅ Verifica que Ollama está corriendo: `ollama serve`
- ✅ Verifica la URL: `http://127.0.0.1:11434`
- ✅ Verifica que TinyLlama está instalado: `ollama list`

### El CV se ve mal
- ✅ Limpia el caché del navegador (Ctrl+Shift+R)
- ✅ Prueba en otro navegador
- ✅ Revisa la consola (F12 > Console) para errores

### La descarga no funciona
- ✅ Habilita ventanas emergentes
- ✅ Intenta en Chrome o Firefox
- ✅ Revisa la consola para mensajes de error

## 📊 API

### POST /api/generate

Genera un CV con IA.

**Request:**
```json
{
  "nombre": "María",
  "apellido": "González",
  "email": "maria@email.com",
  "telefono": "+57 300 123 4567",
  "ciudad": "Bogotá, Colombia",
  "sobreMi": "Profesional con 5 años de experiencia...",
  "cargos": ["Diseñadora UX"],
  "experiencias": ["Google · UX Designer · 2021–2024"],
  "educaciones": ["Universidad Andes · Diseño Gráfico · 2016–2020"],
  "habilidades": ["Figma", "Adobe XD", "HTML/CSS"],
  "idiomas": ["Español (Nativo)", "Inglés (B2)"],
  "foto": "data:image/png;base64,..."
}
```

**Response:**
```json
{
  "result": "<html>...</html>"
}
```

## 🚀 Despliegue

Para usar en producción:

1. **Cambia el HOST de Ollama** si es remoto
2. **Usa un reverse proxy** (nginx/Apache)
3. **Configura HTTPS** con certificados SSL
4. **Usa variables de entorno**:
   ```bash
   OLLAMA_HOST=tu-host.com
   OLLAMA_PORT=11434
   PORT=3001
   ```

## 📈 Mejoras Futuras

- [ ] Soporte para múltiples plantillas (clásica, moderna, creativa)
- [ ] Exportar a Word (.docx)
- [ ] Selector de idioma (español, inglés, portugués)
- [ ] Temas personalizables (colores)
- [ ] Histórico de CVs generados
- [ ] Integración con LinkedI/GitHub

## 📄 Licencia

Proyecto Personal - Uso libre

## 👨‍💻 Autor

Creado con ❤️ usando:
- **Express.js** para el backend
- **Ollama TinyLlama** para IA
- **HTML/CSS/JavaScript** para el frontend
- **html2canvas** y **jsPDF** para descargas

---

**¡Listo para generar CVs profesionales con IA!** 🎉
