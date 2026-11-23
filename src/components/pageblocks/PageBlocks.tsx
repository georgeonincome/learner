/**
 * Reference page-block renderer.
 *
 * Renders the captured EzyCourse builder tree (src/content/pages/<slug>.json)
 * with the reference's own per-device literal styles — the same data the
 * original site's page builder stores. Structure, copy, imagery and geometry
 * therefore come from the reference rather than being retyped.
 */
import Link from 'next/link'
import { blockClass, pageCss } from '@/lib/pageblocks/css'
import { toInlineStyle } from '@/lib/pageblocks/inline'
import type { BlockNode, PageBlockRecord } from '@/lib/pageblocks/types'
import { Countdown } from './Countdown'
import { Accordion } from './Accordion'
import blogData from '@/content/blog.json'
import coursesData from '@/content/courses.json'
import booksData from '@/content/books.json'

type LinkLike = { type?: string; url?: string } | null | undefined

function linkHref(link: LinkLike, fallbackLabel = ''): string {
  const url = link?.url ?? ''
  let href: string
  switch (link?.type) {
    case 'section':
      href = url ? `#${url}` : '#'
      break
    case 'phone':
      href = url ? `tel:${url.replace(/[^+\d]/g, '')}` : '#'
      break
    case 'email':
      href = url ? `mailto:${url}` : '#'
      break
    case 'page':
    case 'url':
    case 'link':
    case 'external-link':
      if (!url) {
        href = '#'
      } else if (/^https?:\/\//i.test(url)) {
        href = localise(url)
      } else if (url.startsWith('/')) {
        href = url
      } else {
        href = `/${url.replace(/^\/+/, '')}`
      }
      break
    default:
      href = url || '#'
  }
  // The reference builder stores many buttons without a link (the action lives in
  // minified JS and is not recoverable). Map the captured label to a real route
  // so no control is inert (Rule 5). Documented as inferred in INTERACTION_SPECIFICATION.md.
  if (href === '#' && fallbackLabel) return fallbackAction(fallbackLabel)
  // Captured links to slugs that are not part of the discovered sitemap are
  // redirected to the closest discovered route (Rule 4: no broken links).
  if (href.startsWith('/')) {
    const alias = ROUTE_ALIASES[href]
    if (alias) return alias
  }
  return href
}

/**
 * Rewrite absolute reference-domain URLs (`https://www.savvypro.org/...`) to local
 * routes so captured controls stay inside the app instead of escaping to the
 * reference site. External hosts are returned untouched.
 */
function localise(url: string): string {
  try {
    const u = new URL(url)
    if (!/(^|\.)savvypro\.org$/i.test(u.hostname)) return url
    let p = u.pathname || '/'
    if (p.length > 1) p = p.replace(/\/+$/, '')
    return p + u.search + u.hash
  } catch {
    return url
  }
}

/** Captured internal paths with no discovered route → closest discovered route. */
const ROUTE_ALIASES: Record<string, string> = {
  '/pay-for-the-freelance-bundle': '/freelancer-bundle',
  '/payfordigitalskillsclass': '/digital-skills-class',
  '/learn-digital-marketing': '/blog/learn-digital-marketing',
  '/en/learning-with-a-coach': '/learning-with-a-coach',
  '/course-detail/7-steps-to-becoming-a-great-salesperson-copy-1792409022147/49867': '/checkout?product_id=49867&product_type=course',
  '/course-detail/audiobook-7-steps-to-better-sales-results-copy-1792408809104/49864': '/checkout?product_id=49864&product_type=course',
  '/course-detail/audiobook-7-steps-to-better-salesperson-copy-1792409101334/49868': '/checkout?product_id=49868&product_type=course',
  '/course-detail/audiobook-social-media-strategy-copy-1792408966131/49866': '/checkout?product_id=49866&product_type=course',
  '/course-detail/digital-entreprenuership-program-copy-1792218146944/49803': '/checkout?product_id=49803&product_type=course',
  '/course-detail/digital-marketing-101/5922': '/checkout?product_id=5922&product_type=course',
  '/course-detail/ebook-7-steps-to-better-sales-results-copy-1792408741644/49863': '/checkout?product_id=49863&product_type=course',
  '/course-detail/ebook-social-media-paid-ads-copy-1792214550680/49800': '/checkout?product_id=49800&product_type=course',
  '/course-detail/ebook-social-media-strategy-copy-1792408896655/49865': '/checkout?product_id=49865&product_type=course',
  '/course-detail/ebook-whatsapp-marketing-for-smes-copy-1792214385987/49798': '/checkout?product_id=49798&product_type=course',
  '/course-detail/ebook-whatsapp-marketing-for-smes-copy-1792214434730/49799': '/checkout?product_id=49799&product_type=course',
  '/course-detail/how-to-make-your-first-k10,000-online/16858': '/checkout?product_id=16858&product_type=course',
  '/course-detail/launch-your-expert-business-bootcamp-copy-1792218028789/49802': '/checkout?product_id=49802&product_type=course',
}

