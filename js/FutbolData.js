/**
 * FutbolData.js
 * Configuración de canchas, tarifas, reservas realistas iniciales y jugadores cercanos.
 */

export const PITCHES_CONFIG = [
  {
    id: 'PITCH_01',
    name: 'Cancha 5 Techada',
    format: 'Fútbol 5',
    surface: 'Sintético Premium Techado',
    basePricePerHour: 50,
    openTime: 480,  // 08:00
    closeTime: 1380, // 23:00
    color: '#10b981', // Emerald
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    description: 'Techada, iluminación LED de alta potencia y red perimetral.'
  },
  {
    id: 'PITCH_02',
    name: 'Cancha 7 Sintética',
    format: 'Fútbol 7',
    surface: 'Monofilamento 50mm Pro',
    basePricePerHour: 75,
    openTime: 480,  // 08:00
    closeTime: 1380, // 23:00
    color: '#06b6d4', // Cyan
    badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    description: 'Medidas oficiales de fútbol 7, marcadores electrónicos y gradas.'
  },
  {
    id: 'PITCH_03',
    name: 'Cancha 11 Estadio Pro',
    format: 'Fútbol 11',
    surface: 'Césped Híbrido FIFA Quality',
    basePricePerHour: 130,
    openTime: 480,  // 08:00
    closeTime: 1380, // 23:00
    color: '#8b5cf6', // Violet
    badgeClass: 'bg-violet-500/10 text-violet-400 border-violet-500/30',
    description: 'Estadio principal con vestuarios profesionales, sonido y tribuna.'
  }
];

export const INITIAL_BOOKINGS = [
  // Cancha 5 Techada
  {
    id: 'BK_F5_01',
    pitchId: 'PITCH_01',
    title: 'Academia Infantil Sub-10',
    organizer: 'Prof. Roberto Gómez',
    contact: '55-1122-3344',
    low: 540,  // 09:00
    high: 630, // 10:30
    pricePaid: 75,
    status: 'CONFIRMED'
  },
  {
    id: 'BK_F5_02',
    pitchId: 'PITCH_01',
    title: 'Reto Empresas Fintech',
    organizer: 'Martín Barba',
    contact: '55-4433-2211',
    low: 840,  // 14:00
    high: 900, // 15:00
    pricePaid: 50,
    status: 'CONFIRMED'
  },
  {
    id: 'BK_F5_03',
    pitchId: 'PITCH_01',
    title: 'Liga Nocturna F5 (Cuartos)',
    organizer: 'Lic. Javier Ponce',
    contact: '55-9988-7766',
    low: 1140, // 19:00
    high: 1260, // 21:00
    pricePaid: 100,
    status: 'CONFIRMED',
    canBeCancelled: true // Candidata ideal para demostración
  },
  {
    id: 'BK_F5_04',
    pitchId: 'PITCH_01',
    title: 'Amigos del Balón',
    organizer: 'Sergio Morales',
    contact: '55-3344-5566',
    low: 1260, // 21:00
    high: 1350, // 22:30
    pricePaid: 75,
    status: 'CONFIRMED'
  },

  // Cancha 7 Sintética
  {
    id: 'BK_F7_01',
    pitchId: 'PITCH_02',
    title: 'Entrenamiento Femenil F7',
    organizer: 'Dra. Andrea Cruz',
    contact: '55-6677-8899',
    low: 510,  // 08:30
    high: 600, // 10:00
    pricePaid: 112,
    status: 'CONFIRMED'
  },
  {
    id: 'BK_F7_02',
    pitchId: 'PITCH_02',
    title: 'Torneo Inter-Bancario',
    organizer: 'Ing. Rodrigo Lara',
    contact: '55-2233-4455',
    low: 660,  // 11:00
    high: 780, // 13:00
    pricePaid: 150,
    status: 'CONFIRMED'
  },
  {
    id: 'BK_F7_03',
    pitchId: 'PITCH_02',
    title: 'Liga Veteranos Senior',
    organizer: 'Don Fernando Solís',
    contact: '55-7788-9900',
    low: 1050, // 17:30
    high: 1170, // 19:30
    pricePaid: 150,
    status: 'CONFIRMED',
    canBeCancelled: true // Candidata para demo
  },
  {
    id: 'BK_F7_04',
    pitchId: 'PITCH_02',
    title: 'Superclásico Barrial F7',
    organizer: 'Emilio Varela',
    contact: '55-8899-0011',
    low: 1200, // 20:00
    high: 1320, // 22:00
    pricePaid: 150,
    status: 'CONFIRMED'
  },

  // Cancha 11 Estadio Pro
  {
    id: 'BK_F11_01',
    pitchId: 'PITCH_03',
    title: 'Pretemporada Club Regional',
    organizer: 'DT. Miguel Herrera',
    contact: '55-1212-3434',
    low: 600,  // 10:00
    high: 720, // 12:00
    pricePaid: 260,
    status: 'CONFIRMED'
  },
  {
    id: 'BK_F11_02',
    pitchId: 'PITCH_03',
    title: 'Final Copa Intercolegial',
    organizer: 'Prof. Esteban Quispe',
    contact: '55-5656-7878',
    low: 960,  // 16:00
    high: 1080, // 18:00
    pricePaid: 260,
    status: 'CONFIRMED'
  },
  {
    id: 'BK_F11_03',
    pitchId: 'PITCH_03',
    title: 'Clásico Universitario F11',
    organizer: 'Capitán Alan Bello',
    contact: '55-9090-1212',
    low: 1140, // 19:00
    high: 1260, // 21:00
    pricePaid: 260,
    status: 'CONFIRMED',
    canBeCancelled: true
  }
];

export const NEARBY_PLAYERS = [
  {
    id: 'PL_01',
    name: 'Carlos "El Matador" Méndez',
    team: 'Los Galácticos FC',
    distanceKm: 0.8,
    phone: '+52 55 1234 5678',
    avatar: '⚽',
    preferredPitch: 'PITCH_02',
    status: 'En el vecindario con 6 amigos buscando reta'
  },
  {
    id: 'PL_02',
    name: 'Sofía Navarro',
    team: 'Furia Femenil',
    distanceKm: 1.2,
    phone: '+52 55 8765 4321',
    avatar: '🏃‍♀️',
    preferredPitch: 'PITCH_01',
    status: 'Equipo completo listo para entrar a la cancha'
  },
  {
    id: 'PL_03',
    name: 'Mateo "Pichichi" Silva',
    team: 'Real Cóndor',
    distanceKm: 2.1,
    phone: '+52 55 4567 8901',
    avatar: '🧤',
    preferredPitch: 'PITCH_03',
    status: 'Esperando ofertas de último minuto en su celular'
  },
  {
    id: 'PL_04',
    name: 'Diego Rivas',
    team: 'Pachangueros FC',
    distanceKm: 1.5,
    phone: '+52 55 9876 5432',
    avatar: '⚡',
    preferredPitch: 'PITCH_01',
    status: 'Buscando cancha techada para hoy por la noche'
  }
];
