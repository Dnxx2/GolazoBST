/**
 * test-yield.js
 * Pruebas unitarias para el motor de Yield Management y detección de huecos.
 */

import { IntervalTree } from '../js/IntervalTree.js';
import { findAvailableGaps, calculateFlashDiscount, createFlashDeal } from '../js/YieldManager.js';

console.log('=== TEST SUITE: YIELD MANAGER & GAP DETECTION ===\n');

let failedTests = 0;
function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}`);
    failedTests++;
  }
}

// Escenario 1: Árbol vacío durante la jornada (08:00 a 23:00 / 480 a 1380)
{
  const emptyTree = new IntervalTree();
  const gaps = findAvailableGaps(emptyTree, 480, 1380, 60);
  assert(gaps.length === 1, 'Árbol vacío debe retornar 1 solo hueco abarcando toda la jornada');
  assert(gaps[0].start === 480 && gaps[0].end === 1380, 'Hueco único debe ser [480, 1380]');
  assert(gaps[0].duration === 900, 'Duración total debe ser 900 minutos (15 horas)');
}

// Escenario 2: Árbol con reservas intermedias y extremos
{
  const tree = new IntervalTree();
  // Horario comercial: 480 a 1380 (08:00 a 23:00)
  // Reserva 1: 08:00 a 09:30 (480 a 570)
  tree.insert({ low: 480, high: 570 }, { id: 'M1', title: 'Partido Matutino' });
  // Reserva 2: 12:00 a 13:00 (720 a 780)
  tree.insert({ low: 720, high: 780 }, { id: 'M2', title: 'Mediodía' });
  // Reserva 3: 20:00 a 22:00 (1200 a 1320)
  tree.insert({ low: 1200, high: 1320 }, { id: 'M3', title: 'Liga Nocturna' });

  // Huecos esperados con minDuration = 60:
  // Gap 1: [570, 720] -> 150 min (09:30 a 12:00)
  // Gap 2: [780, 1200] -> 420 min (13:00 a 20:00)
  // Gap 3: [1320, 1380] -> 60 min (22:00 a 23:00)
  const gaps = findAvailableGaps(tree, 480, 1380, 60);
  assert(gaps.length === 3, 'Debe identificar exactamente 3 huecos de al menos 60 minutos');
  assert(gaps[0].start === 570 && gaps[0].end === 720, 'Primer hueco debe ser [570, 720]');
  assert(gaps[1].start === 780 && gaps[1].end === 1200, 'Segundo hueco debe ser [780, 1200]');
  assert(gaps[2].start === 1320 && gaps[2].end === 1380, 'Tercer hueco debe ser [1320, 1380]');
}

// Escenario 3: Filtro de duración mínima (gaps pequeños ignorados)
{
  const tree = new IntervalTree();
  tree.insert({ low: 500, high: 600 });
  tree.insert({ low: 620, high: 700 }); // Dejó solo 20 min libres [600, 620]
  const gaps = findAvailableGaps(tree, 500, 700, 60);
  assert(gaps.length === 0, 'Huecos menores a la duración mínima (60m) deben ser filtrados');
}

// Escenario 4: Descuento Dinámico por Decaimiento Temporal
{
  const gap = { start: 1140, end: 1200, duration: 60 }; // 19:00 a 20:00 (inicio a las 1140)
  const basePrice = 100;

  // A 5 horas del partido (hora actual 14:00 = 840 min, falta 300 min):
  const dealFar = calculateFlashDiscount(gap, 840, basePrice);
  assert(dealFar.discountPercent === 10, 'A más de 4 horas debe aplicar descuento base (10%)');
  assert(dealFar.flashPrice === 90, 'Precio con 10% descuento debe ser $90');

  // A 2 horas del partido (hora actual 17:00 = 1020 min, faltan 120 min):
  const dealMed = calculateFlashDiscount(gap, 1020, basePrice);
  assert(dealMed.discountPercent >= 25 && dealMed.discountPercent <= 35, 'A 2 horas debe aplicar descuento medio (~30%)');

  // A 30 minutos del partido (hora actual 18:30 = 1110 min, faltan 30 min):
  const dealUrgent = calculateFlashDiscount(gap, 1110, basePrice);
  assert(dealUrgent.discountPercent === 50, 'A 30 min debe aplicar descuento máximo de liquidación (50%)');
  assert(dealUrgent.flashPrice === 50, 'Precio con 50% descuento debe ser $50');

  // Pasada la hora de inicio:
  const dealPast = calculateFlashDiscount(gap, 1150, basePrice);
  assert(dealPast === null, 'Hueco cuya hora de inicio ya pasó no debe generar oferta');
}

// Escenario 5: Generación de oferta flash empaquetada
{
  const gap = { start: 1080, end: 1140, duration: 60 }; // 18:00 a 19:00
  const deal = createFlashDeal('PITCH_01', 'Cancha 7 Sintética', gap, 960, 80); // hora simulada 16:00
  assert(deal !== null, 'Debe generar objeto Flash Deal');
  assert(deal.pitchId === 'PITCH_01', 'Debe contener el id de la cancha');
  assert(deal.discountPercent > 0, 'Debe tener descuento positivo');
  assert(deal.flashPrice < 80, 'Precio flash debe ser menor al base');
}

console.log(`\n=== RESULTADOS: ${failedTests === 0 ? 'TODAS LAS PRUEBAS PASARON' : `${failedTests} PRUEBAS FALLARON`} ===`);
process.exit(failedTests === 0 ? 0 : 1);
