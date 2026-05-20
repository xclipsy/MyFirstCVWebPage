const express = require('express');
const path = require('path');
const http = require('http');

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname)));

const OLLAMA_HOST = '127.0.0.1';
const OLLAMA_PORT = 11434;
const MODEL = 'llama3.2:latest';

// ─── OLLAMA CLIENT (native http, no external deps) ───
function ollamaGenerate(prompt) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ model: MODEL, prompt, stream: false });
    const req = http.request(
      {
        hostname: OLLAMA_HOST,
        port: OLLAMA_PORT,
        path: '/api/generate',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => { raw += chunk; });
        res.on('end', () => {
          try {
            const json = JSON.parse(raw);
            resolve((json.response || '').trim());
          } catch {
            reject(new Error('Respuesta inválida de Ollama'));
          }
        });
      }
    );
    req.on('error', reject);
    req.setTimeout(300000, () => {
      req.destroy();
      reject(new Error('Ollama no responde (timeout 300s). ¿Está corriendo ollama serve?'));
    });
    req.write(body);
    req.end();
  });
}

// ─── CLEAN AI OUTPUT ───
// Strips common LLM preambles and ensures a clean result
function cleanOutput(text, original) {
  if (!text || typeof text !== 'string') return original;

  const preambles = [
    /^(claro[,!]?\s*(aquí['\s]*s?\s*)?[:\-]*\s*)/i,
    /^(por supuesto[!,]?\s*)/i,
    /^(aquí est[á]*[:\s]*)/i,
    /^(versión profesional[:\s]*)/i,
    /^(mejorado[:\s]*)/i,
    /^(reescrito[:\s]*)/i,
    /^(organizado[:\s]*)/i,
    /^(resultados?[:\s]*)/i,
    /^(respuesta[:\s]*)/i,
    // English
    /^(sure[,!]?\s*(here'?s?\s*(the|a|your)?\s*\w*\s*)?[:\-]*\s*)/i,
    /^(of course[!,]?\s*)/i,
    /^(here is[:\s]*)/i,
    /^(here'?s?\s*(the|a|your)[^:\n]*[:\s]*)/i,
    /^(professional (rewrite|version|summary)[:\s]*)/i,
    /^(rewritten[:\s]*)/i,
    /^(formatted (skills|list)[:\s]*)/i,
    /^(result[:\s]*)/i,
    /^(answer[:\s]*)/i,
  ];

  let cleaned = text.trim();
  for (const re of preambles) cleaned = cleaned.replace(re, '').trim();

  // Remove surrounding quotes
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) ||
      (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  // Remove markdown code blocks if present
  cleaned = cleaned.replace(/^```[\w]*\n?/, '').replace(/\n?```$/, '').trim();

  // Sanity checks
  if (cleaned.length < 8 && original.length >= 8) return original;
  if (cleaned.length > original.length * 7) return original;

  return cleaned || original;
}

// ─── REFINE A SINGLE SECTION WITH AI ───
async function refineSection(text, type) {
  if (!text || text.trim().length < 6) return text;

  const prompts = {
    summary:
      `Reescribe este perfil profesional para que suene más profesional y atractivo para reclutadores. ` +
      `Mantén el mismo idioma. Enfatiza logros y habilidades. Sé conciso. Devuelve SOLO el texto mejorado.\n\n` +
      `Perfil: ${text}\n\nReescrito:`,

    experience:
      `Reescribe esta experiencia laboral para que suene profesional y orientada a logros. ` +
      `Usa verbos de acción fuertes. Mantén el mismo idioma. Devuelve SOLO la línea reescrita.\n\n` +
      `Experiencia: ${text}\n\nReescrita:`,

    education:
      `Formatea esta entrada educativa como: [Institución] · [Título] · [Período]. ` +
      `Ejemplo: "Universidad de los Andes · Diseño Gráfico · 2016–2020". Devuelve SOLO la entrada formateada.\n\n` +
      `Entrada: ${text}\n\nFormateada:`,

    skills:
      `Organiza estas habilidades profesionalmente. Agrúpalas por categorías si es posible. ` +
      `Devuelve SOLO la lista separada por comas.\n\n` +
      `Habilidades: ${text}\n\nOrganizadas:`,
  };

  try {
    const raw = await ollamaGenerate(prompts[type] || prompts.summary);
    return cleanOutput(raw, text);
  } catch (err) {
    console.warn(`[AI] Refinement skipped (${type}): ${err.message}`);
    return text;
  }
}

// ─── REFINE ALL CV SECTIONS SEQUENTIALLY ───
async function refineAllContent(data) {
  const { sobreMi, experiencias, educaciones, habilidades } = data;

  const refined = { ...data };
  const expRefined = [...(data.experiencias || [])];
  const eduRefined = [...(data.educaciones || [])];

  console.log(`[AI] Refinando secciones con ${MODEL}...`);

  if (sobreMi) {
    const val = await refineSection(sobreMi, 'summary');
    if (val) refined.sobreMi = val;
  }

  for (let i = 0; i < (experiencias || []).length && i < 5; i++) {
    const e = experiencias[i];
    if (e && e.trim()) {
      const val = await refineSection(e, 'experience');
      if (val) expRefined[i] = val;
    }
  }

  for (let i = 0; i < (educaciones || []).length && i < 5; i++) {
    const e = educaciones[i];
    if (e && e.trim()) {
      const val = await refineSection(e, 'education');
      if (val) eduRefined[i] = val;
    }
  }

  if (habilidades && habilidades.length) {
    const val = await refineSection(habilidades.join(', '), 'skills');
    if (val) refined.habilidades = val.split(',').map((s) => s.trim()).filter(Boolean);
  }

  refined.experiencias = expRefined;
  refined.educaciones = eduRefined;
  return refined;
}

// ─── HTML ESCAPE ───
function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── VALIDATORS ───
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  return phone.length >= 8;
}

function validateName(name) {
  return name.trim().length >= 2;
}

// ─── PARSE EXPERIENCE / EDUCATION LINE ───
// Flexible parser: "Empresa – Cargo – 2020–2024" or "Empresa · Cargo · Period"
function parseLine(line) {
  const parts = line.split(/\s*[–\-·|\/]\s*/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) return { a: parts[0], b: parts[1], c: parts.slice(2).join(' · ') };
  if (parts.length === 2) return { a: parts[0], b: parts[1], c: '' };
  return { a: line, b: '', c: '' };
}

// ─── PROFESSIONAL TWO-COLUMN CV TEMPLATE (MODERN) ───
function generateCVHTML(data) {
  const {
    nombre, apellido, email, telefono, ciudad,
    sobreMi, cargos, experiencias, educaciones, habilidades, idiomas, foto,
  } = data;

  const fullName = `${nombre} ${apellido}`.trim();
  const titleStr = (cargos || []).filter(Boolean).join(' · ');

  const photoHtml = foto
    ? `<div class="photo-wrap"><img src="${foto}" alt="${esc(fullName)}" /></div>`
    : '';

  const contactHtml = [
    email    ? `<div class="contact-row"><svg viewBox="0 0 24 24" width="14" height="14"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/></svg><span>${esc(email)}</span></div>` : '',
    telefono ? `<div class="contact-row"><svg viewBox="0 0 24 24" width="14" height="14"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8 19.79 19.79 0 01.02 2.18 2 2 0 012 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14v2.92z"/></svg><span>${esc(telefono)}</span></div>` : '',
    ciudad   ? `<div class="contact-row"><svg viewBox="0 0 24 24" width="14" height="14"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg><span>${esc(ciudad)}</span></div>` : '',
  ].filter(Boolean).join('');

  const skillsHtml = (habilidades || []).filter(Boolean)
    .map((s) => `<span class="skill-tag">${esc(s)}</span>`).join('');

  const langsHtml = (idiomas || []).filter(Boolean)
    .map((l) => `<div class="lang-row"><span class="lang-dot"></span><span>${esc(l)}</span></div>`).join('');

  const expHtml = (experiencias || []).filter(Boolean).map((entry) => {
    const { a, b, c } = parseLine(entry);
    return `<div class="cv-entry">
      <div class="entry-header">
        <div class="entry-title">${esc(b || a)}</div>
        ${c ? `<div class="entry-meta">${esc(c)}</div>` : ''}
      </div>
      ${b ? `<div class="entry-company">${esc(a)}</div>` : ''}
    </div>`;
  }).join('');

  const eduHtml = (educaciones || []).filter(Boolean).map((entry) => {
    const { a, b, c } = parseLine(entry);
    return `<div class="cv-entry">
      <div class="entry-header">
        <div class="entry-title">${esc(b || a)}</div>
        ${c ? `<div class="entry-meta">${esc(c)}</div>` : ''}
      </div>
      ${b ? `<div class="entry-company">${esc(a)}</div>` : ''}
    </div>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(fullName)} — Hoja de Vida Profesional</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { 
    margin: 0; 
    padding: 0; 
    box-sizing: border-box; 
  }

  :root {
    --sidebar-bg: #1a2942;
    --sidebar-light: #cbd5e1;
    --accent: #3b82f6;
    --accent-light: rgba(59, 130, 246, 0.12);
    --bg-main: #ffffff;
    --text-dark: #0f172a;
    --text-muted: #64748b;
    --divider: #e2e8f0;
    --sidebar-width: 280px;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    color: var(--text-dark);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  /* ══ CV CONTAINER ══ */
  .cv {
    display: grid;
    grid-template-columns: var(--sidebar-width) 1fr;
    max-width: 1000px;
    margin: 0 auto;
    min-height: 100vh;
    box-shadow: 0 0 40px rgba(0, 0, 0, 0.08);
    background: var(--bg-main);
  }

  /* ══ SIDEBAR SECTION ══ */
  .sidebar {
    background: var(--sidebar-bg);
    color: var(--sidebar-light);
    padding: 48px 32px;
    display: flex;
    flex-direction: column;
    gap: 32px;
    overflow-y: auto;
  }

  .photo-wrap {
    display: flex;
    justify-content: center;
    margin-bottom: 8px;
  }

  .photo-wrap img {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    object-fit: cover;
    border: 4px solid var(--accent);
    box-shadow: 0 0 0 8px rgba(59, 130, 246, 0.15);
  }

  .sidebar-section-title {
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 14px;
    padding-bottom: 8px;
    border-bottom: 1.5px solid rgba(59, 130, 246, 0.25);
  }

  .contact-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 0.8rem;
    margin-bottom: 10px;
    line-height: 1.5;
    word-wrap: break-word;
  }

  .contact-row svg {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    stroke: var(--accent);
    fill: none;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    margin-top: 2px;
  }

  .skills-container {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .skill-tag {
    background: rgba(59, 130, 246, 0.18);
    color: #93c5fd;
    border: 1px solid rgba(59, 130, 246, 0.28);
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 0.7rem;
    font-weight: 500;
    display: inline-block;
  }

  .lang-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.8rem;
    color: var(--sidebar-light);
    margin-bottom: 6px;
  }

  .lang-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent);
    flex-shrink: 0;
  }

  /* ══ MAIN CONTENT SECTION ══ */
  .main-content {
    background: var(--bg-main);
    padding: 48px 44px;
    display: flex;
    flex-direction: column;
    gap: 32px;
  }

  .cv-header {
    border-bottom: 2px solid var(--divider);
    padding-bottom: 24px;
  }

  .cv-header h1 {
    font-size: 2.2rem;
    font-weight: 800;
    color: var(--text-dark);
    letter-spacing: -0.025em;
    line-height: 1.1;
    margin-bottom: 6px;
  }

  .cv-header .cv-title {
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--accent);
    letter-spacing: 0.015em;
  }

  .cv-section {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .section-heading {
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--accent);
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 4px;
  }

  .section-heading::after {
    content: '';
    flex: 1;
    height: 1.5px;
    background: var(--divider);
  }

  .about-text {
    font-size: 0.9rem;
    color: var(--text-muted);
    line-height: 1.8;
    letter-spacing: 0.01em;
  }

  .cv-entry {
    padding-bottom: 16px;
    margin-bottom: 16px;
    border-bottom: 1px dashed var(--divider);
  }

  .cv-entry:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
  }

  .entry-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 4px;
  }

  .entry-title {
    font-size: 0.92rem;
    font-weight: 600;
    color: var(--text-dark);
  }

  .entry-meta {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--accent);
    background: var(--accent-light);
    padding: 2px 8px;
    border-radius: 4px;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .entry-company {
    font-size: 0.78rem;
    color: var(--text-muted);
    margin-top: 2px;
  }

  /* ══ PRINT STYLES ══ */
  @media print {
    body { 
      background: white; 
    }
    .cv { 
      box-shadow: none; 
      max-width: 100%; 
    }
    .main-content { 
      padding: 40px 36px; 
    }
    .sidebar { 
      padding: 40px 28px; 
    }
  }

  /* ══ RESPONSIVE ══ */
  @media (max-width: 768px) {
    .cv { 
      grid-template-columns: 1fr; 
    }
    .sidebar { 
      padding: 32px 24px; 
      gap: 24px; 
    }
    .main-content { 
      padding: 32px 24px; 
      gap: 24px; 
    }
    .cv-header h1 { 
      font-size: 1.6rem; 
    }
    .entry-header {
      flex-direction: column;
      align-items: flex-start;
    }
  }
</style>
</head>
<body>
<div class="cv">

  <!-- SIDEBAR -->
  <aside class="sidebar">
    ${photoHtml}

    <div>
      <div class="sidebar-section-title">Contacto</div>
      ${contactHtml}
    </div>

    ${skillsHtml ? `<div>
      <div class="sidebar-section-title">Habilidades</div>
      <div class="skills-container">${skillsHtml}</div>
    </div>` : ''}

    ${langsHtml ? `<div>
      <div class="sidebar-section-title">Idiomas</div>
      ${langsHtml}
    </div>` : ''}
  </aside>

  <!-- MAIN CONTENT -->
  <main class="main-content">
    <header class="cv-header">
      <h1>${esc(fullName)}</h1>
      ${titleStr ? `<div class="cv-title">${esc(titleStr)}</div>` : ''}
    </header>

    ${sobreMi ? `<section class="cv-section">
      <div class="section-heading">Perfil Profesional</div>
      <p class="about-text">${esc(sobreMi)}</p>
    </section>` : ''}

    ${expHtml ? `<section class="cv-section">
      <div class="section-heading">Experiencia Laboral</div>
      ${expHtml}
    </section>` : ''}

    ${eduHtml ? `<section class="cv-section">
      <div class="section-heading">Educación</div>
      ${eduHtml}
    </section>` : ''}
  </main>

</div>
</body>
</html>`;
}

// ─── API ROUTE ───
app.post('/api/generate', async (req, res) => {
  try {
    const data = req.body;
    
    console.log('[API] Solicitud recibida');
    console.log('[DATA] Nombre:', data.nombre);
    console.log('[DATA] Apellido:', data.apellido);
    console.log('[DATA] Email:', data.email);
    console.log('[DATA] Teléfono:', data.telefono);
    console.log('[DATA] Cargos:', data.cargos);
    console.log('[DATA] Idiomas:', data.idiomas);
    
    // Validación exhaustiva
    if (!data.nombre || !validateName(data.nombre)) {
      return res.status(400).json({ error: 'Nombre inválido o vacío.' });
    }
    if (!data.apellido || !validateName(data.apellido)) {
      return res.status(400).json({ error: 'Apellido inválido o vacío.' });
    }
    if (!data.email || !validateEmail(data.email)) {
      return res.status(400).json({ error: 'Correo electrónico inválido.' });
    }
    if (data.telefono && !validatePhone(data.telefono)) {
      return res.status(400).json({ error: 'Teléfono inválido (mínimo 8 caracteres).' });
    }

    console.log(`\n[CV] Nueva solicitud: ${data.nombre} ${data.apellido} (${data.email})`);
    console.log('[CV] Iniciando refinamiento con IA...');
    
    const refined = await refineAllContent(data);
    
    console.log('[CV] Contenido refinado. Generando HTML...');
    const html = generateCVHTML(refined);
    
    console.log('[CV] ✅ CV generado exitosamente');
    res.json({ result: html });

  } catch (err) {
    console.error('[CV] ❌ Error:', err.message);
    console.error('[CV] Stack:', err.stack);
    res.status(500).json({ error: err.message });
  }
});

process.on('unhandledRejection', (err) => {
  console.error('[SERVER] Unhandled Rejection:', err?.message || err);
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n✅  Servidor CV con IA corriendo en http://localhost:${PORT}`);
  console.log(`   Modelo: ${MODEL}  |  Ollama: ${OLLAMA_HOST}:${OLLAMA_PORT}\n`);
});
