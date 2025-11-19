#!/usr/bin/env node

import fs from 'fs';

// Leer los dos archivos
const file1 = process.argv[2];
const file2 = process.argv[3];

if (!file1 || !file2) {
  console.error('Usage: node compare_manifests.js <file1.json> <file2.json>');
  process.exit(1);
}

try {
  const data1 = JSON.parse(fs.readFileSync(file1, 'utf8'));
  const data2 = JSON.parse(fs.readFileSync(file2, 'utf8'));

  // Extraer items de cada archivo
  const getItems = (obj) => {
    // Puede estar en diferentes ubicaciones según la estructura
    if (obj.items) return obj.items;
    if (obj.data) return Array.isArray(obj.data) ? obj.data : [obj.data];
    if (Array.isArray(obj)) return obj;
    return [];
  };

  const items1 = getItems(data1);
  const items2 = getItems(data2);

  console.log(`\n📊 Comparación de manifiestos:`);
  console.log(`Archivo 1: ${file1}`);
  console.log(`Archivo 2: ${file2}`);
  console.log(`\nTotal items en archivo 1: ${items1.length}`);
  console.log(`Total items en archivo 2: ${items2.length}\n`);

  // Crear un mapa de items por URL o algún identificador único
  const normalizeItem = (item) => {
    const url = item.url || item.metadata?.url || item.source || JSON.stringify(item);
    const title = item.title || item.metadata?.title || '';
    return { url, title, original: item };
  };

  const map1 = new Map();
  items1.forEach((item, idx) => {
    const normalized = normalizeItem(item);
    map1.set(normalized.url, { ...normalized, index: idx });
  });

  const map2 = new Map();
  items2.forEach((item, idx) => {
    const normalized = normalizeItem(item);
    map2.set(normalized.url, { ...normalized, index: idx });
  });

  // Encontrar items que están en archivo 1 pero no en archivo 2
  const onlyInFile1 = [];
  const onlyInFile2 = [];

  map1.forEach((item, url) => {
    if (!map2.has(url)) {
      onlyInFile1.push(item);
    }
  });

  map2.forEach((item, url) => {
    if (!map1.has(url)) {
      onlyInFile2.push(item);
    }
  });

  console.log('═══════════════════════════════════════════════════════════');
  console.log(`📄 Items solo en archivo 1 (${onlyInFile1.length}):`);
  console.log('═══════════════════════════════════════════════════════════');
  onlyInFile1.forEach((item, idx) => {
    console.log(`${idx + 1}. ${item.url}`);
    if (item.title) console.log(`   Título: ${item.title}`);
    console.log(`   Índice: ${item.index}`);
  });

  console.log('\n');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`📄 Items solo en archivo 2 (${onlyInFile2.length}):`);
  console.log('═══════════════════════════════════════════════════════════');
  onlyInFile2.forEach((item, idx) => {
    console.log(`${idx + 1}. ${item.url}`);
    if (item.title) console.log(`   Título: ${item.title}`);
    console.log(`   Índice: ${item.index}`);
  });

  console.log('\n');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('📈 Resumen:');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`Items solo en archivo 1: ${onlyInFile1.length}`);
  console.log(`Items solo en archivo 2: ${onlyInFile2.length}`);
  console.log(`Items comunes: ${items1.length - onlyInFile1.length}`);
  console.log('\n');

} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}

