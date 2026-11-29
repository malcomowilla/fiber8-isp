// HotspotTemplateGallery.jsx
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, RefreshCw, Maximize2 } from 'lucide-react';
import { PAGE_PRESETS, PRESET_CATEGORIES, mergePreset } from './hotspotDesignTemplates';

const DEVICE_W = 340;
const DEVICE_H = 640;
const BORDER = 5;

// preview html is cached per preset + the parts of the design the admin owns
const htmlCache = new Map();

const buildPreviewDesign = (design, preset) => {
  const merged = mergePreset(design, preset);
  // sample ad overlay would cover the layout, so it is left out of gallery previews
  return { ...merged, features: { ...(merged.features || {}), show_ads: false } };
};

function usePresetHtml(design, preset, enabled, headers) {
  const key = useMemo(
    () => `${preset.id}|${JSON.stringify([design.header, design.footer, design.features, design.layout?.section_order])}`,
    [preset.id, design.header, design.footer, design.features, design.layout?.section_order]
  );
  const [html, setHtml] = useState(() => htmlCache.get(key) || '');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const cached = htmlCache.get(key);
    if (cached) { setHtml(cached); return; }
    let cancelled = false;
    setError(false);
    (async () => {
      try {
        const res = await fetch('/api/preview_page_design', {
          method: 'POST',
          headers,
          body: JSON.stringify({ page_design: buildPreviewDesign(design, preset) }),
        });
        if (!res.ok) throw new Error('preview failed');
        const text = await res.text();
        htmlCache.set(key, text);
        if (!cancelled) setHtml(text);
      } catch (_) {
        if (!cancelled) setError(true);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, key]);

  return { html, error };
}

// only start loading a preview once its card scrolls near the viewport
function useInView(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, ref]);
  return seen;
}

// The real page, rendered at phone size and scaled down to `width`.
function ScaledFrame({ html, error, width }) {
  const scale = width / DEVICE_W;
  return (
    <div
      className="relative mx-auto overflow-hidden bg-black shadow-lg"
      style={{
        width: width + BORDER * 2,
        height: DEVICE_H * scale + BORDER * 2,
        border: `${BORDER}px solid #1e293b`,
        borderRadius: 26,
      }}
    >
      {html ? (
        <iframe
          title="design preview"
          srcDoc={html}
          tabIndex={-1}
          style={{
            width: DEVICE_W, height: DEVICE_H, border: 'none', pointerEvents: 'none',
            transform: `scale(${scale})`, transformOrigin: 'top left',
          }}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">
          {error ? 'Preview unavailable' : <RefreshCw size={18} className="animate-spin" />}
        </div>
      )}
    </div>
  );
}

function PresetCard({ preset, design, active, headers, onUse, onOpen }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  const { html, error } = usePresetHtml(design, preset, seen, headers);

  return (
    <div
      ref={ref}
      className={`rounded-2xl border p-3 flex flex-col bg-white dark:bg-slate-900 ${
        active ? 'border-slate-900 dark:border-slate-100 ring-2 ring-slate-900/10 dark:ring-white/10' : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <button type="button" onClick={onOpen} className="group relative block" aria-label={`Preview ${preset.label} full size`}>
        <ScaledFrame html={html} error={error} width={200} />
        <span className="absolute inset-0 flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold text-white">
            <Maximize2 size={11} /> Full size
          </span>
        </span>
      </button>

      <div className="mt-3 flex-1">
        <p className="text-sm font-semibold flex items-center gap-2">
          {preset.label}
          {active && <Check size={14} />}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{preset.description}</p>
      </div>

      <button
        type="button"
        onClick={onUse}
        disabled={active}
        className="mt-3 w-full py-2 rounded-xl text-sm font-semibold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 disabled:opacity-50 disabled:cursor-default"
      >
        {active ? 'In use' : 'Use this design'}
      </button>
    </div>
  );
}

function FocusedPreview({ preset, design, active, headers, onUse, onClose }) {
  const { html, error } = usePresetHtml(design, preset, true, headers);
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-start md:items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="my-auto flex flex-col md:flex-row gap-6 items-center md:items-start rounded-2xl bg-white dark:bg-slate-900 p-6 max-w-2xl w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <ScaledFrame html={html} error={error} width={DEVICE_W} />
        <div className="flex-1 min-w-0 w-full">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-bold">{preset.label}</h3>
            <button type="button" onClick={onClose} aria-label="Close preview" className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white">
              <X size={18} />
            </button>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{preset.description}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
            Shown with your logo, network name, support details and section order. Colors, fonts and layout can still be fine-tuned after you apply it.
          </p>
          <button
            type="button"
            onClick={onUse}
            disabled={active}
            className="mt-5 w-full py-2.5 rounded-xl text-sm font-semibold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 disabled:opacity-50"
          >
            {active ? 'In use' : 'Use this design'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function HotspotTemplateGallery({ open, onClose, design, onApply, headers }) {
  const [category, setCategory] = useState('all');
  const [focused, setFocused] = useState(null);

  useEffect(() => {
    if (!open) { setFocused(null); return undefined; }
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (focused) setFocused(null); else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, focused, onClose]);

  const activeId = design?.style?.preset || null;
  const list = PAGE_PRESETS.filter((p) => category === 'all' || p.category === category);
  const isActive = (p) => (p.style || null) === activeId;

  const use = (preset) => {
    onApply(preset);
    setFocused(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans"
        >
          <div className="flex items-center justify-between gap-4 flex-wrap px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-lg font-bold">Design Gallery</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Every preview is the real hotspot page, with your logo and name. Tap one to see it full size.
              </p>
            </div>
            <button type="button" onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-medium hover:border-slate-400 dark:hover:border-slate-600">
              <X size={14} /> Close
            </button>
          </div>

          <div className="flex gap-2 flex-wrap px-6 py-3 border-b border-slate-200 dark:border-slate-800">
            {PRESET_CATEGORIES.map(([id, label]) => (
              <button key={id} type="button" onClick={() => setCategory(id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  category === id
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                }`}>
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
              {list.map((p) => (
                <PresetCard
                  key={p.id}
                  preset={p}
                  design={design}
                  active={isActive(p)}
                  headers={headers}
                  onUse={() => use(p)}
                  onOpen={() => setFocused(p)}
                />
              ))}
            </div>
          </div>

          <AnimatePresence>
            {focused && (
              <FocusedPreview
                key={focused.id}
                preset={focused}
                design={design}
                active={isActive(focused)}
                headers={headers}
                onUse={() => use(focused)}
                onClose={() => setFocused(null)}
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}