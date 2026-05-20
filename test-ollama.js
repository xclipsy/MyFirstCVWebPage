#!/usr/bin/env node
/**
 * Test script para verificar Ollama y TinyLlama
 * Uso: node test-ollama.js
 */

const http = require('http');

const OLLAMA_HOST = '127.0.0.1';
const OLLAMA_PORT = 11434;

console.log('🔍 Verificando Ollama...\n');

// Test 1: ¿Ollama está corriendo?
console.log('1️⃣  Verificando conexión a Ollama...');
const checkOllama = http.request(
  {
    hostname: OLLAMA_HOST,
    port: OLLAMA_PORT,
    path: '/api/tags',
    method: 'GET',
  },
  (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      try {
        const models = JSON.parse(data);
        console.log('✅ Ollama está corriendo\n');
        console.log('📦 Modelos disponibles:');
        if (models.models && models.models.length > 0) {
          models.models.forEach((m) => {
            console.log(`   • ${m.name}`);
          });
          
          const hasTinyLlama = models.models.some(m => m.name.includes('tinyllama'));
          if (hasTinyLlama) {
            console.log('\n✅ TinyLlama está instalado\n');
            testTinyLlama();
          } else {
            console.log('\n❌ TinyLlama NO está instalado');
            console.log('   Ejecuta: ollama pull tinyllama\n');
          }
        } else {
          console.log('   (Ninguno)\n');
          console.log('❌ No hay modelos instalados');
          console.log('   Ejecuta: ollama pull tinyllama\n');
        }
      } catch (e) {
        console.log('❌ Error al parsear respuesta\n');
      }
    });
  }
);

checkOllama.on('error', (err) => {
  console.log('❌ Error: Ollama no está corriendo\n');
  console.log('   Abre una terminal y ejecuta: ollama serve\n');
  process.exit(1);
});

checkOllama.setTimeout(5000, () => {
  checkOllama.destroy();
  console.log('❌ Timeout: Ollama no responde\n');
  process.exit(1);
});

checkOllama.end();

// Test 2: Probar TinyLlama
function testTinyLlama() {
  console.log('2️⃣  Probando TinyLlama...');
  const testPrompt = 'Hola, ¿cómo estás? Responde en una línea breve.';
  
  const body = JSON.stringify({
    model: 'tinyllama:latest',
    prompt: testPrompt,
    stream: false,
  });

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
      let data = '';
      const startTime = Date.now();
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        const elapsed = Date.now() - startTime;
        try {
          const result = JSON.parse(data);
          const response = (result.response || '').trim();
          console.log(`✅ TinyLlama responde (${elapsed}ms)\n`);
          console.log(`   Respuesta: "${response}"\n`);
          console.log('✅ ¡TODO está listo! Puedes ejecutar npm start\n');
        } catch (e) {
          console.log(`❌ Error al parsear respuesta\n`);
        }
      });
    }
  );

  req.on('error', (err) => {
    console.log(`❌ Error: ${err.message}\n`);
  });

  req.setTimeout(15000, () => {
    req.destroy();
    console.log('❌ Timeout: TinyLlama tardó demasiado\n');
  });

  req.write(body);
  req.end();
}
