import { AnimatePresence, motion } from 'framer-motion';
import { Camera, UploadCloud, X } from 'lucide-react';
import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 2 * 1024 * 1024;
const OUTPUT_PX = 192;

export interface AvatarValue {
  /** Object URL for instant, full-quality preview. */
  previewUrl: string;
  /** Downscaled square JPEG data URL, safe to persist or send. */
  dataUrl: string;
}

/** Centre-crops an image to a square and downscales it to a compact JPEG data URL. */
async function toSquareDataUrl(src: string): Promise<string> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = OUTPUT_PX;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unsupported');
  ctx.drawImage(
    img,
    (img.naturalWidth - side) / 2,
    (img.naturalHeight - side) / 2,
    side,
    side,
    0,
    0,
    OUTPUT_PX,
    OUTPUT_PX,
  );
  return canvas.toDataURL('image/jpeg', 0.82);
}

interface AvatarUploadProps {
  value: AvatarValue | null;
  onChange: (value: AvatarValue | null) => void;
  fallbackInitials?: string;
}

export function AvatarUpload({ value, onChange, fallbackInitials }: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Free the object URL when it's replaced or the component unmounts.
  useEffect(() => {
    const url = value?.previewUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [value?.previewUrl]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setError('Use a JPG, PNG, WebP or GIF image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be 2 MB or smaller.');
      return;
    }
    setError(null);
    setProcessing(true);
    const previewUrl = URL.createObjectURL(file);
    try {
      const dataUrl = await toSquareDataUrl(previewUrl);
      onChange({ previewUrl, dataUrl });
    } catch {
      URL.revokeObjectURL(previewUrl);
      setError('That image couldn’t be read. Try another one.');
    } finally {
      setProcessing(false);
    }
  };

  const openPicker = () => inputRef.current?.click();

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPicker();
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="flex items-center gap-5">
      <div className="relative shrink-0">
        <div
          role="button"
          tabIndex={0}
          aria-label={value ? 'Change photo' : 'Add photo'}
          onClick={openPicker}
          onKeyDown={onKeyDown}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`group relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed bg-white/[0.02] outline-none transition focus-visible:ring-2 focus-visible:ring-blue-400/50 md:h-24 md:w-24 ${
            value ? 'border-transparent' : 'border-white/20 hover:border-blue-400/50 hover:shadow-[0_0_24px_rgba(59,130,246,0.2)]'
          } ${dragging ? 'border-blue-400/70 bg-blue-500/[0.06] shadow-[0_0_28px_rgba(59,130,246,0.3)]' : ''}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {value ? (
              <motion.img
                key={value.previewUrl}
                src={value.previewUrl}
                alt="Your photo"
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-1 text-neutral-400 transition-colors group-hover:text-blue-300"
              >
                {processing ? (
                  <UploadCloud className="h-6 w-6 animate-pulse" />
                ) : fallbackInitials ? (
                  <>
                    <span className="text-lg font-medium text-white/70">{fallbackInitials}</span>
                    <Camera className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    <Camera className="h-6 w-6" />
                    <span className="text-[10px] font-medium uppercase tracking-wider">Add Photo</span>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {value && (
            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/55 text-[10px] font-medium uppercase tracking-wider text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              Change Photo
            </div>
          )}
        </div>

        <AnimatePresence>
          {value && (
            <motion.button
              type="button"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              onClick={() => onChange(null)}
              aria-label="Remove photo"
              className="absolute -right-0.5 -top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-[#0B0D16] text-neutral-300 shadow-lg transition hover:border-blue-400/60 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </motion.button>
          )}
        </AnimatePresence>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = ''; // allow re-selecting the same file
          }}
        />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-medium text-white">Profile photo</p>
        <p className="mt-1 text-xs leading-relaxed text-neutral-400">
          Optional. Click or drop an image (max 2 MB).
          <br className="hidden sm:block" /> We’ll use your initials if you skip it.
        </p>
        {error && (
          <p role="alert" className="mt-1.5 text-xs text-rose-400">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
