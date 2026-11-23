/**
 * Single source of truth for horizontal page geometry. The navbar, footer and
 * every main content container use the same max width and responsive padding so
 * their left/right edges line up exactly at every breakpoint.
 */
// Use the SAME geometry as the captured reference page-builder `.container`
// (src/app/globals.css): 576/768/992/1200/1400 with 12px gutters. Previously
// chrome was capped at 1200px while captured page content grew to 1400px, which
// made the header/footer/dashboard look squeezed beside public pages.
export const CONTAINER = 'container mx-auto'
