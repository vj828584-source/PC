import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Loader2, Sparkles, Upload } from 'lucide-react';
import type { ArtistProfile, PageRoute, WorkshopItem } from '../lib/types';

interface PaletteSwatch {
  name: string;
  hex: string;
}

interface MatchItem {
  id: string;
  reason: string;
}

export interface ArtAnalysisResult {
  artStyle: string;
  mediumEstimate: string;
  skillLevel: string;
  compositionNotes: string;
  encouragingFeedback: string;
  dominantPalette: PaletteSwatch[];
  matchedCategories: string[];
  artistMatches: MatchItem[];
  workshopMatches: MatchItem[];
}

interface ArtMatcherProps {
  artists: ArtistProfile[];
  workshops: WorkshopItem[];
  navigate: (next: PageRoute) => void;
  incomingImage?: { dataUrl: string; mimeType: string; seq: number } | null;
}

export const ArtMatcher: React.FC<ArtMatcherProps> = ({
  artists,
  workshops,
  navigate,
  incomingImage,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/png');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ArtAnalysisResult | null>(null);

  const runAnalysis = async (dataUrl: string, mime: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch('/api/analyze-art', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: mime,
          artists: artists.slice(0, 12).map((a) => ({
            id: a.id,
            slug: a.slug,
            name: a.name,
            specializations: a.specializations,
            location: a.location,
          })),
          workshops: workshops.slice(0, 12).map((w) => ({
            id: w.id,
            title: w.title,
            category: w.category,
            skillLevel: w.skillLevel,
            format: w.format,
          })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Could not analyze this image right now.');
      }
      setResult(payload.analysis as ArtAnalysisResult);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to reach the artwork analysis service.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!incomingImage) return;
    setPreviewUrl(incomingImage.dataUrl);
    setMimeType(incomingImage.mimeType);
    runAnalysis(incomingImage.dataUrl, incomingImage.mimeType);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incomingImage?.seq]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid PNG, JPEG, or WebP image.');
      return;
    }
    if (file.size > 4.5 * 1024 * 1024) {
      setError('Please upload an image smaller than 4.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setPreviewUrl(dataUrl);
      setMimeType(file.type || 'image/jpeg');
      runAnalysis(dataUrl, file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Left: Upload Surface */}
      <div className="lg:col-span-5 flex flex-col justify-between bg-[#F6F0E5] border-2 border-[#19191B] p-6 sm:p-8">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#465BEA] font-semibold mb-2">
            Visual Style Discovery
          </p>
          <h3 className="font-cave text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#19191B] mb-3">
            Upload a Photo or Sketch
          </h3>
          <p className="text-sm text-[#555049] leading-relaxed mb-6">
            Upload any painting, notebook sketch, or interior photograph — or send your stroke study
            from the canvas above — to discover matching Painting Cave artists, styles, and
            upcoming workshops.
          </p>

          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full aspect-[4/3] border-2 border-dashed border-[#465BEA] bg-[#FAF6EE] hover:bg-[#B9A7E8]/15 transition-colors flex flex-col items-center justify-center p-4 overflow-hidden cursor-pointer"
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Uploaded artwork preview"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-center space-y-2.5">
                <Upload size={26} className="mx-auto text-[#465BEA]" />
                <span className="block text-sm font-semibold text-[#19191B]">
                  Choose Image or Sketch
                </span>
                <span className="block text-xs text-[#555049]">
                  PNG, JPEG, or WebP · Max 4.5 MB
                </span>
              </div>
            )}
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="px-5 py-2.5 bg-[#19191B] text-[#D5F16A] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#465BEA] hover:text-[#F6F0E5] transition-colors cursor-pointer"
          >
            {previewUrl ? 'Upload Another Image' : 'Select Artwork'}
          </button>
          {previewUrl && !loading && (
            <button
              type="button"
              onClick={() => runAnalysis(previewUrl, mimeType)}
              className="px-4 py-2.5 border-2 border-[#19191B] text-[#19191B] text-xs font-semibold hover:bg-[#D5F16A] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles size={13} />
              Re-Analyze
            </button>
          )}
        </div>
      </div>

      {/* Right: Curatorial Analysis Output */}
      <div className="lg:col-span-7 border-2 border-[#19191B] bg-[#F6F0E5] p-6 sm:p-8 flex flex-col justify-center">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <Loader2 size={28} className="mx-auto animate-spin text-[#465BEA]" />
            <p className="font-cave text-xl font-bold text-[#19191B]">Reading brushstroke, tone &amp; palette...</p>
            <p className="text-xs text-[#555049]">Matching visual character to Painting Cave studios.</p>
          </div>
        ) : error ? (
          <div className="py-10 px-4 border-2 border-[#FF6655] bg-[#FF6655]/10 space-y-2">
            <p className="text-sm font-semibold text-[#19191B]">Analysis Unavailable</p>
            <p className="text-sm text-[#555049] leading-relaxed">{error}</p>
          </div>
        ) : !result ? (
          <div className="py-12 space-y-4 max-w-md">
            <p className="font-atelier italic text-3xl sm:text-4xl text-[#19191B]">
              Every line carries a studio lineage.
            </p>
            <p className="text-sm text-[#555049] leading-relaxed">
              Once you upload an artwork or paint on the canvas above, our curator analysis will
              surface its dominant palette, estimated medium, composition notes, matching artists,
              and recommended upcoming workshops.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="pb-5 border-b border-[#19191B]/15">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#465BEA] mb-1">
                {result.mediumEstimate} · {result.skillLevel}
              </p>
              <h4 className="font-cave text-3xl font-bold text-[#19191B] mb-2">{result.artStyle}</h4>
              <p className="text-sm text-[#555049] leading-relaxed">{result.compositionNotes}</p>
            </div>

            {result.dominantPalette.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#19191B] mb-2.5">Detected Palette</p>
                <div className="flex flex-wrap gap-4">
                  {result.dominantPalette.slice(0, 4).map((sw) => (
                    <div key={`${sw.name}-${sw.hex}`} className="flex items-center gap-2 text-xs">
                      <span
                        className="w-6 h-6 border border-[#19191B] shrink-0"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <div>
                        <span className="block text-[#19191B] font-medium">{sw.name}</span>
                        <span className="font-mono text-[11px] text-[#555049]">{sw.hex}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 bg-[#D5F16A]/35 border border-[#19191B] text-xs text-[#19191B] leading-relaxed">
              <span className="font-semibold">Curator Note: </span>
              {result.encouragingFeedback}
            </div>

            {result.matchedCategories.length > 0 && (
              <div className="text-xs text-[#555049]">
                <span className="font-semibold text-[#19191B]">Related Disciplines: </span>
                {result.matchedCategories.join(' · ')}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {result.artistMatches.slice(0, 2).map((m) => {
                const artist = artists.find((a) => a.id === m.id);
                if (!artist) return null;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => navigate({ page: 'artist-detail', slug: artist.slug })}
                    className="text-left p-4 border-2 border-[#19191B] hover:bg-[#465BEA] hover:text-[#F6F0E5] transition-colors cursor-pointer bg-[#FAF6EE] group"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#465BEA] group-hover:text-[#D5F16A] font-semibold mb-1">Matching Artist</p>
                    <p className="font-cave text-lg font-bold text-[#19191B] group-hover:text-[#F6F0E5]">{artist.name}</p>
                    <p className="text-xs text-[#555049] group-hover:text-[#F6F0E5]/85 mt-1 line-clamp-2">{m.reason}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#19191B] group-hover:text-[#D5F16A]">
                      View Portfolio <ArrowRight size={12} />
                    </span>
                  </button>
                );
              })}

              {result.workshopMatches.slice(0, 2).map((m) => {
                const ws = workshops.find((w) => w.id === m.id);
                if (!ws) return null;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => navigate({ page: 'workshop-detail', id: ws.id })}
                    className="text-left p-4 border-2 border-[#19191B] hover:bg-[#D5F16A] transition-colors cursor-pointer bg-[#FAF6EE] group"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FF6655] group-hover:text-[#19191B] font-semibold mb-1">Recommended Workshop</p>
                    <p className="font-cave text-lg font-bold text-[#19191B]">{ws.title}</p>
                    <p className="text-xs text-[#555049] group-hover:text-[#19191B]/80 mt-1 line-clamp-2">{m.reason}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#19191B]">
                      View Workshop <ArrowRight size={12} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