/**
 * Label-derived action for captured buttons whose link is empty.
 * Ordered: the first matching rule wins. Targets are discovered routes only.
 */
const ACTION_RULES: [RegExp, string][] = [
  [/back to the top/i, '#top'],
  [/whatsapp/i, 'https://wa.me/260777228827'],
  [/sign ?in|log ?in|member/i, '/signin'],
  [/pricing|membership/i, '/membership'],
  [/payment option|other payment|checkout/i, '/books-stripe-payment'],
  [/freelancer/i, '/freelancers'],
  [/contact|get in touch|inquir/i, '/contact-us'],
  [/video/i, '/video-library'],
  [/community/i, '/community'],
  [/book|selar|cookbook|recipe|checklist|download|app store|play store|\bapp\b/i, '/books'],
  [/enrol|join|get started|start here|buy|kit|price|[$zwk]/i, '/courses'],
]
function fallbackAction(label: string): string {
  for (const [re, href] of ACTION_RULES) if (re.test(label)) return href
  return '/courses'
}

function str(v: unknown): string {
  return typeof v === 'string' ? v : v == null ? '' : String(v)
}

function html(v: unknown): string {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object' && 'default' in (v as Record<string, unknown>)) {
    return str((v as Record<string, unknown>).default)
  }
  return ''
}

/** Strip <script> tags — third-party embeds are not replayed for security. */
function sanitizeHtml(v: unknown): string {
  return html(v).replace(/<script[\s\S]*?<\/script>/gi, '')
}

const NODES = new Set([
  'Section', 'Container', 'Row', 'Column', 'Box', 'Heading', 'Text', 'RichText',
  'Button', 'IconButton', 'Img', 'Icon', 'Link', 'FormBuilder', 'Accordion',
  'CardList', 'AllBlogs', 'AllProducts', 'AllProductsV2', 'Video', 'Countdown',
  'List', 'Tab', 'Html', 'AppointmentBooking', 'Signup1', 'Signin1',
  'DefaultCheckoutPage',
])

