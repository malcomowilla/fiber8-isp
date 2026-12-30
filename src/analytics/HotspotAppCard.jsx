
import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Download, Copy, Check, Smartphone, ChevronDown } from 'lucide-react';

const APK_PATH = '/downloads/owitech-konnect.apk';
const ICON = '/owitech-icon.png';
const AUDIENCE = 'For your hotspot customers. Share the link so they can install it on their Android phones.';

function detectOS() {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return 'desktop';
}

export default function HotspotAppCard() {
  const [os] = useState(detectOS);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const still = useReducedMotion();
  const link = `${window.location.origin}${APK_PATH}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (_) {
      window.prompt('Copy this link', link);
    }
  };

  const note = {
    android: 'You are on Android. Download the app, then tap the file to install it.',
    ios: 'You are on iPhone or iPad. The app is Android only, but you can copy the link and send it to customers.',
    desktop: 'You are on a computer. Copy the link and open it on an Android phone.',
  }[os];

  const btn = 'flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold';

  return (
    <motion.section
      initial={still ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => e.stopPropagation()}
      className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5"
    >
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <motion.div
          animate={still ? undefined : { y: [0, -5, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          className="shrink-0 w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden"
        >
          {iconFailed
            ? <Smartphone size={28} className="text-slate-700" />
            : <img src={ICON} alt="" onError={() => setIconFailed(true)} className="w-full h-full object-contain" />}
        </motion.div>

        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Owitech Konnect app</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">{AUDIENCE}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{note}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {os === 'android' && (
            <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} href={APK_PATH} download="owitech-konnect.apk"
              className={`${btn} bg-orange-500 text-slate-950`}>
              <Download size={16} /> Download app
            </motion.a>
          )}
          <motion.button type="button" whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} onClick={copy}
            className={`${btn} border border-slate-300 dark:border-slate-600`}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Link copied' : 'Copy download link'}
          </motion.button>
        </div>
      </div>

      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="mt-3 flex items-center gap-1 text-sm font-semibold">
        How customers install it
        <motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={16} /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ol initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} className="overflow-hidden list-decimal pl-5 text-sm text-slate-600 dark:text-slate-400">
            <li className="mt-2">Open the link in Chrome on an Android phone.</li>
            <li>Tap Download anyway if asked, then Open.</li>
            <li>If blocked, tap Settings and turn on Allow from this source.</li>
            <li>Tap Install, then Open.</li>
          </motion.ol>
        )}
      </AnimatePresence>
    </motion.section>
  );
}