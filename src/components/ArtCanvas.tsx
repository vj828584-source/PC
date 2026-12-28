import React, { useState } from 'react';
import type { ArtMotif, PaletteKey } from '../lib/types';
import { resolveArtworkImage } from '../data/imageLibrary';

export const PALETTES: Record<PaletteKey, { bg: string; a: string; b: string; c: string; ink: string }> = {
  'cave-gold': { bg: '#F6F0E5', a: '#D5F16A', b: '#19191B', c: '#FF6655', ink: '#19191B' },
  cerulean: { bg: '#EEF1FE', a: '#465BEA', b: '#19191B', c: '#D5F16A', ink: '#19191B' },
  vermilion: { bg: '#FFF0ED', a: '#FF6655', b: '#C77A45', c: '#B9A7E8', ink: '#19191B' },
  forest: { bg: '#F2F9DC', a: '#D5F16A', b: '#19191B', c: '#465BEA', ink: '#19191B' },
  charcoal: { bg: '#ECE3D3', a: '#19191B', b: '#465BEA', c: '#FF6655', ink: '#19191B' },
  'amber-dusk': { bg: '#F4EFFB', a: '#B9A7E8', b: '#C77A45', c: '#FF6655', ink: '#19191B' },
};

interface ArtCanvasProps {
  motif?: ArtMotif;
  palette?: PaletteKey;
  imageUrl?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  showFrame?: boolean;
  usePhotoFallback?: boolean;
}

