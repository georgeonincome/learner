/**
 * Native public-site primitives.
 *
 * These are ordinary, typed React components — not a page-block renderer. The
 * generated marketing pages compose them explicitly, exactly like hand-written
 * JSX. Styling comes from the static, generated `generated-site.css` stylesheet
 * (compiled once by `scripts/generate-native-pages.mts`) and from Tailwind
 * utilities in the hand-written pages.
 */
import type { CSSProperties, ReactNode } from 'react'
import Link from 'next/link'
import { SmartImage } from '@/components/site/SmartImage'

type Common = {
  id?: string
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

export function SiteSection({ id, className, style, children }: Common) {
  return <section id={id} className={className} style={style}>{children}</section>
}

export function SiteContainer({ className, style, children }: Common) {
  return <div className={className} style={style}>{children}</div>
}

export function SiteBox({ className, style, children }: Common) {
  return <div className={className} style={style}>{children}</div>
}

export function SiteRow({
  className, style, children, horizontal = 'start', vertical = 'stretch',
}: Common & { horizontal?: string; vertical?: string }) {
  const align: Record<string, string> = {
    center: 'center', start: 'flex-start', end: 'flex-end',
    left: 'flex-start', right: 'flex-end', none: 'flex-start',
  }
  const valign: Record<string, string> = {
    center: 'center', start: 'flex-start', end: 'flex-end',
    top: 'flex-start', bottom: 'flex-end', none: 'stretch',
  }
  return (
    <div
      className={className}
      style={{
        display: 'flex', flexWrap: 'wrap',
        justifyContent: align[horizontal] ?? 'flex-start',
        alignItems: valign[vertical] ?? 'stretch',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function SiteCol({ className, style, children }: Common) {
  return <div className={className} style={style}>{children}</div>
}

type HeadingProps = Common & { as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'; html?: string }
export function SiteHeading({ as: Tag = 'h2', className, style, html, children }: HeadingProps) {
  if (html) return <Tag className={className} style={style} dangerouslySetInnerHTML={{ __html: html }} />
  return <Tag className={className} style={style}>{children}</Tag>
}

export function SiteText({ className, style, html, children }: Common & { html?: string }) {
  if (html) return <div className={className} style={style} dangerouslySetInnerHTML={{ __html: html }} />
  return <p className={className} style={style}>{children}</p>
}

/** Rich HTML block — sanitised once at generation time, never evaluated as script. */
export function SiteRichText({ className, style, html }: Common & { html?: string }) {
  return <div className={className} style={style} dangerouslySetInnerHTML={{ __html: html ?? '' }} />
}

export function SiteLink({
  href, className, style, children, external,
}: Common & { href: string; external?: boolean }) {
  const safeHref = href && href !== '#' ? href : '#'
  if (external || /^https?:\/\//i.test(safeHref)) {
    return (
      <a href={safeHref} className={className} style={style} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    )
  }
  if (safeHref.startsWith('#') || safeHref.startsWith('tel:') || safeHref.startsWith('mailto:')) {
    return <a href={safeHref} className={className} style={style}>{children}</a>
  }
  return <Link href={safeHref} className={className} style={style}>{children}</Link>
}

export function SiteButton({ href, className, style, children }: Common & { href: string }) {
  return (
    <SiteLink href={href} className={className} style={style}>
      <span>{children}</span>
    </SiteLink>
  )
}

export function SiteImage({ src, alt, className, style, href }: Common & {
  src: string; alt?: string; href?: string
}) {
  // Route captured images through SmartImage so a dead CDN URL becomes a tidy
  // branded placeholder instead of a broken-image icon.
  const img = (
    <SmartImage
      src={src}
      alt={alt ?? ''}
      label={alt || undefined}
      className={className || 'img-fluid'}
      style={{ maxWidth: '100%', ...style }}
    />
  )
  return href ? <SiteLink href={href}>{img}</SiteLink> : img
}

/** Decorative font-awesome glyph captured on public controls (no FA stylesheet). */
export function SiteIcon({ className, glyph, label }: { className?: string; glyph?: string; label?: string }) {
  return (
    <span className={className} aria-hidden="true" title={label}>
      {glyph}
    </span>
  )
}

export function SiteVideo({ src, className, style }: Common & { src: string }) {
  return (
    <div className={className} style={{ position: 'relative', paddingTop: '56.25%', ...style }}>
      <iframe
        src={src}
        title="Course video"
        loading="lazy"
        allow="autoplay; encrypted-media; fullscreen"
        allowFullScreen
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
      />
    </div>
  )
}

export function SiteList({ items, ordered = false, className, style }: Common & {
  items: { icon?: string; text: string }[]; ordered?: boolean
}) {
  const Tag = ordered ? 'ol' : 'ul'
  return (
    <Tag className={className} style={{ paddingLeft: 20, ...style }}>
      {items.map((item, i) => (
        <li key={i} style={{ marginBottom: 6 }}>
          {item.icon ? <span aria-hidden="true">{item.icon} </span> : null}
          <span dangerouslySetInnerHTML={{ __html: item.text }} />
        </li>
      ))}
    </Tag>
  )
}
