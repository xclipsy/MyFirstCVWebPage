// ─── IMAGE COMPARISON SLIDER ───
(function(){
  var container = document.getElementById('imgCompare');
  var beforeLayer = document.getElementById('beforeLayer');
  var handle = document.getElementById('compareHandle');
  if (!container || !beforeLayer || !handle) return;

  var isDragging = false;

  function setPosition(x) {
    var rect = container.getBoundingClientRect();
    var pos = (x - rect.left) / rect.width;
    pos = Math.max(0.02, Math.min(0.98, pos));
    var pct = pos * 100;
    beforeLayer.style.clipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
    handle.style.left = pct + '%';
  }

  function onStart(e) {
    isDragging = true;
    container.classList.add('dragging');
    var clientX = e.type.indexOf('mouse') === 0 ? e.clientX : e.touches[0].clientX;
    setPosition(clientX);
    e.preventDefault();
  }

  function onMove(e) {
    if (!isDragging) return;
    var clientX = e.type.indexOf('mouse') === 0 ? e.clientX : e.touches[0].clientX;
    setPosition(clientX);
    e.preventDefault();
  }

  function onEnd() {
    isDragging = false;
    container.classList.remove('dragging');
  }

  // mouse events
  handle.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);

  // touch events
  handle.addEventListener('touchstart', onStart, { passive: false });
  window.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('touchend', onEnd);

  // click on container to jump
  container.addEventListener('click', function(e) {
    if (e.target === handle || handle.contains(e.target)) return;
    setPosition(e.clientX);
  });
})();

// ─── PAGE CV INFINITE LOOP ───
(function(){
  var tracks = document.querySelectorAll('.page-cv-track');
  tracks.forEach(function(track){
    var clone = track.cloneNode(true);
    track.parentNode.appendChild(clone);
  });
})();

// ─── STICKY CTA ───
(function(){
  const stickyCta = document.getElementById('stickyCta');
  const hero = document.getElementById('hero');
  const formFooter = document.querySelector('.form-footer');
  let ticking = false;
  window.addEventListener('scroll', function(){
    if (!ticking) {
      window.requestAnimationFrame(function(){
        const heroBottom = hero.getBoundingClientRect().bottom;
        let isFooterVisible = false;
        if (formFooter) {
          const rect = formFooter.getBoundingClientRect();
          // Hide CTA slightly before the footer is fully visible to prevent overlap
          isFooterVisible = rect.top < (window.innerHeight - 20);
        }
        stickyCta.classList.toggle('visible', heroBottom < 0 && !isFooterVisible);
        ticking = false;
      });
      ticking = true;
    }
  });
})();

