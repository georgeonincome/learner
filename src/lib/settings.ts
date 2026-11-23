import { z } from 'zod'
import { query, getTursoClient } from '@/lib/turso'
import { formatPrice } from '@/lib/catalog'

/** Platform settings persisted in the `site_settings` table as JSON documents. */
export interface PlatformSettings {
  siteName: string
  tagline: string
  supportEmail: string
  whatsapp: string
  maintenanceMode: boolean
  currency: string
  supportPhone: string
  address: string
  facebook: string
  linkedin: string
  twitter: string
  seoTitle: string
  seoDescription: string
  allowRegistration: boolean
  emailVerificationRequired: boolean
}

export const DEFAULT_SETTINGS: PlatformSettings = {
  siteName: 'SavvyPro',
  tagline: 'Practical tools, skills, training and hands-on support.',
  supportEmail: 'hello@savvypro.org',
  whatsapp: '+260 777 22 88 27',
  maintenanceMode: false,
  currency: 'USD',
  supportPhone: '',
  address: '',
  facebook: '',
  linkedin: '',
  twitter: '',
  seoTitle: '',
  seoDescription: '',
  allowRegistration: true,
  emailVerificationRequired: true,
}

/**
 * Explicit writable-key list. Used by both the zod schema and saveSettings so
 * extra properties (e.g. infrastructure keys) can never be mass-assigned into
 * the stored settings document.
 */
export const SETTINGS_KEYS = [
  'siteName', 'tagline', 'supportEmail', 'whatsapp', 'maintenanceMode', 'currency',
  'supportPhone', 'address', 'facebook', 'linkedin', 'twitter', 'seoTitle',
  'seoDescription', 'allowRegistration', 'emailVerificationRequired',
] as const satisfies readonly (keyof PlatformSettings)[]

// z.string().url() accepts non-http schemes (e.g. javascript:), so explicitly
// restrict link fields to http(s) to avoid injecting executable URLs.
const optionalUrl = z.union([
  z.literal(''),
  z.string().url().max(500).refine((v) => /^https?:\/\//i.test(v), 'Must be an http(s) URL'),
])
const optionalEmail = z.union([z.literal(''), z.string().email().max(200)])

/** Server-side validation for every administrator-editable setting. */
export const settingsSchema = z.object({
  siteName: z.string().trim().min(1).max(80),
  tagline: z.string().trim().max(200),
  supportEmail: optionalEmail,
  whatsapp: z.string().trim().max(40),
  maintenanceMode: z.boolean(),
  currency: z.string().trim().regex(/^[A-Za-z]{3}$/).transform((v) => v.toUpperCase()),
  supportPhone: z.string().trim().max(40),
  address: z.string().trim().max(200),
  facebook: optionalUrl,
  linkedin: optionalUrl,
  twitter: optionalUrl,
  seoTitle: z.string().trim().max(120),
  seoDescription: z.string().trim().max(300),
  allowRegistration: z.boolean(),
  emailVerificationRequired: z.boolean(),
}).strict() // reject unknown keys — no mass assignment, no secret smuggling

/** Validate an API payload; throws a zod error on invalid/unknown input. */
export function parseSettings(input: unknown): PlatformSettings {
  return settingsSchema.parse(input)
}

/** Keep only whitelisted keys when reading legacy/partially stored documents. */
function pickAllowed(input: unknown): Partial<PlatformSettings> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {}
  const source = input as Record<string, unknown>
  const out: Record<string, unknown> = {}
  for (const key of SETTINGS_KEYS) if (key in source) out[key] = source[key]
  return out as Partial<PlatformSettings>
}

export async function getSettings(): Promise<PlatformSettings> {
  try {
    const rows = await query<{ value: string }>("SELECT value FROM site_settings WHERE key = 'general' LIMIT 1")
    if (!rows[0]) return DEFAULT_SETTINGS
    const stored = pickAllowed(JSON.parse(rows[0].value))
    // Corrupt/legacy values fall back to defaults as a whole rather than
    // leaking an invalid email or URL into rendered pages.
    const parsed = settingsSchema.safeParse({ ...DEFAULT_SETTINGS, ...stored })
    return parsed.success ? parsed.data : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

export async function saveSettings(input: Partial<PlatformSettings>): Promise<PlatformSettings> {
  // Defence in depth: even internal callers can only merge allowed keys.
  const next = { ...await getSettings(), ...pickAllowed(input) }
  await getTursoClient().execute({
    sql: `INSERT INTO site_settings (key, value) VALUES ('general', ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    args: [JSON.stringify(next)],
  })
  return next
}

/** Settings-driven default currency for display/formatting (no commerce logic here). */
export async function getDefaultCurrency(): Promise<string> {
  return (await getSettings()).currency || DEFAULT_SETTINGS.currency
}

/**
 * Format an amount with the administrator-configured default currency.
 * Delegates to the single central formatter in lib/catalog — formatting rules
 * are never duplicated here. Callers with an authoritative per-order/per-price
 * currency should pass it explicitly.
 */
export async function formatSettingsPrice(amount: number, currency?: string): Promise<string> {
  return formatPrice(amount, currency || await getDefaultCurrency())
}
