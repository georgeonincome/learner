import { describe, expect, it } from 'vitest'
import { markdownToSafeHtml, safeChapterHtml } from './markdown'

describe('secure Markdown chapter pipeline', () => {
  it('renders the supported GFM elements', () => {
    const md = '# Heading\n\nA **bold** and *italic* paragraph.\n\n- one\n- two\n\n> quote\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n```js\nconst x = 1\n```\n\n***\n'
    const html = markdownToSafeHtml(md)
    expect(html).toContain('<h1>Heading</h1>')
    expect(html).toContain('<strong>bold</strong>')
    expect(html).toContain('<em>italic</em>')
    expect(html).toContain('<ul>')
    expect(html).toContain('<blockquote>')
    expect(html).toContain('<table>')
    expect(html).toContain('<pre><code')
    expect(html).toContain('<hr')
  })

  it('strips scripts, event handlers and executable URLs', () => {
    const hostile = [
      '<script>alert(1)</script>',
      '<img src=x onerror="alert(1)">',
      '<iframe src="https://evil.example"></iframe>',
      '<svg onload="alert(1)"></svg>',
      '[click](javascript:alert(1))',
      '[proto](//evil.example/x)',
      '![bad](data:image/svg+xml;base64,PHN2Zz4=)',
      '[safe](https://example.com/ok)',
    ].join('\n\n')
    const html = markdownToSafeHtml(hostile)
    expect(html.toLowerCase()).not.toContain('<script')
    expect(html.toLowerCase()).not.toContain('onerror')
    expect(html.toLowerCase()).not.toContain('<iframe')
    expect(html.toLowerCase()).not.toContain('<svg')
    expect(html.toLowerCase()).not.toContain('javascript:')
    expect(html.toLowerCase()).not.toContain('//evil.example')
    expect(html.toLowerCase()).not.toContain('data:image')
    expect(html).toContain('rel="noopener noreferrer nofollow"')
  })

  it('keeps safe relative image paths and external https links', () => {
    const html = markdownToSafeHtml('![cover](/media/cover.png)\n\n[docs](https://example.com/a)')
    expect(html).toContain('/media/cover.png')
    expect(html).toContain('https://example.com/a')
  })

  it('preserves Unicode and falls back to legacy plain text', () => {
    expect(markdownToSafeHtml('Café — Zambia 🇿🇲')).toContain('Café — Zambia 🇿🇲')
    expect(safeChapterHtml({ title: 'Legacy', body: 'plain text' })).toBeNull()
  })
})
