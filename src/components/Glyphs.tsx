import type { CSSProperties, ReactNode } from 'react'

/**
 * Íconos de interfaz propios: rellenos, esquinas redondeadas, rejilla de 24, en el mismo lenguaje plano
 * que el logotipo de Nuque (sin trazo). Usan currentColor, así que heredan el color del botón o del texto.
 * Vienen del set hecho a mano para la demo de Tabica, con íconos nuevos para el editor.
 */
type GlyphProps = { size?: number; className?: string; style?: CSSProperties; 'aria-label'?: string; 'aria-hidden'?: boolean }
export type GlyphIcon = (props: GlyphProps) => JSX.Element

const wrap = (d: ReactNode, evenOdd = false): GlyphIcon => function Glyph({ size = 20, className, style, 'aria-label': label }: GlyphProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" fillRule={evenOdd ? 'evenodd' : undefined} focusable="false" {...a11y}>
      {d}
    </svg>
  )
}

export const MenuGlyph = wrap(<>
  <rect x="3" y="4.2" width="18" height="3.2" rx="1.6" />
  <rect x="3" y="10.4" width="18" height="3.2" rx="1.6" />
  <rect x="3" y="16.6" width="18" height="3.2" rx="1.6" />
</>)

export const ChevronGlyph = wrap(
  <path d="M5.6 8.4h12.8a1 1 0 0 1 .72 1.7l-6.4 6.5a1 1 0 0 1-1.44 0l-6.4-6.5a1 1 0 0 1 .72-1.7z" />,
)

export const CloseGlyph = wrap(<>
  <rect x="2.5" y="10.4" width="19" height="3.2" rx="1.6" transform="rotate(45 12 12)" />
  <rect x="2.5" y="10.4" width="19" height="3.2" rx="1.6" transform="rotate(-45 12 12)" />
</>)

export const SearchGlyph = wrap(
  <path fillRule="evenodd" d="M10.2 2.8a7.4 7.4 0 1 0 4.4 13.35l4.35 4.35a1.5 1.5 0 0 0 2.1-2.1l-4.35-4.35A7.4 7.4 0 0 0 10.2 2.8zm0 2.6a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6z" />,
)

export const Plus = wrap(<>
  <rect x="10.4" y="4" width="3.2" height="16" rx="1.6" />
  <rect x="4" y="10.4" width="16" height="3.2" rx="1.6" />
</>)

export const Check = wrap(
  <path d="M9.4 19.2a1.6 1.6 0 0 1-1.15-.48l-4.8-4.8a1.6 1.6 0 1 1 2.27-2.27l3.68 3.68 9.08-9.08a1.6 1.6 0 1 1 2.27 2.27L10.55 18.7a1.6 1.6 0 0 1-1.15.5z" />,
)

export const Trash2 = wrap(<>
  <path d="M9.6 2.8h4.8a1.2 1.2 0 0 1 1.2 1.2v1H8.4V4a1.2 1.2 0 0 1 1.2-1.2z" />
  <rect x="3.6" y="5" width="16.8" height="2.8" rx="1.4" />
  <path d="M5.4 9.2h13.2l-.95 10.45a2 2 0 0 1-2 1.85H8.35a2 2 0 0 1-2-1.85z" />
</>)

export const Pencil = wrap(<>
  <path d="M15.3 3.7a2 2 0 0 1 2.83 0l2.17 2.17a2 2 0 0 1 0 2.83L9.1 19.9l-4.7 1.1a.6.6 0 0 1-.72-.72l1.1-4.7z" />
</>)

export const CircleAlert = wrap(
  <path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zm-1.2 4.3.3 7h1.8l.3-7zm1.2 8.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z" />,
  true,
)

export const Play = wrap(
  <path d="M8 4.6v14.8a1.2 1.2 0 0 0 1.8 1l11.6-7.4a1.2 1.2 0 0 0 0-2L9.8 3.6A1.2 1.2 0 0 0 8 4.6z" />,
)

export const ArrowUp = wrap(
  <path d="M12 3a1.4 1.4 0 0 1 1 .4l6 6a1.4 1.4 0 0 1-2 2l-3.6-3.6v11.8a1.4 1.4 0 0 1-2.8 0V7.8L7 11.4a1.4 1.4 0 0 1-2-2l6-6a1.4 1.4 0 0 1 1-.4z" />,
)

export const Eye = wrap(
  <path d="M12 5c5.4 0 9 4.6 9.9 6.2a1.6 1.6 0 0 1 0 1.6C21 14.4 17.4 19 12 19S3 14.4 2.1 12.8a1.6 1.6 0 0 1 0-1.6C3 9.6 6.6 5 12 5zm0 3.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z" />,
  true,
)

// ───────── propios del editor ─────────
export const MoreGlyph = wrap(<>
  <circle cx="5" cy="12" r="2.2" />
  <circle cx="12" cy="12" r="2.2" />
  <circle cx="19" cy="12" r="2.2" />
</>)

export const CopyGlyph = wrap(<>
  <rect x="8" y="8" width="13" height="13" rx="3" />
  <path d="M6 16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1h-2.4V5.4H5.4v8.2H6z" />
</>)

export const LinkGlyph = wrap(
  <path d="M10.6 7.2 13 4.8a5 5 0 0 1 7.1 7.1l-2.4 2.4-1.8-1.8 2.4-2.4a2.4 2.4 0 0 0-3.4-3.4L12.4 9zM13.4 16.8 11 19.2a5 5 0 0 1-7.1-7.1l2.4-2.4 1.8 1.8-2.4 2.4a2.4 2.4 0 0 0 3.4 3.4l2.4-2.4zm-5-1.1 7.3-7.3 1.8 1.8-7.3 7.3z" />,
)

