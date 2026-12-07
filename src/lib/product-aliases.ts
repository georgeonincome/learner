/**
 * Captured product IDs that have no row in the current catalogue are mapped to
 * the closest real, published equivalent. The reference pages still contain
 * these IDs, so silently rendering "We couldn't find that item" was a dead end.
 * The canonical product is shown on checkout so the buyer sees what they get.
 */
const PRODUCT_ALIASES: Record<string, string> = {
  '49803': '49802', // Launch Your Expert Business bootcamp
  '3230': '10317', // 7 Steps / strategy books → Zero to Hero ebook
  '11773': '17996', // digital product CTA → Digital Tools course
  '5922': '49068', // digital skills class → CCS Free Program
  '14934': '10317', // WhatsApp marketing ebook → Zero to Hero ebook
  '15459': '50150', // freebie → Start Where You Are book
  '16858': '49068', // first-$10kOnline CTA → CCS Free Program
  '24217': '49800', // freebie → Social Media Paid Ads ebook
}

export function canonicalProductId(ref: string | undefined | null): string {
  if (!ref) return ''
  return PRODUCT_ALIASES[ref.trim()] ?? ref.trim()
}
