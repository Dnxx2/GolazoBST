/**
 * FutbolApp.js
 * Controlador Central y Motor de Reservas & Yield Management para Canchas de Fútbol.
 */

import { IntervalTree } from './IntervalTree.js';
import { PITCHES_CONFIG, INITIAL_BOOKINGS, NEARBY_PLAYERS } from './FutbolData.js';
import { findAvailableGaps, createFlashDeal, minutesToString } from './YieldManager.js';

export class FutbolApp {
  constructor() {
    this.simulatedMinutes = 960; // 16:00 por defecto (ideal para ver ofertas de la tarde/noche)
    this.pitches = new Map();
    this.activeFlashDeals = [];
    this.listeners = [];
    this.recoveredRevenue = 0;
    this.recoveredBookingsCount = 0;
    this.players = [...NEARBY_PLAYERS];

    this._initializePitches();
  }

  _initializePitches() {
    for (const config of PITCHES_CONFIG) {
      this.pitches.set(config.id, {
        config,
        tree: new IntervalTree(),
        bookings: []
      });
    }

    // Cargar reservas iniciales en sus respectivos árboles de intervalos
    for (const b of INITIAL_BOOKINGS) {
      const pitch = this.pitches.get(b.pitchId);
      if (pitch) {
        pitch.tree.insert({ low: b.low, high: b.high }, b);
        pitch.bookings.push(b);
      }
    }

    this.refreshFlashDeals();
  }

  /**
   * Suscribirse a cambios de estado para actualizar la UI reactivamente
   */
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  _notify() {
    const state = this.getState();
    for (const cb of this.listeners) {
      try {
        cb(state);
      } catch (err) {
        console.error('Error en listener de FutbolApp:', err);
      }
    }
  }

  /**
   * Actualiza el reloj de simulación del día (ej. para ver evolucionar los precios dinámicos)
   */
  setSimulatedTime(minutes) {
    this.simulatedMinutes = Math.max(480, Math.min(1380, Number(minutes)));
    this.refreshFlashDeals();
    this._notify();
  }

  /**
   * Valida y agenda una reserva usando el Árbol de Intervalos en O(log n).
   */
  bookSlot(pitchId, interval, clientData = {}) {
    const pitch = this.pitches.get(pitchId);
    if (!pitch) {
      return { success: false, reason: 'PITCH_NOT_FOUND', message: 'Cancha no encontrada.' };
    }

    const { low, high } = interval;
    if (low >= high) {
      return { success: false, reason: 'INVALID_INTERVAL', message: 'La hora de inicio debe ser anterior al fin.' };
    }

    // 1. VALIDACIÓN EN MICROSEGUNDOS MEDIANTE INTERVAL TREE (O(log n))
    const startTimePerf = performance.now();
    const conflict = pitch.tree.searchOverlap({ low, high });
    const elapsedMicroseconds = ((performance.now() - startTimePerf) * 1000).toFixed(2);

    if (conflict) {
      return {
        success: false,
        reason: 'OVERLAP_CONFLICT',
        message: `¡Conflicto de horario! Choca con: "${conflict.data.title}" (${minutesToString(conflict.interval.low)} - ${minutesToString(conflict.interval.high)}).`,
        conflictNode: conflict,
        elapsedMicroseconds
      };
    }

    // 2. INSERCIÓN EN EL ÁRBOL EN O(log n)
    const bookingId = clientData.id || `BK_USR_${Date.now().toString(36)}`;
    const durationHours = (high - low) / 60;
    const pricePaid = clientData.pricePaid !== undefined
      ? clientData.pricePaid
      : Math.round(pitch.config.basePricePerHour * durationHours);

    const newBooking = {
      id: bookingId,
      pitchId,
      title: clientData.title || 'Reserva Directa',
      organizer: clientData.organizer || 'Cliente Particular',
      contact: clientData.contact || '55-0000-0000',
      low,
      high,
      pricePaid,
      status: 'CONFIRMED',
      isFlashDeal: Boolean(clientData.isFlashDeal),
      savedAmount: clientData.savedAmount || 0,
      createdAtMinutes: this.simulatedMinutes
    };

    pitch.tree.insert({ low, high }, newBooking);
    pitch.bookings.push(newBooking);

    if (newBooking.isFlashDeal) {
      this.recoveredRevenue += newBooking.pricePaid;
      this.recoveredBookingsCount++;
    }

    this.refreshFlashDeals();
    this._notify();

    return {
      success: true,
      booking: newBooking,
      elapsedMicroseconds,
      message: `Reserva confirmada en ${elapsedMicroseconds} µs mediante Árbol de Intervalos AVL.`
    };
  }

  /**
   * Cancela una reserva existente: elimina el nodo en O(log n)
   * y calcula inmediatamente el nuevo hueco para disparar la oferta flash.
   */
  cancelBooking(pitchId, bookingId) {
    const pitch = this.pitches.get(pitchId);
    if (!pitch) return { success: false, message: 'Cancha no encontrada.' };

    const bookingIndex = pitch.bookings.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) return { success: false, message: 'Reserva no encontrada.' };

    const cancelled = pitch.bookings[bookingIndex];