// ─── REVEAL ON SCROLL ───
(function(){
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;
  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(entry, idx){
      if (entry.isIntersecting) {
        entry.target.style.setProperty('--i', idx);
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  reveals.forEach(function(el){ observer.observe(el); });
})();

// ─── DYNAMIC FIELD HELPER FUNCTIONS ───
function updateRemoveButtons(containerId) {
  var container = document.getElementById(containerId);
  if (!container) return;
  var items = container.querySelectorAll('.field-item');
  items.forEach(function(item) {
    var btn = item.querySelector('.btn-remove-field');
    if (btn) {
      if (items.length > 1) {
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
      } else {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
      }
    }
  });
}

function addField(containerId, fieldType, placeholder, rows) {
  var container = document.getElementById(containerId);
  if (!container) return;
  
  var fieldItem = document.createElement('div');
  fieldItem.className = 'field-item';
  
  var field;
  if (fieldType === 'textarea') {
    field = document.createElement('textarea');
    field.rows = rows || 2;
  } else {
    field = document.createElement('input');
    field.type = 'text';
  }
  field.placeholder = placeholder;
  
  var removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'btn-remove-field';
  removeBtn.setAttribute('aria-label', 'Eliminar');
  removeBtn.onclick = function() { removeField(removeBtn); };
  removeBtn.innerHTML = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>';
  
  fieldItem.appendChild(field);
  fieldItem.appendChild(removeBtn);
  container.appendChild(fieldItem);
  
  updateRemoveButtons(containerId);
}

function removeField(btn) {
  var item = btn.closest('.field-item');
  if (!item) return;
  var container = item.parentNode;
  var containerId = container.id;
  item.remove();
  updateRemoveButtons(containerId);
}

// Initialize remove button visibility on load
window.addEventListener('DOMContentLoaded', function() {
  updateRemoveButtons('list-cargo');
  updateRemoveButtons('list-experiencia');
  updateRemoveButtons('list-educacion');
  updateRemoveButtons('list-habilidades');
  updateRemoveButtons('list-idiomas');
});

// ─── PHOTO UPLOAD ───
var profileImageBase64 = '';

function handlePhotoUpload(input) {
  if (input.files && input.files[0]) {
    var file = input.files[0];
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("El archivo es demasiado pesado. El límite es 5MB.");
      input.value = "";
      return;
    }
    
    var reader = new FileReader();
    reader.onload = function(e) {
      profileImageBase64 = e.target.result;
      document.getElementById('profileImage').src = profileImageBase64;
      document.getElementById('photoPreview').style.display = 'flex';
      document.getElementById('photoUploadBtn').style.display = 'none';
    };
    reader.readAsDataURL(file);
  }
}

function removePhoto() {
  profileImageBase64 = '';
  var input = document.getElementById('foto');
  input.value = "";
  document.getElementById('profileImage').src = "";
  document.getElementById('photoPreview').style.display = 'none';
  document.getElementById('photoUploadBtn').style.display = 'flex';
}

function enableApiKeyEdit() {
  var input = document.getElementById('apiKey');
  input.value = ''; // Clear default key
  input.type = 'password';
  input.classList.remove('blurred-key');
  input.removeAttribute('readonly');
  input.focus();
  
  var btn = document.querySelector('.btn-change-key');
  if (btn) btn.style.display = 'none';
  
  var link = document.getElementById('apiLink');
  if (link) link.style.display = 'block';
}

// ─── ESCAPING ───
function escapeHtml(str){
  var d = document.createElement('div');
  d.appendChild(document.createTextNode(str));
  return d.innerHTML;
}

// ─── FORM SUBMIT ───
document.getElementById('cvForm').addEventListener('submit', async function(e){
  e.preventDefault();
  
  var submitBtn = e.target.querySelector('button[type="submit"]');
  var originalBtnHtml = submitBtn.innerHTML;

  // Read AI inputs
  var aiPrompt = document.getElementById('aiPrompt') ? document.getElementById('aiPrompt').value.trim() : '';


  // Read static fields
  var nombre = document.getElementById('nombre').value.trim();
  var apellido = document.getElementById('apellido').value.trim();
  var email = document.getElementById('email').value.trim();
  var telefono = document.getElementById('telefono').value.trim();
  var ciudad = document.getElementById('ciudad').value.trim();
  var sobreMi = document.getElementById('sobre-mi').value.trim();

  // Read dynamic multi-fields
  var cargoElements = document.getElementById('list-cargo').querySelectorAll('input');
  var cargos = Array.from(cargoElements).map(function(el){ return el.value.trim(); }).filter(Boolean);

  var experienciaElements = document.getElementById('list-experiencia').querySelectorAll('input');
  var experiencias = Array.from(experienciaElements).map(function(el){ return el.value.trim(); }).filter(Boolean);

  var educacionElements = document.getElementById('list-educacion').querySelectorAll('input');
  var educaciones = Array.from(educacionElements).map(function(el){ return el.value.trim(); }).filter(Boolean);

  var habilidadesElements = document.getElementById('list-habilidades').querySelectorAll('input');
  var skillsList = [];
  habilidadesElements.forEach(function(el) {
    var val = el.value.trim();
    if (val) {
      val.split(',').forEach(function(s) {
        var trimmed = s.trim();
        if (trimmed) skillsList.push(trimmed);
      });
    }
  });

  var idiomasElements = document.getElementById('list-idiomas').querySelectorAll('input');
  var idiomas = Array.from(idiomasElements).map(function(el){ return el.value.trim(); }).filter(Boolean);

  if (!nombre || !apellido || !email) {
    alert('Por favor completa al menos Nombre, Apellido y Correo Electrónico.');
    return;
  }

  // Build HTML fragments for multi-fields
  var cargoHtml = cargos.map(function(c) {
    return '<div class="cv-title">' + escapeHtml(c) + '</div>';
  }).join('');

  var experienciaHtml = '';
  if (experiencias.length) {
    experienciaHtml = '<div class="section"><h2>Experiencia Laboral</h2>' +
      experiencias.map(function(exp) {
        return '<p style="margin-bottom:0.8rem; white-space:pre-line;">' + escapeHtml(exp) + '</p>';
      }).join('') +
      '</div>';
  }

  var educacionHtml = '';
  if (educaciones.length) {
    educacionHtml = '<div class="section"><h2>Educación</h2>' +
      educaciones.map(function(edu) {
        return '<p style="margin-bottom:0.8rem; white-space:pre-line;">' + escapeHtml(edu) + '</p>';
      }).join('') +
      '</div>';
  }

  var skillsHtml = '';
  if (skillsList.length) {
    skillsHtml = '<div class="section"><h2>Habilidades</h2><div class="skills-tags">' +
      skillsList.map(function(s){ return '<span>' + escapeHtml(s) + '</span>'; }).join('') +
      '</div></div>';
  }

  var idiomasHtml = '';
  if (idiomas.length) {
    idiomasHtml = '<div class="section"><h2>Idiomas</h2>' +
      idiomas.map(function(lang) {
        return '<p style="margin-bottom:0.4rem; white-space:pre-line;">' + escapeHtml(lang) + '</p>';
      }).join('') +
      '</div>';
  }

  // Construir el prompt con todos los datos para Claude
  var promptClaude = "Eres un experto en diseño de hojas de vida. Genera un HTML completo y autocontenido (con <!DOCTYPE html>, <head> con <style> interna y Google Fonts, y <body>) de una hoja de vida profesional visualmente impresionante con los siguientes datos reales:\n\n" +
    "Nombre: " + nombre + " " + apellido + "\n" +
    "Cargo: " + cargos.join(", ") + "\n" +
    "Email: " + email + "\n" +
    "Teléfono: " + telefono + "\n" +
    "Ciudad: " + ciudad + "\n" +
    "Sobre mí: " + sobreMi + "\n" +
    "Experiencia laboral: " + experiencias.join(" | ") + "\n" +
    "Educación: " + educaciones.join(" | ") + "\n" +
    "Habilidades: " + skillsList.join(", ") + "\n" +
    "Idiomas: " + idiomas.join(", ") + "\n" +
    "Estilo de diseño deseado: " + (aiPrompt || "Profesional y moderno, azul y blanco, tipografía elegante") + "\n\n" +
    "IMPORTANTE: Usa TODOS los datos reales. Si hay foto de perfil, pon exactamente el texto PHOTO_PLACEHOLDER como src del img circular en el header. Responde SOLO con el HTML completo, sin markdown ni explicaciones.";

  submitBtn.innerHTML = 'Generando tu hoja de vida con IA... <svg style="display:inline-block; vertical-align:middle; margin-left:8px;" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" stroke-dasharray="16 16" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/></circle></svg>';
  submitBtn.disabled = true;

  var finalHtml = '';

  try {
    var aiResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        messages: [{ role: 'user', content: promptClaude }]
      })
    });

    var data = await aiResponse.json();
    finalHtml = data.content[0].text;
    finalHtml = finalHtml.replace(/```html/g, '').replace(/```/g, '').trim();

    // Inyectar foto real si existe
    if (profileImageBase64) {
      finalHtml = finalHtml.replace('PHOTO_PLACEHOLDER', profileImageBase64);
    }

  } catch (err) {
    alert('Error generando la hoja de vida: ' + err.message);
    submitBtn.innerHTML = originalBtnHtml;
    submitBtn.disabled = false;
    return;
  }

  submitBtn.innerHTML = originalBtnHtml;
  submitBtn.disabled = false;

  var win = window.open('', '_blank');
  if (!win) { alert('Permite ventanas emergentes para ver tu hoja de vida.'); return; }

  win.document.write(finalHtml);
  win.document.close();
});