export const ExternalGlyph = wrap(<>
  <path d="M13 3h8v8h-2.6V7.4l-7.5 7.5-1.8-1.8 7.5-7.5H13z" />
  <path d="M5 5h5v2.6H5.6v10.8h10.8V14H19v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" />
</>)

export const BulbGlyph = wrap(<>
  <path d="M12 2a7 7 0 0 1 4.2 12.6c-.7.5-1.2 1.3-1.2 2.2v.4H9v-.4c0-.9-.5-1.7-1.2-2.2A7 7 0 0 1 12 2z" />
  <rect x="9" y="18.4" width="6" height="2" rx="1" />
  <rect x="10" y="21" width="4" height="1.6" rx=".8" />
</>)

export const CodeGlyph = wrap(<>
  <path d="M8.3 6.3a1.3 1.3 0 0 1 0 1.8L4.4 12l3.9 3.9a1.3 1.3 0 1 1-1.8 1.8l-4.8-4.8a1.3 1.3 0 0 1 0-1.8l4.8-4.8a1.3 1.3 0 0 1 1.8 0zM15.7 6.3a1.3 1.3 0 0 1 1.8 0l4.8 4.8a1.3 1.3 0 0 1 0 1.8l-4.8 4.8a1.3 1.3 0 1 1-1.8-1.8l3.9-3.9-3.9-3.9a1.3 1.3 0 0 1 0-1.8z" />
</>)

export const UsersGlyph = wrap(<>
  <circle cx="9" cy="7.5" r="3.8" />
  <path d="M2 19.2c0-3.6 3.1-6.2 7-6.2s7 2.6 7 6.2c0 .7-.5 1.3-1.2 1.3H3.2C2.5 20.5 2 19.9 2 19.2z" />
  <circle cx="17.2" cy="8.4" r="3" />
  <path d="M17.6 13.1c2.6.3 4.4 2.3 4.4 4.9 0 .6-.4 1-1 1h-3.4c0-2.3-.9-4.4-2.4-5.8.8-.1 1.6-.1 2.4-.1z" />
</>)

export const BookGlyph = wrap(<>
  <path d="M3 5.2C3 4 4 3 5.2 3H11v17H5.2A2.2 2.2 0 0 1 3 17.8z" />
  <path d="M13 3h5.8C20 3 21 4 21 5.2v12.6c0 1.2-1 2.2-2.2 2.2H13z" />
</>)

export const FolderGlyph = wrap(
  <path d="M2.5 6.2C2.5 5 3.5 4 4.7 4h4.6c.6 0 1.1.2 1.5.6L12.3 6h7a2.2 2.2 0 0 1 2.2 2.2v9.6a2.2 2.2 0 0 1-2.2 2.2H4.7a2.2 2.2 0 0 1-2.2-2.2z" />,
)

export const DownloadGlyph = wrap(<>
  <path d="M12 2.6c.7 0 1.3.6 1.3 1.3v8.2l2.6-2.6a1.3 1.3 0 1 1 1.8 1.8l-4.8 4.8a1.3 1.3 0 0 1-1.8 0l-4.8-4.8a1.3 1.3 0 1 1 1.8-1.8l2.6 2.6V3.9c0-.7.6-1.3 1.3-1.3z" />
  <rect x="3.5" y="18" width="17" height="2.8" rx="1.4" />
</>)

export const InfoGlyph = wrap(
  <path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zm-1.3 7.7v7h2.6v-7zM12 5.8a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />,
  true,
)

export const GlobeGlyph = wrap(
  <path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zm-2.3 2.8A7 7 0 0 0 5.1 10.7h3.1c.2-2 .7-3.9 1.5-5.4zm4.6 0c.8 1.5 1.3 3.4 1.5 5.4h3.1a7 7 0 0 0-4.6-5.4zM12 5.2c-.8 1.2-1.4 3.2-1.6 5.5h3.2c-.2-2.3-.8-4.3-1.6-5.5zm-6.9 8.1a7 7 0 0 0 4.6 5.4c-.8-1.5-1.3-3.4-1.5-5.4zm5.3 0c.2 2.3.8 4.3 1.6 5.5.8-1.2 1.4-3.2 1.6-5.5zm5.4 0c-.2 2-.7 3.9-1.5 5.4a7 7 0 0 0 4.6-5.4z" />,
  true,
)

export const ClockGlyph = wrap(
  <path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zm-1.3 4.3v6.1l4.5 2.7 1.3-2.2-3.2-1.9V6.8z" />,
  true,
)

export const FlaskGlyph = wrap(
  <path d="M8.5 2.5h7v2.4h-1.1v4.4l5.4 9a2 2 0 0 1-1.7 3.2H5.9a2 2 0 0 1-1.7-3.2l5.4-9V4.9H8.5zm3.6 2.4v5.1L9.9 13.8h4.2L12 10z" />,
  true,
)

export const CloudGlyph = wrap(
  <path d="M7 19.5a5 5 0 0 1-.6-10 6.5 6.5 0 0 1 12.3 1.6A4.3 4.3 0 0 1 18 19.5z" />,
)

export const SaveGlyph = wrap(
  <path d="M5 3h11.2c.5 0 1 .2 1.4.6l2.8 2.8c.4.4.6.9.6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 2.4v4.2h8.6V5.4zM12 13a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z" />,
  true,
)
