import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Eraser, Redo2, RotateCcw, Sparkles, Undo2 } from 'lucide-react';

export type BrushType = 'acrylic' | 'watercolour' | 'charcoal' | 'calligraphy' | 'knife' | 'eraser';

interface InteractiveCanvasProps {
  onSendToAnalyzer?: (dataUrl: string, mimeType: string) => void;
}

const BRUSHES: { id: BrushType; label: string; hint: string }[] = [
  { id: 'acrylic', label: 'Acrylic', hint: 'Smooth bristle stroke' },
  { id: 'watercolour', label: 'Watercolour', hint: 'Translucent soft bloom' },
  { id: 'charcoal', label: 'Charcoal', hint: 'Dry textured grain' },
  { id: 'calligraphy', label: 'Ink Nib', hint: 'Angled calligraphic edge' },
  { id: 'knife', label: 'Palette Knife', hint: 'Flat impasto blade' },
  { id: 'eraser', label: 'Eraser', hint: 'Restore ivory paper' },
];

const PIGMENTS: { name: string; hex: string }[] = [
  { name: 'Charcoal', hex: '#20201E' },
  { name: 'Burgundy', hex: '#713B42' },
  { name: 'Terracotta', hex: '#B96D51' },
  { name: 'Antique Gold', hex: '#B69A69' },
  { name: 'Cave Ochre', hex: '#C88A16' },
  { name: 'Sage', hex: '#929B85' },
  { name: 'Forest Ink', hex: '#1E5A46' },
  { name: 'Cerulean', hex: '#0E7490' },
  { name: 'Warm Chalk', hex: '#E6DEC8' },
];

