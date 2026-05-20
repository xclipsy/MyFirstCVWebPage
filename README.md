# CV Profesional - Generador Inteligente con Ollama + Llama 3.2

Crea hojas de vida profesionales y refinadas automáticamente usando **Ollama + Llama 3.2** para mejorar descripciones, experiencias y habilidades.

## Caracteristicas

**Refinamiento Automatico con IA**
- Llama 3.2 refina tu descripcion personal, experiencias y educacion
- Las habilidades se organizan profesionalmente
- Todo suena mas profesional sin esfuerzo extra

**Diseno Moderno y Responsivo**
- Plantilla de dos columnas profesional (sidebar azul + contenido blanco)
- Optimizado para pantalla, impresion y descargas
- Diseno limpio y moderno basado en componentes

**Multiples Formatos de Descarga**
- Descargar como PNG (imagen de alta calidad)
- Descargar como PDF
- Imprimir directamente
- Vista en pantalla completa

**Facil de Usar**
- Formulario intuitivo con campos dinamicos
- Soporte para multiples cargos, experiencias y educacion
- Sube tu foto de perfil
- Overlay de carga mientras se genera tu CV

## Requisitos

### Sistema
- **Node.js** 14+ (con npm)
- **Ollama** instalado y corriendo localmente en `127.0.0.1:11434`
- **Llama 3.2** (recomendado) o cualquier modelo de Ollama compatible

### Verificar Ollama
```bash
# Ollama debe estar corriendo
ollama serve

# En otra terminal, verifica los modelos disponibles
ollama list
```

### Instalar el modelo (si no lo tienes)
```bash
ollama pull llama3.2
```

## Instalacion

1. **Navega al proyecto:**
   ```bash
   cd "ruta/al/Project CV"
   ```

2. **Instala dependencias:**
   ```bash
   npm install
   ```

3. **Asegurate que Ollama esta corriendo:**
   ```bash
   ollama serve
   ```

4. **Inicia el servidor:**
   ```bash
   npm start
   ```

5. **Abre en tu navegador:**
   ```
   http://localhost:3001
   ```

## Estructura del Proyecto

```
Project CV/
├── server.js              # Backend Express + Ollama
├── index.html             # Frontend HTML
├── script.js              # Logica de formulario y validacion
├── styles.css             # Estilos del sitio
├── config.js              # Configuracion centralizada
├── package.json           # Dependencias
└── img/                   # Imagenes (backgrounds, etc)
```

## Como Funciona

### 1. Llenas el Formulario
- Informacion personal (nombre, email, telefono)
- Tu descripcion profesional
- Cargos / titulos
- Experiencia laboral
- Educacion
- Habilidades
- Idiomas

### 2. La IA Refina el Contenido (secuencial)
Cuando haces clic en "Generar mi Hoja de Vida con IA":
- Tu descripcion se mejora para sonar mas profesional
- Las experiencias se reescriben con verbos de accion fuertes
- La educacion se formatea como: `[Institucion] · [Titulo] · [Periodo]`
- Las habilidades se organizan y categorizan
- Un overlay de carga muestra el progreso

### 3. Se Genera tu CV
- Se crea un CV hermoso en HTML
- Diseno moderno de dos columnas
- Se abre en una nueva pestana

### 4. Descargas o Imprimes
- PNG (imagen de alta resolucion)
- PDF (documento portable)
- Impresion directa

## Validacion de Datos

El sistema valida automaticamente:
- **Nombre**: Minimo 2 caracteres
- **Apellido**: Minimo 2 caracteres
- **Email**: Formato valido (nombre@dominio.com)
- **Telefono**: Minimo 8 caracteres (opcional)

Validacion tanto en **cliente** (navegador) como en **servidor** (backend).

## Plantilla CV

### Estructura
```
+---------------------------+
|   SIDEBAR (Azul)          |  +------------------+
|  +---------------------+  |  |  Nombre Completo |
|  |   Foto Perfil       |  |  |  Cargo Principal |
|  +---------------------+  |  +------------------+
|                           |
|  Contacto                 |  Perfil Profesional
|  * Email                  |  [Descripcion refinada]
|  * Telefono               |
|  * Ubicacion              |  Experiencia Laboral
|                           |  * Cargo (Empresa)
|  Habilidades              |    Periodo
|  [Skills Tags]            |
|                           |  Educacion
|  Idiomas                  |  * Carrera (Universidad)
|  * Espanol (Nativo)       |    Anio
|  * Ingles (B2)            |
+---------------------------+---------------------+
```

