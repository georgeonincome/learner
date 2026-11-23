import { describe, expect, it } from 'vitest'
import { getTursoClient } from '@/lib/turso'
import { getCart, addItem, setQuantity, removeItem, productExists, clearCart } from '@/lib/cart'

const key = `test:cart:${Date.now()}`
const bookId = 88000001 + Math.floor(Math.random() * 1000)

async function seedBook() {
  await getTursoClient().execute({
    sql: `INSERT OR REPLACE INTO books (id, slug, title, description, access, status)
          VALUES (?, ?, ?, ?, 'free', 'published')`,
    args: [bookId, `cart-test-${bookId}`, 'Cart Test Book', 'A book used by the cart integration test'],
  })
  await getTursoClient().execute({
    sql: `INSERT OR REPLACE INTO prices (id, entity_type, entity_id, currency, price, price_type, is_default)
          VALUES (?, 'book', ?, 'USD', 12.5, 'ONE_TIME', 1)`,
    args: [bookId, bookId],
  })
}

describe('cart service', () => {
  it('validates products against the CMS tables', async () => {
    await seedBook()
    expect(await productExists('book', bookId)).toBe(true)
    expect(await productExists('book', 999999999)).toBe(false)
  })

  it('adds, enriches, changes quantity and removes items', async () => {
    await clearCart(key)
    await addItem(key, 'book', bookId, 1)
    const first = await getCart(key)
    expect(first.items).toHaveLength(1)
    expect(first.items[0]?.title).toBe('Cart Test Book')
    expect(first.items[0]?.price).toBe(12.5)
    expect(first.items[0]?.currency).toBe('USD')
    expect(first.items[0]?.href).toContain('/read/')
    expect(first.count).toBe(1)

    const id = first.items[0]!.id
    await setQuantity(key, id, 3)
    const updated = await getCart(key)
    expect(updated.items[0]?.quantity).toBe(3)
    expect(updated.count).toBe(3)
    expect(updated.subtotal).toBe(37.5)

    await setQuantity(key, id, 0)
    expect((await getCart(key)).items).toHaveLength(0)

    await addItem(key, 'book', bookId, 2)
    await removeItem(key, (await getCart(key)).items[0]!.id)
    expect((await getCart(key)).items).toHaveLength(0)
  })

  it('isolates carts by key', async () => {
    const other = `test:cart:${Date.now()}-other`
    await clearCart(key); await clearCart(other)
    await addItem(key, 'book', bookId, 1)
    expect((await getCart(other)).items).toHaveLength(0)
    await clearCart(key)
  })
})