const PAPER_BG = '#FAF6EE';
const MAX_HISTORY = 16;

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16) || 32;
  const g = parseInt(full.slice(2, 4), 16) || 32;
  const b = parseInt(full.slice(4, 6), 16) || 30;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const InteractiveCanvas: React.FC<InteractiveCanvasProps> = ({ onSendToAnalyzer }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<string[]>([]);
  const redoRef = useRef<string[]>([]);

  const [brush, setBrush] = useState<BrushType>('acrylic');
  const [color, setColor] = useState('#713B42');
  const [size, setSize] = useState(14);
  const [opacity, setOpacity] = useState(0.8);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const syncHistoryFlags = () => {
    setCanUndo(historyRef.current.length > 1);
    setCanRedo(redoRef.current.length > 0);
  };

  const initPaper = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = PAPER_BG;
    ctx.fillRect(0, 0, w, h);
    // Subtle organic paper grain dots
    ctx.fillStyle = 'rgba(32, 32, 30, 0.025)';
    for (let y = 8; y < h; y += 16) {
      for (let x = 8; x < w; x += 16) {
        if ((x * 13 + y * 7) % 5 === 0) {
          ctx.fillRect(x, y, 1.2, 1.2);
        }
      }
    }
  }, []);

  const pushSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    historyRef.current.push(url);
    if (historyRef.current.length > MAX_HISTORY) {
      historyRef.current.shift();
    }
    redoRef.current = [];
    syncHistoryFlags();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(300, Math.floor(container.clientWidth));
    const height = Math.max(320, Math.min(480, Math.floor(width * 0.52)));

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    initPaper(ctx, width, height);

    historyRef.current = [canvas.toDataURL('image/png')];
    redoRef.current = [];
    syncHistoryFlags();
  }, [initPaper]);

  const restoreDataUrl = (url: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const img = new Image();
    img.onload = () => {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    img.src = url;
  };

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const paintSegment = (
    ctx: CanvasRenderingContext2D,
    from: { x: number; y: number },
    to: { x: number; y: number }
  ) => {
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(dist / 2));

    ctx.save();
    if (brush === 'eraser') {
      ctx.strokeStyle = PAPER_BG;
      ctx.lineWidth = size * 1.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (brush === 'acrylic') {
      ctx.strokeStyle = hexToRgba(color, opacity);
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();

      // Subtle bristle highlight thread
      ctx.strokeStyle = hexToRgba('#FFFFFF', opacity * 0.14);
      ctx.lineWidth = Math.max(1, size * 0.18);
      ctx.beginPath();
      ctx.moveTo(from.x - size * 0.15, from.y - size * 0.15);
      ctx.lineTo(to.x - size * 0.15, to.y - size * 0.15);
      ctx.stroke();
    } else if (brush === 'watercolour') {
      for (let i = 0; i <= steps; i += 2) {
        const t = i / steps;
        const x = from.x + (to.x - from.x) * t;
        const y = from.y + (to.y - from.y) * t;
        const radius = size * (1.1 + Math.random() * 0.35);
        const grad = ctx.createRadialGradient(x, y, radius * 0.1, x, y, radius);
        grad.addColorStop(0, hexToRgba(color, opacity * 0.08));
        grad.addColorStop(0.75, hexToRgba(color, opacity * 0.045));
        grad.addColorStop(1, hexToRgba(color, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (brush === 'charcoal') {
      ctx.fillStyle = hexToRgba(color, opacity * 0.42);
      for (let i = 0; i < steps * 2; i++) {
        const t = Math.random();
        const x = from.x + (to.x - from.x) * t;
        const y = from.y + (to.y - from.y) * t;
        const count = Math.max(3, Math.floor(size * 0.6));
        for (let d = 0; d < count; d++) {
          const angle = Math.random() * Math.PI * 2;
          const r = Math.random() * size * 0.52;
          const grain = 0.8 + Math.random() * 1.4;
          ctx.fillRect(x + Math.cos(angle) * r, y + Math.sin(angle) * r, grain, grain);
        }
      }
    } else if (brush === 'calligraphy') {
      ctx.fillStyle = hexToRgba(color, opacity);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = from.x + (to.x - from.x) * t;
        const y = from.y + (to.y - from.y) * t;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-Math.PI / 5);
        ctx.fillRect(-size * 0.65, -Math.max(1, size * 0.14), size * 1.3, Math.max(2, size * 0.28));
        ctx.restore();
      }
    } else if (brush === 'knife') {
      for (let i = 0; i <= steps; i += 2) {
        const t = i / steps;
        const x = from.x + (to.x - from.x) * t;
        const y = from.y + (to.y - from.y) * t;
        ctx.fillStyle = hexToRgba(color, opacity * 0.72);
        ctx.fillRect(x - size * 0.9, y - size * 0.25, size * 1.8, size * 0.5);
        ctx.fillStyle = hexToRgba('#FAF6EE', opacity * 0.16);
        ctx.fillRect(x - size * 0.85, y - size * 0.25, size * 1.7, 1.5);
      }
    }

    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const pos = getPointerPos(e);
    isDrawingRef.current = true;
    lastPosRef.current = pos;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      paintSegment(ctx, pos, { x: pos.x + 0.2, y: pos.y + 0.2 });
    }
    setHasStrokes(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPosRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPointerPos(e);
    paintSegment(ctx, lastPosRef.current, pos);
    lastPosRef.current = pos;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPosRef.current = null;
    pushSnapshot();
  };

  const handleUndo = () => {
    if (historyRef.current.length <= 1) return;
    const current = historyRef.current.pop();
    if (current) redoRef.current.push(current);
    const prev = historyRef.current[historyRef.current.length - 1];
    if (prev) restoreDataUrl(prev);
    syncHistoryFlags();
  };

  const handleRedo = () => {
    const next = redoRef.current.pop();
    if (!next) return;
    historyRef.current.push(next);
    restoreDataUrl(next);
    syncHistoryFlags();
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    initPaper(ctx, w, h);
    setHasStrokes(false);
    pushSnapshot();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'painting-cave-sketch.png';
    a.click();
  };

  const handleAnalyze = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onSendToAnalyzer) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSendToAnalyzer(dataUrl, 'image/png');
  };

  return (
    <div className="bg-[#F5F1E9] border border-[#E3DACB]">
      {/* Studio Toolbar */}
      <div className="px-5 py-4 border-b border-[#E3DACB] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Brush selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          {BRUSHES.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBrush(b.id)}
              title={b.hint}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                brush === b.id
                  ? 'bg-[#20201E] text-[#F5F1E9]'
                  : 'bg-[#FBF9F5] border border-[#E3DACB] text-[#57534E] hover:text-[#20201E]'
              }`}
            >
              {b.id === 'eraser' ? (
                <span className="inline-flex items-center gap-1.5">
                  <Eraser size={13} />
                  {b.label}
                </span>
              ) : (
                b.label
              )}
            </button>
          ))}
        </div>

        {/* History & utility actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="p-2 border border-[#D6CEBE] bg-[#FBF9F5] text-[#20201E] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Undo"
            title="Undo"
          >
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            className="p-2 border border-[#D6CEBE] bg-[#FBF9F5] text-[#20201E] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Redo"
            title="Redo"
          >
            <Redo2 size={15} />
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="p-2 border border-[#D6CEBE] bg-[#FBF9F5] text-[#20201E] hover:bg-[#EBE5D8] cursor-pointer"
            aria-label="Clear canvas"
            title="Clear canvas"
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-3 py-2 border border-[#D6CEBE] bg-[#FBF9F5] text-xs font-medium text-[#20201E] inline-flex items-center gap-1.5 hover:bg-[#EBE5D8] cursor-pointer whitespace-nowrap"
          >
            <Download size={14} />
            Save PNG
          </button>
          {onSendToAnalyzer && (
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!hasStrokes}
              className="px-4 py-2 bg-[#713B42] text-[#F5F1E9] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#5B2E34] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Sparkles size={14} />
              Match My Painting
            </button>
          )}
        </div>
      </div>

      {/* Canvas Surface */}
      <div ref={containerRef} className="relative w-full bg-[#FAF6EE] touch-none select-none">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="block w-full cursor-crosshair"
        />
        {!hasStrokes && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p className="font-atelier italic text-2xl sm:text-3xl text-[#20201E]/30 px-4 text-center">
              Draw a line, test a wash, or mix pigments directly on this canvas.
            </p>
          </div>
        )}
      </div>

      {/* Pigment & Stroke Controls */}
      <div className="px-5 py-4 border-t border-[#E3DACB] bg-[#FBF9F5] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs text-[#57534E] mr-1">Pigments</span>
          {PIGMENTS.map((p) => (
            <button
              key={p.hex}
              type="button"
              onClick={() => {
                setColor(p.hex);
                if (brush === 'eraser') setBrush('acrylic');
              }}
              aria-label={`Select ${p.name}`}
              title={p.name}
              className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                color === p.hex && brush !== 'eraser'
                  ? 'border-[#20201E] scale-110 ring-2 ring-[#B69A69]/60'
                  : 'border-[#D6CEBE] hover:scale-105'
              }`}
              style={{ backgroundColor: p.hex }}
            />
          ))}
          <label className="inline-flex items-center gap-1.5 text-xs text-[#57534E] ml-1 cursor-pointer">
            <span>Custom</span>
            <input
              type="color"
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
                if (brush === 'eraser') setBrush('acrylic');
              }}
              className="w-7 h-7 border border-[#D6CEBE] bg-transparent cursor-pointer"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#57534E]">
          <label className="flex items-center gap-3">
            <span>Size</span>
            <input
              type="range"
              min={2}
              max={64}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-24 accent-[#713B42] cursor-pointer"
            />
            <span className="font-mono tabular-nums text-[#20201E] w-8">{size}px</span>
          </label>
          <label className="flex items-center gap-3">
            <span>Opacity</span>
            <input
              type="range"
              min={10}
              max={100}
              value={Math.round(opacity * 100)}
              onChange={(e) => setOpacity(Number(e.target.value) / 100)}
              className="w-24 accent-[#713B42] cursor-pointer"
            />
            <span className="font-mono tabular-nums text-[#20201E] w-10">
              {Math.round(opacity * 100)}%
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
