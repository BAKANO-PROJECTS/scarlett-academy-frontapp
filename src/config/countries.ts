// Países para el formulario de ingreso: bandera, código de WhatsApp, largo del
// número nacional (sin el 0 inicial) y ciudades principales para el buscador.

export interface Country {
  code: string
  name: string
  flag: string
  dial: string
  /** Dígitos del número nacional sin el prefijo 0. */
  min: number
  max: number
  cities: string[]
}

export const COUNTRIES: Country[] = [
  { code: 'EC', name: 'Ecuador', flag: '🇪🇨', dial: '593', min: 9, max: 9, cities: ['Guayaquil', 'Quito', 'Cuenca', 'Santo Domingo', 'Machala', 'Durán', 'Manta', 'Portoviejo', 'Loja', 'Ambato', 'Esmeraldas', 'Quevedo', 'Riobamba', 'Milagro', 'Ibarra', 'La Libertad', 'Babahoyo', 'Salinas', 'Samborondón', 'Daule', 'Latacunga', 'Tulcán', 'Chone', 'Pasaje', 'Santa Elena', 'Huaquillas', 'El Carmen', 'Montecristi', 'Sangolquí', 'Cayambe', 'Otavalo', 'Azogues', 'Puyo', 'Tena', 'Macas', 'Nueva Loja', 'Francisco de Orellana', 'Zamora', 'Guaranda', 'Puerto Ayora', 'Montañita'] },
  { code: 'CO', name: 'Colombia', flag: '🇨🇴', dial: '57', min: 10, max: 10, cities: ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena', 'Bucaramanga', 'Pereira', 'Santa Marta', 'Manizales', 'Cúcuta', 'Ibagué', 'Pasto', 'Villavicencio', 'Armenia', 'Neiva'] },
  { code: 'PE', name: 'Perú', flag: '🇵🇪', dial: '51', min: 9, max: 9, cities: ['Lima', 'Arequipa', 'Trujillo', 'Chiclayo', 'Piura', 'Cusco', 'Iquitos', 'Huancayo', 'Tacna', 'Ica', 'Puno', 'Tumbes'] },
  { code: 'MX', name: 'México', flag: '🇲🇽', dial: '52', min: 10, max: 10, cities: ['Ciudad de México', 'Guadalajara', 'Monterrey', 'Puebla', 'Tijuana', 'León', 'Cancún', 'Mérida', 'Querétaro', 'Toluca', 'Chihuahua', 'San Luis Potosí'] },
  { code: 'US', name: 'Estados Unidos', flag: '🇺🇸', dial: '1', min: 10, max: 10, cities: ['Miami', 'Nueva York', 'Los Ángeles', 'Houston', 'Orlando', 'Chicago', 'Dallas', 'Atlanta', 'Newark', 'Boston', 'San Francisco', 'Las Vegas', 'Phoenix', 'Tampa'] },
  { code: 'ES', name: 'España', flag: '🇪🇸', dial: '34', min: 9, max: 9, cities: ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Málaga', 'Murcia', 'Bilbao', 'Zaragoza', 'Alicante', 'Palma'] },
  { code: 'CL', name: 'Chile', flag: '🇨🇱', dial: '56', min: 9, max: 9, cities: ['Santiago', 'Valparaíso', 'Viña del Mar', 'Concepción', 'Antofagasta', 'La Serena', 'Temuco', 'Iquique'] },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', dial: '54', min: 10, max: 11, cities: ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'La Plata', 'Mar del Plata', 'Tucumán', 'Salta'] },
  { code: 'VE', name: 'Venezuela', flag: '🇻🇪', dial: '58', min: 10, max: 10, cities: ['Caracas', 'Maracaibo', 'Valencia', 'Barquisimeto', 'Maracay', 'Mérida', 'Puerto La Cruz'] },
  { code: 'BO', name: 'Bolivia', flag: '🇧🇴', dial: '591', min: 8, max: 8, cities: ['Santa Cruz', 'La Paz', 'Cochabamba', 'Sucre', 'El Alto', 'Tarija'] },
  { code: 'PA', name: 'Panamá', flag: '🇵🇦', dial: '507', min: 8, max: 8, cities: ['Ciudad de Panamá', 'Colón', 'David', 'San Miguelito', 'Santiago'] },
  { code: 'CR', name: 'Costa Rica', flag: '🇨🇷', dial: '506', min: 8, max: 8, cities: ['San José', 'Alajuela', 'Heredia', 'Cartago', 'Liberia', 'Puntarenas'] },
  { code: 'GT', name: 'Guatemala', flag: '🇬🇹', dial: '502', min: 8, max: 8, cities: ['Ciudad de Guatemala', 'Quetzaltenango', 'Antigua Guatemala', 'Escuintla'] },
  { code: 'DO', name: 'República Dominicana', flag: '🇩🇴', dial: '1', min: 10, max: 10, cities: ['Santo Domingo', 'Santiago de los Caballeros', 'Punta Cana', 'La Romana', 'Puerto Plata'] },
  { code: 'UY', name: 'Uruguay', flag: '🇺🇾', dial: '598', min: 8, max: 8, cities: ['Montevideo', 'Punta del Este', 'Salto', 'Paysandú'] },
  { code: 'PY', name: 'Paraguay', flag: '🇵🇾', dial: '595', min: 9, max: 9, cities: ['Asunción', 'Ciudad del Este', 'Encarnación', 'Luque'] },
  { code: 'CA', name: 'Canadá', flag: '🇨🇦', dial: '1', min: 10, max: 10, cities: ['Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Ottawa'] },
  { code: 'IT', name: 'Italia', flag: '🇮🇹', dial: '39', min: 9, max: 10, cities: ['Milán', 'Roma', 'Génova', 'Turín', 'Florencia'] },
]

export const countryByCode = (code: string) => COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0]!

export const countryOptions = COUNTRIES.map(c => ({
  value: c.code, label: c.name, flag: c.flag, hint: '+' + c.dial,
}))

export const cityOptions = (country: Country) => country.cities.map(city => ({ value: city, label: city }))

/** País por defecto según la zona horaria del navegador (Ecuador si no se reconoce). */
export function guessCountry(): string {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  const map: Record<string, string> = {
    'America/Guayaquil': 'EC', 'Pacific/Galapagos': 'EC', 'America/Bogota': 'CO', 'America/Lima': 'PE',
    'America/Mexico_City': 'MX', 'America/Cancun': 'MX', 'America/Monterrey': 'MX', 'America/Tijuana': 'MX',
    'America/New_York': 'US', 'America/Chicago': 'US', 'America/Los_Angeles': 'US', 'America/Denver': 'US', 'America/Phoenix': 'US',
    'Europe/Madrid': 'ES', 'America/Santiago': 'CL', 'America/Argentina/Buenos_Aires': 'AR', 'America/Caracas': 'VE',
    'America/La_Paz': 'BO', 'America/Panama': 'PA', 'America/Costa_Rica': 'CR', 'America/Guatemala': 'GT',
    'America/Santo_Domingo': 'DO', 'America/Montevideo': 'UY', 'America/Asuncion': 'PY', 'America/Toronto': 'CA', 'Europe/Rome': 'IT',
  }
  return map[tz] ?? 'EC'
}

/**
 * Número nacional limpio a partir de lo que escriba: acepta 0995254965,
 * 593995254965, 5930995254965, +593 99 525 4965. Quita el código del país
 * (si lo trae) y los ceros iniciales.
 */
export function nationalNumber(raw: string, country: Country): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.length > country.max && digits.startsWith(country.dial)) digits = digits.slice(country.dial.length)
  digits = digits.replace(/^0+/, '')
  return digits
}

/** WhatsApp en formato internacional (+593995254965) o null si no tiene el largo correcto. */
export function e164(raw: string, country: Country): string | null {
  const n = nationalNumber(raw, country)
  return n.length >= country.min && n.length <= country.max ? `+${country.dial}${n}` : null
}

const COMMON_DOMAINS = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'icloud.com', 'live.com', 'hotmail.es', 'yahoo.es', 'outlook.es']

function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0]![j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length]![b.length]!
}

/** Sugiere el dominio correcto si parece un error de tipeo (gmial.com → gmail.com). */
export function emailSuggestion(email: string): string | null {
  const [user, domain] = email.trim().toLowerCase().split('@')
  if (!user || !domain || COMMON_DOMAINS.includes(domain)) return null
  const best = COMMON_DOMAINS.map((d) => ({ d, n: distance(domain, d) })).sort((x, y) => x.n - y.n)[0]!
  return best.n > 0 && best.n <= 2 ? `${user}@${best.d}` : null
}