export const ArtCanvas: React.FC<ArtCanvasProps> = ({
  motif = 'abstract-ochre',
  palette = 'cave-gold',
  imageUrl,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  showFrame = false,
  usePhotoFallback = true,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const p = PALETTES[palette] || PALETTES['cave-gold'];
  const resolvedSrc = imageUrl || (usePhotoFallback ? resolveArtworkImage(undefined, motif) : undefined);

  if (resolvedSrc && !imgFailed && (resolvedSrc.startsWith('https://') || resolvedSrc.startsWith('http://') || resolvedSrc.startsWith('/'))) {
    return (
      <div
        className={`relative overflow-hidden bg-[#ECE3D3] ${aspectClass} ${
          showFrame ? 'p-3 bg-[#F6F0E5] border-2 border-[#19191B]' : ''
        } ${className}`}
      >
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden ${aspectClass} ${
        showFrame ? 'p-2.5 bg-[#F6F0E5] border-2 border-[#19191B]' : ''
      } ${className}`}
      style={{ backgroundColor: p.bg }}
    >
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="w-full h-full block">
        <rect width="400" height="300" fill={p.bg} />

        {/* Subtle canvas weave pattern */}
        <defs>
          <pattern id={`grain-${motif}-${palette}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.6" fill={p.ink} opacity="0.06" />
            <circle cx="10" cy="9" r="0.5" fill={p.ink} opacity="0.05" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill={`url(#grain-${motif}-${palette})`} />

        {motif === 'cave-horizon' && (
          <g>
            <circle cx="205" cy="142" r="68" fill={p.a} opacity="0.92" />
            <circle cx="205" cy="142" r="42" fill="#FFF7E3" opacity="0.85" />
            <path d="M0 300 L0 110 Q60 40 160 65 Q235 12 315 62 Q380 55 400 130 L400 300 L315 300 Q305 170 250 138 Q200 100 150 142 Q96 185 88 300 Z" fill={p.ink} />
            <path d="M88 260 Q145 210 205 228 Q265 205 316 258 L316 300 L88 300 Z" fill={p.c} opacity="0.9" />
            <path d="M128 282 Q200 245 278 284" stroke="#FFF7E3" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
            <path d="M326 62 Q348 36 364 48" stroke={p.a} strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M342 86 Q370 72 380 86" stroke={p.c} strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>
        )}

        {motif === 'abstract-ochre' && (
          <g>
            <path d="M-10 215 Q90 120 205 165 T420 110 L420 310 L-10 310 Z" fill={p.a} opacity="0.82" />
            <ellipse cx="135" cy="112" rx="76" ry="52" fill={p.c} opacity="0.86" transform="rotate(-14 135 112)" />
            <path d="M210 42 C295 36, 358 122, 315 198 C275 268, 178 242, 195 162 C205 118, 168 46, 210 42 Z" fill={p.b} opacity="0.78" />
            <path d="M62 238 Q168 188 270 215 Q325 228 355 186" stroke={p.ink} strokeWidth="9" fill="none" strokeLinecap="round" />
            <circle cx="96" cy="96" r="14" fill="#FFF9EC" opacity="0.92" />
            <path d="M250 86 L310 148 M268 74 L322 132" stroke="#FFF9EC" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
          </g>
        )}

        {motif === 'botanical-wash' && (
          <g>
            <ellipse cx="200" cy="160" rx="140" ry="110" fill={p.a} opacity="0.16" />
            <path d="M196 292 C192 225, 206 145, 214 58" stroke={p.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M204 195 C140 190, 96 148, 112 110 C152 108, 194 146, 204 195 Z" fill={p.a} opacity="0.88" />
            <path d="M209 148 C276 140, 318 98, 298 62 C260 66, 222 104, 209 148 Z" fill={p.c} opacity="0.85" />
            <path d="M200 240 C258 232, 304 202, 298 164 C258 172, 218 202, 200 240 Z" fill={p.b} opacity="0.72" />
            <path d="M206 108 C162 88, 144 50, 168 28 C196 42, 208 74, 206 108 Z" fill={p.a} opacity="0.72" />
            <circle cx="118" cy="212" r="24" fill={p.c} opacity="0.22" />
            <circle cx="294" cy="134" r="10" fill="#FFF9EC" opacity="0.85" />
          </g>
        )}

        {motif === 'cobalt-waves' && (
          <g>
            <circle cx="296" cy="78" r="34" fill={p.c} opacity="0.92" />
            <path d="M-10 155 Q65 95 140 148 T290 132 T415 152 L415 310 L-10 310 Z" fill={p.a} opacity="0.9" />
            <path d="M-10 202 Q75 152 162 198 T334 185 T415 206 L415 310 L-10 310 Z" fill={p.b} opacity="0.88" />
            <path d="M-10 246 Q85 210 185 246 T380 232 L415 248 L415 310 L-10 310 Z" fill={p.ink} opacity="0.86" />
            <path d="M40 170 Q105 135 162 164 M210 158 Q265 130 322 154 M96 220 Q155 198 214 222" stroke="#FFFDF7" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.7" />
          </g>
        )}

        {motif === 'charcoal-study' && (
          <g>
            <rect x="44" y="34" width="312" height="232" fill="#F5F2EB" stroke={p.ink} strokeWidth="1.5" opacity="0.7" />
            <ellipse cx="182" cy="196" rx="74" ry="52" fill={p.b} opacity="0.34" />
            <path d="M138 232 C122 175, 134 95, 186 78 C236 62, 266 122, 250 188 C238 230, 178 258, 138 232 Z" fill={p.ink} opacity="0.88" />
            <path d="M196 86 C234 98, 250 144, 232 194 C216 222, 186 228, 176 218 C210 198, 224 146, 196 86 Z" fill="#F5F2EB" opacity="0.65" />
            <path d="M68 238 L334 222" stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
            <circle cx="294" cy="96" r="24" fill={p.c} opacity="0.78" />
          </g>
        )}

        {motif === 'fluid-terracotta' && (
          <g>
            <path d="M0 0 C110 48, 165 110, 118 190 C84 248, 150 282, 240 300 L0 300 Z" fill={p.a} opacity="0.88" />
            <path d="M400 0 C310 58, 252 128, 304 202 C338 250, 290 292, 220 300 L400 300 Z" fill={p.b} opacity="0.85" />
            <path d="M150 20 C215 62, 230 148, 184 218 C154 264, 188 292, 212 300" stroke="#FFF9EE" strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.75" />
            <circle cx="212" cy="112" r="26" fill={p.c} opacity="0.85" />
            <circle cx="272" cy="212" r="14" fill="#FFF9EE" opacity="0.88" />
          </g>
        )}

        {motif === 'kids-constellation' && (
          <g>
            <circle cx="96" cy="86" r="38" fill={p.a} opacity="0.92" />
            <circle cx="304" cy="110" r="24" fill={p.c} opacity="0.9" />
            <path d="M42 260 Q116 150 198 205 T368 175 L400 300 L0 300 Z" fill={p.b} opacity="0.9" />
            <polygon points="200,52 212,86 248,86 218,108 228,142 200,122 172,142 182,108 152,86 188,86" fill="#D94B26" />
            <circle cx="144" cy="196" r="12" fill="#FFFDF5" />
            <circle cx="274" cy="222" r="18" fill={p.a} />
            <path d="M72 222 Q112 174 152 212" stroke="#FFFDF5" strokeWidth="5" fill="none" strokeLinecap="round" />
            <circle cx="338" cy="64" r="7" fill={p.ink} />
          </g>
        )}

        {motif === 'portrait-lines' && (
          <g>
            <rect x="78" y="34" width="244" height="232" rx="122" fill={p.a} opacity="0.22" />
            <circle cx="222" cy="134" r="56" fill={p.c} opacity="0.45" />
            <path d="M168 258 C166 206, 178 190, 198 182 C164 166, 160 108, 192 86 C228 60, 268 88, 256 142 C250 166, 232 180, 214 184 C236 190, 252 210, 258 258" stroke={p.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M188 128 Q198 120 208 128 M224 128 Q232 121 240 128" stroke={p.ink} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M214 134 Q206 154 222 154" stroke={p.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M204 166 Q218 174 232 164" stroke={p.b} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </g>
        )}

        {motif === 'caricature-ink' && (
          <g>
            <circle cx="204" cy="146" r="108" fill={p.a} opacity="0.18" />
            <path d="M126 112 C118 52, 268 38, 282 108 C294 166, 258 214, 200 218 C144 222, 134 168, 126 112 Z" fill="#FFFBF0" stroke={p.ink} strokeWidth="5" />
            <path d="M120 106 Q168 36 226 68 Q264 46 286 96" stroke={p.ink} strokeWidth="14" fill="none" strokeLinecap="round" />
            <circle cx="174" cy="128" r="18" fill="#FFFDF7" stroke={p.ink} strokeWidth="4" />
            <circle cx="236" cy="128" r="22" fill="#FFFDF7" stroke={p.ink} strokeWidth="4" />
            <circle cx="178" cy="128" r="6" fill={p.ink} />
            <circle cx="232" cy="128" r="7" fill={p.ink} />
            <path d="M192 128 L214 128" stroke={p.ink} strokeWidth="4" />
            <path d="M158 172 Q204 206 254 166" stroke={p.b} strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M156 248 Q204 216 254 248" stroke={p.c} strokeWidth="16" fill="none" strokeLinecap="round" />
          </g>
        )}

        {motif === 'sculpture-arches' && (
          <g>
            <path d="M56 300 L56 150 A62 62 0 0 1 180 150 L180 300 Z" fill={p.a} opacity="0.88" />
            <path d="M148 300 L148 112 A76 76 0 0 1 300 112 L300 300 Z" fill={p.ink} opacity="0.92" />
            <path d="M210 300 L210 176 A56 56 0 0 1 322 176 L322 300 Z" fill={p.c} opacity="0.9" />
            <circle cx="118" cy="92" r="22" fill={p.b} />
            <path d="M178 212 A46 46 0 0 1 270 212 L270 300 L178 300 Z" fill={p.bg} opacity="0.95" />
          </g>
        )}

        {motif === 'digital-prism' && (
          <g>
            <polygon points="200,28 340,148 200,268 60,148" fill={p.a} opacity="0.85" />
            <polygon points="200,28 340,148 200,152" fill={p.c} opacity="0.92" />
            <polygon points="200,28 60,148 200,152" fill={p.b} opacity="0.72" />
            <polygon points="200,152 340,148 200,268" fill={p.ink} opacity="0.86" />
            <circle cx="200" cy="148" r="28" fill="#FFF9EE" />
          </g>
        )}

        {motif === 'resin-geode' && (
          <g>
            <path d="M40 160 C28 70, 148 18, 250 42 C350 66, 384 166, 326 238 C264 312, 56 266, 40 160 Z" fill={p.ink} />
            <path d="M68 158 C58 92, 152 46, 238 66 C322 86, 352 162, 304 220 C252 280, 82 242, 68 158 Z" fill={p.c} />
            <path d="M104 156 C98 112, 162 80, 224 94 C288 108, 306 164, 272 204 C236 248, 114 218, 104 156 Z" fill={p.a} />
            <path d="M148 152 C146 128, 180 112, 214 120 C248 128, 258 158, 238 180 C216 204, 152 186, 148 152 Z" fill="#FFF9EE" />
            <path d="M72 152 Q188 104 328 168" stroke="#E5B95C" strokeWidth="3.5" fill="none" opacity="0.9" />
          </g>
        )}
      </svg>
    </div>
  );
};