function Node({ id, page, insideContainer = false }: { id: string; page: PageBlockRecord; insideContainer?: boolean }) {
  const node = page.nodes[id]
  if (!node) return null
  const nodes = page.nodes
  const settings = (node.settings ?? {}) as Record<string, any>
  const general = (settings.general ?? {}) as Record<string, any>
  const content = (settings.content ?? {}) as Record<string, any>
  const cls = blockClass(id)
  const style = settings.style as { desktop?: Record<string, unknown> } | undefined
  const inline = toInlineStyle(style?.desktop)
  const className = [cls, str(settings.className).trim(), str(settings.classNames).trim(), str(general.className).trim()]
    .filter(Boolean)
    .join(' ')

  const renderChildren = () =>
    (node.nodes ?? []).map((cid) => (
      <Node key={cid} id={cid} page={page} insideContainer={insideContainer || node.type === 'Container'} />
    ))

  switch (node.type) {
    case 'Section':
      return (
        <section id={id} className={className || undefined} style={inline}>
          {renderChildren()}
        </section>
      )

    case 'Container': {
      // Captured trees contain up to three nested `.container` nodes. Each one
      // re-applied the max-width ladder and 24px of padding, so at 360px the
      // text column collapsed to ~200px. Only the outermost one keeps the
      // container class; inner ones retain their captured styles/spacing.
      const containerClass = insideContainer
        ? className.split(/\s+/).filter((c) => c && c !== 'container').join(' ')
        : (className.includes('container') ? className : `${className} container`.trim())
      return (
        <div className={containerClass || undefined} style={inline}>
          {renderChildren()}
        </div>
      )
    }

    case 'Row': {
      const align: Record<string, string> = {
        center: 'center', start: 'flex-start', end: 'flex-end',
        left: 'flex-start', right: 'flex-end', none: 'flex-start',
      }
      const valign: Record<string, string> = {
        center: 'center', start: 'flex-start', end: 'flex-end', top: 'flex-start', bottom: 'flex-end', none: 'stretch',
      }
      return (
        <div
          className={`${className || 'row'} ${str(general.verticalAlignment) === 'none' ? 'pb-stretch' : ''}`.trim()}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: align[str(general.horizontalAlignment)] ?? 'flex-start',
            alignItems: valign[str(general.verticalAlignment)] ?? 'stretch',
            ...inline,
          }}
        >
          {renderChildren()}
        </div>
      )
    }

    case 'Column': {
      const colSize = (general.colSize ?? {}) as Record<string, string>
      const d = Number(colSize.desktop ?? 12)
      const t = Number(colSize.tablet ?? colSize.desktop ?? 12)
      const m = Number(colSize.mobile ?? colSize.tablet ?? colSize.desktop ?? 12)
      const pct = (n: number) => `${Math.max(0, Math.min(100, (n / 12) * 100))}%`
      return (
        <div
          className={className}
          style={inline}
          data-cols={`${d}/${t}/${m}`}
        >
          {renderChildren()}
        </div>
      )
    }

    case 'Box':
      return (
        <div className={className} style={inline}>
          {renderChildren()}
        </div>
      )

    case 'Heading': {
      const Tag = (str(general.headingType || 'h2').replace(/[^h1-6]/gi, '') || 'h2') as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
      const heading = <Tag className={className} style={inline} dangerouslySetInnerHTML={{ __html: html(content.default) }} />
      // The reference wraps linked headings in an anchor (`<a href="/signin/"><h3>…</h3></a>`).
      // No fallback here: a heading with no link must stay plain text.
      const href = linkHref(general.link as LinkLike)
      if (href && href !== '#') {
        return (
          <a href={href} className="no-underline" style={{ color: 'inherit' }}>
            {heading}
          </a>
        )
      }
      return heading
    }

    case 'Text': {
      const text = sanitizeHtml(content.default)
      // Some captured text nodes contain inline markup (e.g. a coloured span)
      // rather than plain copy; render it as HTML instead of showing the tags.
      if (/<\/?[a-z]+[\s>]/i.test(text)) {
        return <p className={className} style={{ ...inline, whiteSpace: 'pre-line' }} dangerouslySetInnerHTML={{ __html: text }} />
      }
      return (
        <p className={className} style={{ ...inline, whiteSpace: 'pre-line' }}>
          {text}
        </p>
      )
    }

    case 'RichText':
      return (
        <div className={className} style={inline} dangerouslySetInnerHTML={{ __html: html(content.default) }} />
      )

    case 'Link': {
      const label = html(content.default) || str(general.text)
      const href = linkHref(general.link as LinkLike, label)
        return (
          <a href={href} className={className} style={inline}>
            {html(content.default) || str(general.text)}
          </a>
        )
      }

    case 'Button': {
      const label = html(content.default) || str(general.text) || 'Button'
      const href = linkHref(general.link as LinkLike, label)
      const btnStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...inline,
      } as Record<string, string | number>
      if (general.style && typeof general.style === 'object') Object.assign(btnStyle, general.style as object)
      return (
        <a href={href} className={className} style={btnStyle}>
          {label}
        </a>
      )
    }

    case 'IconButton': {
      const label = html(content.default) || str(general.text) || ''
      const icon = (general.icon ?? {}) as { type?: string }
      const href = linkHref(general.link as LinkLike, label)
      return (
        <a href={href} className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, ...inline }}>
          <span>{label}</span>
          {icon.type ? <i className={str(icon.type)} aria-hidden="true" /> : null}
        </a>
      )
    }

    case 'Img': {
      const img = (general.img ?? {}) as { src?: string; alt?: string }
      const href = linkHref(general.link as LinkLike)
      const imgEl = (
        <img src={str(img.src)} alt={str(img.alt)} className={className || 'img-fluid'} style={{ maxWidth: '100%' }} loading="lazy" />
      )
      return href && href !== '#' ? <a href={href}>{imgEl}</a> : imgEl
    }

    case 'Icon': {
      const icon = (general.icon ?? {}) as { type?: string }
      return <i className={`${className} ${str(icon.type)}`.trim()} aria-hidden="true" />
    }

    case 'Video': {
      const video = (general.video ?? {}) as { src?: string }
      const src = str(video.src)
      if (!src) return null
      return (
        <div className={className} style={{ position: 'relative', paddingTop: '56.25%', ...inline }}>
          <iframe
            src={src}
            title="Video"
            loading="lazy"
            allow="autoplay; encrypted-media; fullscreen"
            allowFullScreen
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
          />
        </div>
      )
    }

    case 'Html':
      return <div className={className} style={inline} dangerouslySetInnerHTML={{ __html: sanitizeHtml(general.html) }} />

    case 'List': {
      const items = Array.isArray(general.collection) ? (general.collection as any[]) : []
      const Tag = str(general.listType) === 'ol' ? 'ol' : 'ul'
      return (
        <Tag className={className} style={{ ...inline, paddingLeft: 20 }}>
          {items.map((it, i) => (
            <li key={i} style={{ marginBottom: 6 }}>
              {it?.icon?.type ? <i className={str(it.icon.type)} aria-hidden="true" /> : null}{' '}
              <span dangerouslySetInnerHTML={{ __html: html(it?.text) }} />
            </li>
          ))}
        </Tag>
      )
    }

    case 'Accordion': {
      const items = Array.isArray(general.collection) ? (general.collection as any[]) : []
      return <Accordion items={items} className={className} />
    }

    case 'Countdown': {
      const c = (content.default ?? {}) as Record<string, string>
      return (
        <Countdown
          endTime={str(general.end_time)}
          numberFontSize={Number(general.number_font_size) || undefined}
          numberFontColor={str(general.number_font_color)}
          labelFontSize={Number(general.label_font_size) || undefined}
          labelFontColor={str(general.label_font_color)}
          showLabels={general.show_labels !== false}
          daysLabel={c.days_label ?? 'Days'}
          hoursLabel={c.hours_label ?? 'Hours'}
          minutesLabel={c.minutes_label ?? 'Minutes'}
          secondsLabel={c.seconds_label ?? 'Seconds'}
          endText={c.end_text ?? 'Times up!'}
        />
      )
    }

    case 'FormBuilder': {
      const btnText = str(general.btnText) || 'Submit'
      return (
        <form
          className={className}
          style={inline}
          action="/api/forms/submit"
          method="post"
        >
          <label htmlFor={`fb-email-${id}`} style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
            Email address
          </label>
          <input
            id={`fb-email-${id}`}
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #caccd6', borderRadius: 5, marginBottom: 12 }}
          />
          <input type="hidden" name="redirect_type" value={str(general.redirect_type)} />
          <input type="hidden" name="redirect_url" value={str(general.redirectUrl)} />
          <input type="hidden" name="success_msg" value={str(general.successMsg)} />
          <button
            type="submit"
            style={{
              background: str(general.btnBgColor) || 'var(--brand-primary, #6662ff)',
              color: str(general.btnTextColor) || '#fff',
              padding: '10px 20px',
              borderRadius: 5,
              border: 0,
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            {btnText}
          </button>
        </form>
      )
    }

    case 'Tab': {
      const tabs = (settings.tabs ?? {}) as Record<string, { title?: { default?: string }; nodes?: string[] }>
      const order = Object.values(tabs).sort((a, b) => 0)
      return (
        <div className={className} style={inline}>
          <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid #e5e5e5', marginBottom: 16, flexWrap: 'wrap' }}>
            {order.map((t, i) => (
              <span key={i} style={{ padding: '10px 14px', fontWeight: 600, color: '#212529' }}>
                {str(t.title?.default)}
              </span>
            ))}
          </div>
          {order.map((t, i) => (
            <div key={i}>{((t.nodes ?? []).map((cid) => (
              <Node key={cid} id={cid} page={page} insideContainer={insideContainer} />
            )))}</div>
          ))}
        </div>
      )
    }

    case 'AllBlogs': {
      const posts = ((blogData as { posts?: any[] }).posts ?? []).slice(0, 6)
      return (
        <div className={className} style={inline}>
          <div style={{ display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {posts.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <article style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #e5e5e5' }}>
                  {p.coverImage ? <img src={p.coverImage} alt="" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} loading="lazy" /> : null}
                  <div style={{ padding: 16 }}>
                    <p style={{ margin: 0, fontSize: 12, textTransform: 'uppercase', color: '#5b6475' }}>{p.category}</p>
                    <h3 style={{ margin: '6px 0 0', fontSize: 16, color: '#212529' }}>{p.title}</h3>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      )
    }

    case 'AllProducts':
    case 'AllProductsV2':
    case 'CardList': {
      const courses = ((coursesData as { courses?: any[] }).courses ?? []).slice(0, 8)
      const books = ((booksData as { books?: any[] }).books ?? []).slice(0, 4)
      const items = [
        ...courses.map((c) => ({
          href: `/course-detail/${c.slug}/${c.id}`,
          title: c.title,
          meta: c.category,
          image: c.thumbnail,
          price: c.price > 0 ? `${c.currency} ${Number(c.price).toFixed(2)}` : 'Free',
        })),
        ...books.map((b) => ({
          href: `/read/${b.slug}`,
          title: b.title,
          meta: b.format,
          image: b.cover_image,
          price: b.price > 0 ? `${b.currency} ${Number(b.price).toFixed(2)}` : 'Free',
        })),
      ]
      return (
        <div className={className} style={inline}>
          <div style={{ display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
            {items.map((it, i) => (
              <Link key={i} href={it.href} style={{ textDecoration: 'none', color: 'inherit' }}>
                <article style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #e5e5e5', height: '100%' }}>
                  {it.image ? <img src={it.image} alt="" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} loading="lazy" /> : null}
                  <div style={{ padding: 16 }}>
                    <p style={{ margin: 0, fontSize: 12, textTransform: 'uppercase', color: '#5b6475' }}>{it.meta}</p>
                    <h3 style={{ margin: '6px 0 0', fontSize: 16, color: '#212529' }}>{it.title}</h3>
                    <p style={{ margin: '8px 0 0', fontWeight: 600, color: '#212529' }}>{it.price}</p>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      )
    }

    case 'Signup1':
      return (
        <div className={className} style={{ ...inline, textAlign: 'center' }}>
          <p style={{ marginBottom: 16, fontWeight: 600 }}>{str(general.social?.text) || 'or sign up with'}</p>
          <Link
            href="/signup"
            style={{ display: 'inline-block', padding: '12px 28px', borderRadius: 5, background: 'var(--brand-primary, #6662ff)', color: '#fff', fontWeight: 600, textDecoration: 'none' }}
          >
            {str(general.form?.signupButton?.text) || 'Signup'}
          </Link>
        </div>
      )

    case 'Signin1':
      return (
        <div className={className} style={{ ...inline, textAlign: 'center' }}>
          <p style={{ marginBottom: 16, fontWeight: 600 }}>{str(general.social?.text) || 'or sign in with'}</p>
          <Link
            href="/signin"
            style={{ display: 'inline-block', padding: '12px 28px', borderRadius: 5, background: 'var(--brand-primary, #6662ff)', color: '#fff', fontWeight: 600, textDecoration: 'none' }}
          >
            {str(general.form?.signinButton?.text) || 'Signin'}
          </Link>
        </div>
      )

    case 'DefaultCheckoutPage': {
      const pid = str(general.product_id?.product_id)
      const ptype = str(general.product_type?.product_type)
      return pid ? (
        <Link className={className} style={inline} href={`/checkout?product_id=${pid}&product_type=${ptype}`}>
          Continue to checkout
        </Link>
      ) : null
    }

    case 'AppointmentBooking':
      return (
        <Link className={className} style={inline} href="/appointment">
          Book an appointment
        </Link>
      )

    default:
      // Unknown builder block: render its children so nothing is silently dropped.
      if (NODES.has(node.type)) return null
      return <div className={className}>{renderChildren()}</div>
  }
}

export function PageBlocks({ page }: { page: PageBlockRecord }) {
  const css = pageCss(page.nodes as never)
  return (
    <>
      {css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null}
      {page.treeIds.map((id) => (
        <Node key={id} id={id} page={page} />
      ))}
    </>
  )
}