    // Eliminación en el Árbol de Intervalos (O(log n))
    pitch.tree.delete(bookingId);
    pitch.bookings.splice(bookingIndex, 1);

    // Recalcular gaps y ofertas flash inmediatamente
    this.refreshFlashDeals();

    // Encontrar la oferta que cubre el slot cancelado
    const createdDeal = this.activeFlashDeals.find(
      d => d.pitchId === pitchId && d.interval.low <= cancelled.low && d.interval.high >= cancelled.high
    );

    this._notify();

    return {
      success: true,
      cancelled,
      dealTriggered: createdDeal || null,
      message: `Reserva "${cancelled.title}" cancelada. El hueco [${minutesToString(cancelled.low)} - ${minutesToString(cancelled.high)}] se transformó en oferta flash.`
    };
  }

  /**
   * Reclama una oferta flash desde la vista del jugador
   */
  claimFlashDeal(dealId, player) {
    const deal = this.activeFlashDeals.find(d => d.id === dealId);
    if (!deal) {
      return { success: false, message: 'La oferta flash ya expiró o fue tomada por otro usuario.' };
    }

    const result = this.bookSlot(deal.pitchId, deal.interval, {
      title: `Reta Flash: ${player.team || player.name}`,
      organizer: player.name,
      contact: player.phone,
      pricePaid: deal.flashPrice,
      isFlashDeal: true,
      savedAmount: deal.savedAmount
    });

    if (result.success) {
      // Remover oferta activa
      this.activeFlashDeals = this.activeFlashDeals.filter(d => d.id !== dealId);
      this._notify();
    }

    return result;
  }

  /**
   * Recalcula todos los huecos libres y genera las ofertas flash vigentes
   */
  refreshFlashDeals() {
    const deals = [];

    for (const [pitchId, pitch] of this.pitches.entries()) {
      const gaps = findAvailableGaps(pitch.tree, pitch.config.openTime, pitch.config.closeTime, 60);

      for (const gap of gaps) {
        // Generar ofertas flash para huecos que tienen tiempo aprovechable a partir de la hora simulada
        if (gap.end > this.simulatedMinutes) {
          const deal = createFlashDeal(
            pitchId,
            pitch.config.name,
            gap,
            this.simulatedMinutes,
            pitch.config.basePricePerHour
          );
          if (deal) {
            deals.push(deal);
          }
        }
      }
    }

    // Ordenar por urgencia (el que esté más próximo a comenzar va primero)
    deals.sort((a, b) => a.interval.low - b.interval.low);
    this.activeFlashDeals = deals;
  }

  /**
   * Calcula métricas financieras y de utilización
   */
  getMetrics() {
    let totalBaseRevenue = 0;
    let totalBookedMinutes = 0;
    let totalOperatingMinutes = 0;
    let totalGapsCount = 0;
    let totalGapMinutes = 0;

    for (const pitch of this.pitches.values()) {
      const operating = pitch.config.closeTime - pitch.config.openTime;
      totalOperatingMinutes += operating;

      for (const b of pitch.bookings) {
        totalBaseRevenue += b.pricePaid;
        totalBookedMinutes += (b.high - b.low);
      }

      const gaps = findAvailableGaps(pitch.tree, pitch.config.openTime, pitch.config.closeTime, 60);
      totalGapsCount += gaps.length;
      totalGapMinutes += gaps.reduce((acc, g) => acc + g.duration, 0);
    }

    const totalOperatingHours = totalOperatingMinutes / 60;
    const bookedHours = totalBookedMinutes / 60;
    const occupancyRate = totalOperatingMinutes > 0
      ? Math.round((totalBookedMinutes / totalOperatingMinutes) * 100)
      : 0;

    // RevPAH = Ingresos Totales / Horas Totales Disponibles
    const totalRevenueWithFlash = totalBaseRevenue;
    const revPAH = totalOperatingHours > 0
      ? (totalRevenueWithFlash / totalOperatingHours).toFixed(2)
      : '0.00';

    return {
      totalRevenue: totalRevenueWithFlash,
      recoveredRevenue: this.recoveredRevenue,
      recoveredBookingsCount: this.recoveredBookingsCount,
      occupancyRate,
      bookedHours: bookedHours.toFixed(1),
      totalOperatingHours,
      gapsCount: totalGapsCount,
      gapHours: (totalGapMinutes / 60).toFixed(1),
      revPAH
    };
  }

  /**
   * Obtiene una foto completa del estado para renderizar la UI
   */
  getState() {
    const pitchesArray = [];
    for (const [id, pitch] of this.pitches.entries()) {
      const gaps = findAvailableGaps(pitch.tree, pitch.config.openTime, pitch.config.closeTime, 60);
      pitchesArray.push({
        ...pitch.config,
        tree: pitch.tree,
        bookings: [...pitch.bookings].sort((a, b) => a.low - b.low),
        gaps
      });
    }

    return {
      simulatedMinutes: this.simulatedMinutes,
      simulatedTimeStr: minutesToString(this.simulatedMinutes),
      pitches: pitchesArray,
      flashDeals: this.activeFlashDeals,
      players: this.players,
      metrics: this.getMetrics()
    };
  }
}
