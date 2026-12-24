// The site's own tokens. Edit, then `basalt-ui sync` rewrites the sheet.
export default {
  vars: {
    // Line heights: basalt pairs one with each of its own text sizes, the site's ladder has its own.
    'leading-tight': '1.15',
    'leading-snug': '1.3',
    'leading-ui': '1.4',
    'leading-body': '1.5',
    'leading-prose': '1.6',
  },
} as const
