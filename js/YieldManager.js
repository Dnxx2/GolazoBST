/**
 * YieldManager.js
 * Motor de Yield Management, Revenue Management Dinámico y Detección de Huecos
 * sobre Árboles de Intervalos (BST/AVL).
 */

/**
 * Encuentra todos los huecos libres dentro de un rango comercial [openTime, closeTime]
 * realizando un recorrido in-order O(n) del IntervalTree.
 *
 * @param {IntervalTree} tree - Instancia del árbol de intervalos de la cancha
 * @param {number} openTime - Minutos de apertura (ej. 480 = 08:00)
 * @param {number} closeTime - Minutos de cierre (ej. 1380 = 23:00)
 * @param {number} minDuration - Duración mínima aprovechable en minutos (default 60)
 * @returns {Array<{start: number, end: number, duration: number}>}
 */
export function findAvailableGaps(tree, openTime, closeTime, minDuration = 60) {
  const sortedNodes = tree.inOrder();
  const gaps = [];
  let currentPointer = openTime;

  for (const node of sortedNodes) {
    const { low, high } = node.interval;

    // Si la reserva comienza después de nuestro puntero actual
    if (low > currentPointer) {
      const gapDuration = low - currentPointer;
      if (gapDuration >= minDuration) {
        gaps.push({
          start: currentPointer,
          end: low,
          duration: gapDuration
        });
      }
    }

    // El puntero avanza hasta el fin de la reserva más alta procesada
    if (high > currentPointer) {
      currentPointer = high;
    }
  }

  // Comprobar el espacio entre la última reserva y el cierre de la jornada
  if (currentPointer < closeTime) {
    const finalGapDuration = closeTime - currentPointer;
    if (finalGapDuration >= minDuration) {
      gaps.push({
        start: currentPointer,
        end: closeTime,
        duration: finalGapDuration
      });
    }
  }

  return gaps;
}

/**
 * Calcula el porcentaje de descuento y el precio flash en función de la cercanía
 * en el tiempo entre la hora simulada actual y el inicio del hueco disponible.
 *
 * Modelo de decaimiento:
 * - Si tiempo restante > 240 min (4h): Descuento base (10%).
 * - Si tiempo restante entre 240 min y 30 min: Escala lineal de 10% a 50%.
 * - Si tiempo restante <= 30 min: Descuento máximo de liquidación (50%).
 * - Si ya pasó la hora de inicio: null (no hay oferta disponible).
 *
 * @param {{start: number, end: number, duration: number}} gap
 * @param {number} currentSimulatedMinutes - Minutos actuales simulados
 * @param {number} basePricePerHour - Precio normal por hora
 * @returns {{discountPercent: number, baseTotal: number, flashPrice: number, savedAmount: number, minutesUntilStart: number} | null}
 */
export function calculateFlashDiscount(gap, currentSimulatedMinutes, basePricePerHour) {
  // Si el partido ya debió haber comenzado o el hueco inició en el pasado
  if (gap.start <= currentSimulatedMinutes) {
    return null;
  }

  const minutesUntilStart = gap.start - currentSimulatedMinutes;
  const hours = gap.duration / 60;
  const baseTotal = Math.round(basePricePerHour * hours);

  let discountPercent = 10;
  const maxDiscount = 50;
  const baseDiscount = 10;
  const urgentHorizon = 30; // 30 minutos o menos = liquidación
  const calmHorizon = 240;  // 4 horas o más = descuento base

  if (minutesUntilStart <= urgentHorizon) {
    discountPercent = maxDiscount;
  } else if (minutesUntilStart >= calmHorizon) {
    discountPercent = baseDiscount;
  } else {
    // Interpolación lineal entre 240 y 30 minutos
    const ratio = (calmHorizon - minutesUntilStart) / (calmHorizon - urgentHorizon);
    discountPercent = Math.round(baseDiscount + ratio * (maxDiscount - baseDiscount));
  }

  const flashPrice = Math.round(baseTotal * (1 - discountPercent / 100));
  const savedAmount = baseTotal - flashPrice;

  return {
    discountPercent,
    baseTotal,
    flashPrice,
    savedAmount,
    minutesUntilStart
  };
}

/**
 * Crea una oferta flash lista para emitir a la lista de espera / clientes cercanos.
 *
 * @param {string} pitchId
 * @param {string} pitchName
 * @param {{start: number, end: number, duration: number}} gap
 * @param {number} currentSimulatedMinutes
 * @param {number} basePricePerHour
 * @returns {object | null}
 */
export function createFlashDeal(pitchId, pitchName, gap, currentSimulatedMinutes, basePricePerHour) {
  // Si el hueco ya está en curso, se da 15 min de margen para que lleguen los jugadores
  let effectiveStart = gap.start;
  if (gap.start <= currentSimulatedMinutes) {
    effectiveStart = currentSimulatedMinutes + 15;
  }

  const effectiveDuration = gap.end - effectiveStart;
  if (effectiveDuration < 60) {
    return null; // Menos de 1 hora aprovechable
  }

  const effectiveGap = {
    start: effectiveStart,
    end: gap.end,
    duration: effectiveDuration
  };

  const pricing = calculateFlashDiscount(effectiveGap, currentSimulatedMinutes, basePricePerHour);
  if (!pricing) return null;

  return {
    id: `DEAL_${pitchId}_${effectiveStart}_${gap.end}`,
    pitchId,
    pitchName,
    interval: {
      low: effectiveStart,
      high: gap.end
    },
    duration: effectiveDuration,
    ...pricing,
    createdAtMinutes: currentSimulatedMinutes,
    expiresAtMinutes: effectiveStart - 5
  };
}

/**
 * Formatea minutos a cadena HH:MM
 */
export function minutesToString(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
