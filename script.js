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

// ─── ESCAPING ───
function escapeHtml(str){
  var d = document.createElement('div');
  d.appendChild(document.createTextNode(str));
  return d.innerHTML;
}

// ─── VALIDATION FUNCTIONS ───
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  return phone.length === 0 || phone.length >= 8;
}

function validateName(name) {
  return name.trim().length >= 2;
}

// ─── LOADING OVERLAY ───
function showLoading() {
  var overlay = document.createElement('div');
  overlay.id = 'loadingOverlay';
  overlay.className = 'loading-overlay';
  overlay.innerHTML =
    '<div class="loading-box">' +
    '<div class="loading-spinner"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#2563eb" stroke-width="2"><circle cx="12" cy="12" r="10" stroke-dasharray="31.4 31.4" stroke-linecap="round"/></svg></div>' +
    '<p class="loading-title">Generando tu hoja de vida</p>' +
    '<p class="loading-sub">TinyLlama está refinando tu contenido profesional...</p>' +
    '</div>';
  document.body.appendChild(overlay);
  // Force reflow then add visible class for transition
  overlay.offsetHeight;
  overlay.classList.add('visible');
}

function hideLoading() {
  var overlay = document.getElementById('loadingOverlay');
  if (overlay) {
    overlay.classList.remove('visible');
    setTimeout(function() { overlay.remove(); }, 400);
  }
}

// ─── FORM SUBMIT ───
document.getElementById('cvForm').addEventListener('submit', async function(e){
  e.preventDefault();

  var submitBtn = e.target.querySelector('button[type="submit"]');
  var originalBtnHtml = submitBtn.innerHTML;

  // Read static fields
  var nombre = document.getElementById('nombre').value.trim();
  var apellido = document.getElementById('apellido').value.trim();
  var email = document.getElementById('email').value.trim();
  var telefono = document.getElementById('telefono').value.trim();
  var ciudad = document.getElementById('ciudad').value.trim();
  var sobreMi = document.getElementById('sobre-mi').value.trim();

  // ─── CLIENT-SIDE VALIDATION ───
  if (!validateName(nombre)) {
    alert('Por favor ingresa un nombre válido (mínimo 2 caracteres).');
    return;
  }
  if (!validateName(apellido)) {
    alert('Por favor ingresa un apellido válido (mínimo 2 caracteres).');
    return;
  }
  if (!validateEmail(email)) {
    alert('Por favor ingresa un correo electrónico válido.');
    return;
  }
  if (!validatePhone(telefono)) {
    alert('Teléfono inválido (mínimo 8 caracteres si lo proporcionas).');
    return;
  }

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

  showLoading();

  submitBtn.disabled = true;

  var finalHtml = '';

  try {
    var apiResponse = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: nombre,
        apellido: apellido,
        email: email,
        telefono: telefono,
        ciudad: ciudad,
        sobreMi: sobreMi,
        cargos: cargos,
        experiencias: experiencias,
        educaciones: educaciones,
        habilidades: skillsList,
        idiomas: idiomas,
        foto: profileImageBase64 || ''
      })
    });

    if (!apiResponse.ok) {
      var errText = await apiResponse.text().catch(function() { return 'Error desconocido del servidor'; });
      throw new Error(errText || 'Error del servidor (HTTP ' + apiResponse.status + ')');
    }

    var data = await apiResponse.json();
    if (data.error) throw new Error(data.error);
    finalHtml = data.result;

  } catch (err) {
    hideLoading();
    alert('❌ Error generando la hoja de vida: ' + err.message);
    submitBtn.innerHTML = originalBtnHtml;
    submitBtn.disabled = false;
    return;
  }

  hideLoading();
  submitBtn.innerHTML = originalBtnHtml;
  submitBtn.disabled = false;

  var win = window.open('', '_blank');
  if (!win) { alert('Por favor habilita las ventanas emergentes para ver tu hoja de vida.'); return; }

  // Inject download and print toolbar
  var downloadBar = `
    <div id="cv-download-bar" style="position:fixed;top:0;left:0;right:0;z-index:9999;background:linear-gradient(to right, #1a2942, #1f3a5f);padding:14px 24px;display:flex;align-items:center;gap:12px;box-shadow:0 4px 20px rgba(0,0,0,0.15);font-family:'Inter',sans-serif;">
      <span style="color:#fff;font-size:13px;font-weight:500;flex:1;">✅ Tu CV está listo para descargar</span>
      <button onclick="descargarImagen()" style="background:#3b82f6;color:#fff;border:none;padding:8px 16px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;transition:all 0.2s;">⬇ PNG</button>
      <button onclick="descargarPDF()" style="background:#10b981;color:#fff;border:none;padding:8px 16px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;transition:all 0.2s;">📄 PDF</button>
      <button onclick="window.print()" style="background:#6b7280;color:#fff;border:none;padding:8px 16px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;transition:all 0.2s;">🖨 Imprimir</button>
    </div>
    <div style="height:60px;"></div>
    <style>
      @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    </style>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"><\/script>
    <script>
      function getCVElement() {
        return document.querySelector('.cv') || document.body;
      }

      function descargarImagen() {
        var bar = document.getElementById('cv-download-bar');
        bar.style.display = 'none';
        html2canvas(getCVElement(), { scale: 2, useCORS: true, backgroundColor: '#ffffff' }).then(function(canvas) {
          bar.style.display = 'flex';
          var link = document.createElement('a');
          link.download = 'hoja-de-vida.png';
          link.href = canvas.toDataURL('image/png');
          link.click();
        }).catch(function(err) {
          bar.style.display = 'flex';
          alert('Error descargando imagen: ' + err.message);
        });
      }

      function descargarPDF() {
        var bar = document.getElementById('cv-download-bar');
        bar.style.display = 'none';
        html2canvas(getCVElement(), { scale: 2, useCORS: true, backgroundColor: '#ffffff' }).then(function(canvas) {
          bar.style.display = 'flex';
          var imgData = canvas.toDataURL('image/png');
          var { jsPDF } = window.jspdf;
          var pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [canvas.width / 2, canvas.height / 2] });
          pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
          pdf.save('hoja-de-vida.pdf');
        }).catch(function(err) {
          bar.style.display = 'flex';
          alert('Error descargando PDF: ' + err.message);
        });
      }
    <\/script>
  `;

  // Insert toolbar right after <body>
  finalHtml = finalHtml.replace(/<body[^>]*>/, function(match) {
    return match + downloadBar;
  });

  win.document.write(finalHtml);
  win.document.close();
});