### Estilos
- **Sidebar**: Azul oscuro (#1a2942) con acentos en azul brillante (#3b82f6)
- **Contenido**: Blanco limpio (#ffffff)
- **Tipografia**: Inter (sans-serif moderna)
- **Contraste**: Alto para legibilidad

## Prompts a la IA

El sistema usa prompts optimizados para Llama 3.2:

### Perfil Personal
Reescribe para que sea profesional, impactante y atractivo. Enfatiza logros y valor agregado.

### Experiencia
Mejora con verbos de accion fuertes (Lidere, Implemente, Desarrolle, etc.)

### Educacion
Formatea profesionalmente: [Institucion] · [Titulo] · [Periodo]

### Habilidades
Organiza por categorias (tecnicas, blandas) y capitaliza correctamente.

## Configuracion (server.js)

```javascript
const OLLAMA_HOST = '127.0.0.1';    // Host de Ollama
const OLLAMA_PORT = 11434;           // Puerto de Ollama
const MODEL = 'llama3.2:latest';     // Modelo a usar
const PORT = 3001;                   // Puerto del servidor
```

Si quieres usar otro modelo (tinyllama, mistral, etc.), cambia la variable `MODEL`.

## Solucionar Problemas

### Error: "Ollama no responde"
- Verifica que Ollama esta corriendo: `ollama serve`
- Verifica la URL: `http://127.0.0.1:11434`
- Verifica que el modelo esta instalado: `ollama list`
- Si usas un modelo lento, el timeout es de 5 minutos -- espera

### La IA no refina el contenido
- Usa `llama3.2:latest` o un modelo mas grande
- TinyLlama es muy pequeno para seguir instrucciones complejas

### El CV se ve mal
- Limpia el cache del navegador (Ctrl+Shift+R)
- Prueba en otro navegador
- Revisa la consola (F12 > Console) para errores

### La descarga no funciona
- Habilita ventanas emergentes
- Intenta en Chrome o Firefox
- Revisa la consola para mensajes de error

## API

### POST /api/generate

Genera un CV con IA.

**Request:**
```json
{
  "nombre": "Maria",
  "apellido": "Gonzalez",
  "email": "maria@email.com",
  "telefono": "+57 300 123 4567",
  "ciudad": "Bogota, Colombia",
  "sobreMi": "Profesional con 5 anios de experiencia...",
  "cargos": ["Disenadora UX"],
  "experiencias": ["Google · UX Designer · 2021-2024"],
  "educaciones": ["Universidad Andes · Diseno Grafico · 2016-2020"],
  "habilidades": ["Figma", "Adobe XD", "HTML/CSS"],
  "idiomas": ["Espanol (Nativo)", "Ingles (B2)"],
  "foto": "data:image/png;base64,..."
}
```

**Response:**
```json
{
  "result": "<html>...</html>"
}
```

## Despliegue

Para usar en produccion:

1. **Cambia el HOST de Ollama** si es remoto
2. **Usa un reverse proxy** (nginx/Apache)
3. **Configura HTTPS** con certificados SSL
4. **Usa variables de entorno**:
   ```bash
   OLLAMA_HOST=tu-host.com
   OLLAMA_PORT=11434
   PORT=3001
   ```

## Mejoras Futuras

- [ ] Soporte para multiples plantillas (clasica, moderna, creativa)
- [ ] Exportar a Word (.docx)
- [ ] Selector de idioma (espanol, ingles, portugues)
- [ ] Temas personalizables (colores)
- [ ] Historico de CVs generados
- [ ] Integracion con LinkedIn/GitHub

## Licencia

Proyecto Personal - Uso libre

## Autores

Luis Guerrero <br>
Dylan Castillo

Creado con usando:
- **Express.js** para el backend
- **Ollama + Llama 3.2** para IA
- **HTML/CSS/JavaScript** para el frontend
- **html2canvas** y **jsPDF** para descargas

---

**Listo para generar CVs profesionales con IA!**
