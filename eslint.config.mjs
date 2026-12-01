import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

/**
 * Next.js 16 flat ESLint config. The two prohibitions from the original
 * .eslintrc.json (Material UI / Emotion) are preserved as hard errors so the
 * Tailwind-only design system cannot be bypassed.
 */
const noForbiddenUi = {
  rules: {
    // The project's original ESLint config treated explicit `any` in the
    // pre-existing data/API layer as a warning. Retain that baseline while the
    // new native site code stays strictly typed (tsc --noEmit is clean).
    '@typescript-eslint/no-explicit-any': 'warn',
    // Next 16's flat config enables React 19-era rules that did not exist in
    // this project's original ESLint 8 setup. Existing data-fetching effects
    // use the older synchronous setState pattern; keep them as warnings until
    // each is migrated, rather than breaking the build on legacy code.
    'react-hooks/set-state-in-effect': 'warn',
    'react/no-unescaped-entities': 'warn',
    // Media players legitimately mutate DOM element properties through refs
    // (currentTime, muted, playbackRate). React 19's immutability rule cannot
    // distinguish that from mutating React state, so keep it advisory.
    'react-hooks/immutability': 'warn',
    'no-restricted-imports': ['error', {
      patterns: [
        { group: ['@mui/*', '@mui/**'], message: 'Material UI (@mui/*) is not allowed. Use Tailwind CSS instead.' },
        { group: ['@emotion/*', '@emotion/**'], message: 'Emotion (@emotion/*) is not allowed. Use Tailwind CSS instead.' },
      ],
    }],
  },
}

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  noForbiddenUi,
  globalIgnores([
    '.next/**',
    'node_modules/**',
    'coverage/**',
    'scripts/**',
    'tests/**',
    'next-env.d.ts',
  ]),
])
