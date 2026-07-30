"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowUp, Camera, Loader2, Mic, MicOff, Square, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import type { Attachment } from "@/lib/types";
import { cn, uid } from "@/lib/utils";

const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

export interface ComposerProps {
  disabled?: boolean;
  busy?: boolean;
  quickReplies?: string[];
  placeholder?: string;
  onSend: (text: string, attachments: Attachment[]) => void;
  onVoiceUsed?: () => void;
  onImageUsed?: () => void;
}

export function Composer({
  disabled,
  busy,
  quickReplies,
  placeholder = "Describe how you feel…",
  onSend,
  onVoiceUsed,
  onImageUsed,
}: ComposerProps) {
  const [text, setText] = React.useState("");
  const [attachments, setAttachments] = React.useState<Attachment[]>([]);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [reading, setReading] = React.useState(false);

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const speech = useSpeechRecognition();

  /* ---- pipe live transcript into the textarea ---- */
  const baseTextRef = React.useRef("");
  React.useEffect(() => {
    if (!speech.listening) return;
    const combined = `${baseTextRef.current} ${speech.transcript} ${speech.interim}`
      .replace(/\s+/g, " ")
      .trim();
    setText(combined);
  }, [speech.transcript, speech.interim, speech.listening]);

  /* ---- auto-grow ---- */
  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [text]);

  function toggleVoice() {
    if (speech.listening) {
      speech.stop();
      return;
    }
    baseTextRef.current = text;
    speech.reset();
    speech.start();
    onVoiceUsed?.();
  }

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setFileError(null);
    setReading(true);

    const next: Attachment[] = [];
    for (const file of Array.from(files).slice(0, 3)) {
      if (!ACCEPTED.includes(file.type) && !file.type.startsWith("image/")) {
        setFileError("Please upload an image file (JPG, PNG or WebP).");
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setFileError(`"${file.name}" is larger than 6 MB. Try a smaller photo.`);
        continue;
      }
      try {
        const dataUrl = await readAsDataUrl(file);
        next.push({
          id: uid("att"),
          dataUrl,
          name: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
        });
      } catch {
        setFileError("That image couldn't be read. Please try another photo.");
      }
    }

    setReading(false);
    if (next.length) {
      setAttachments((prev) => [...prev, ...next].slice(0, 3));
      onImageUsed?.();
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  function submit() {
    const trimmed = text.trim();
    if (!trimmed && attachments.length === 0) return;
    if (disabled || busy) return;

    if (speech.listening) speech.stop();
    onSend(trimmed, attachments);
    setText("");
    setAttachments([]);
    baseTextRef.current = "";
    speech.reset();
  }

  const canSend = (text.trim().length > 0 || attachments.length > 0) && !disabled && !busy;

  return (
    <div className="space-y-3">
      {/* ================= Quick replies ================= */}
      <AnimatePresence>
        {quickReplies && quickReplies.length > 0 && !busy && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="flex flex-wrap gap-2"
          >
            {quickReplies.map((reply) => (
              <button
                key={reply}
                onClick={() => onSend(reply, [])}
                className="focus-ring rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3.5 py-1.5 text-[13px] font-semibold text-emerald-800 transition-all hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-sm dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200"
              >
                {reply}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= Attachment previews ================= */}
      <AnimatePresence>
        {attachments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2.5 overflow-hidden"
          >
            {attachments.map((att) => (
              <div
                key={att.id}
                className="group relative size-20 overflow-hidden rounded-xl border border-border shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={att.dataUrl} alt={att.name} className="size-full object-cover" />
                <button
                  onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                  className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                  aria-label={`Remove ${att.name}`}
                >
                  <X className="size-3" />
                </button>
                <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-1.5 pb-1 pt-3 text-[9px] font-medium text-white">
                  {att.name}
                </span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= Errors / voice state ================= */}
      {(fileError || speech.error) && (
        <p className="flex items-start gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          {fileError || speech.error}
        </p>
      )}

      <AnimatePresence>
        {speech.listening && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="flex items-center gap-3 rounded-xl border border-red-200/80 bg-red-50/80 px-3.5 py-2.5 dark:border-red-500/25 dark:bg-red-500/10"
          >
            <span className="relative grid size-7 shrink-0 place-items-center rounded-full bg-red-600 text-white">
              <span className="absolute inset-0 animate-pulse-ring rounded-full bg-red-500/60" />
              <Mic className="relative size-3.5" />
            </span>
            <span className="flex flex-1 items-end gap-[2px]">
              {Array.from({ length: 28 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="w-full rounded-full bg-red-500/70"
                  animate={{ height: [3, 4 + ((i * 5) % 16), 3] }}
                  transition={{
                    duration: 0.7 + (i % 4) * 0.12,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.03,
                  }}
                />
              ))}
            </span>
            <button
              onClick={() => speech.stop()}
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-bold text-white"
            >
              <Square className="size-3" />
              Stop
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= Input row ================= */}
      <div
        className={cn(
          "gradient-border glass relative flex items-end gap-2 rounded-2xl p-2 transition-shadow",
          canSend && "shadow-glow",
        )}
      >
        {/* voice */}
        <button
          onClick={toggleVoice}
          disabled={disabled || busy}
          title={
            speech.supported
              ? speech.listening
                ? "Stop recording"
                : "Describe your symptoms by voice"
              : "Voice input is not supported in this browser"
          }
          aria-label={speech.listening ? "Stop voice recording" : "Start voice recording"}
          className={cn(
            "focus-ring grid size-10 shrink-0 place-items-center rounded-xl transition-all disabled:opacity-40",
            speech.listening
              ? "bg-red-600 text-white shadow-lg shadow-red-600/30"
              : speech.supported
                ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                : "bg-secondary text-muted-foreground",
          )}
        >
          {speech.listening ? (
            <Square className="size-4" />
          ) : speech.supported ? (
            <Mic className="size-4" />
          ) : (
            <MicOff className="size-4" />
          )}
        </button>

        {/* image */}
        <button
          onClick={() => fileRef.current?.click()}
          disabled={disabled || busy || reading || attachments.length >= 3}
          title="Upload a photo of a rash, wound, eye or swelling"
          aria-label="Upload a clinical photograph"
          className="focus-ring grid size-10 shrink-0 place-items-center rounded-xl bg-medical-500/10 text-medical-600 transition-all hover:bg-medical-500/20 disabled:opacity-40"
        >
          {reading ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          capture="environment"
          className="hidden"
          onChange={(e) => void handleFiles(e.target.files)}
        />

        {/* text */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          disabled={disabled}
          rows={1}
          placeholder={speech.listening ? "Listening… speak now" : placeholder}
          aria-label="Describe your symptoms"
          className="thin-scrollbar max-h-[10.5rem] min-h-[2.5rem] flex-1 resize-none bg-transparent px-1 py-2.5 text-sm leading-relaxed outline-none placeholder:text-muted-foreground/70 disabled:opacity-50"
        />

        {/* send */}
        <Button
          onClick={submit}
          disabled={!canSend}
          size="icon"
          variant="brand"
          className="size-10 shrink-0 rounded-xl"
          aria-label="Send message"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-4" />}
        </Button>
      </div>

      <p className="px-1 text-[10px] leading-relaxed text-muted-foreground">
        Enter to send · Shift+Enter for a new line. AI triage support only — not a medical diagnosis.
        {!speech.supported && " Voice input needs Chrome, Edge or Safari."}
      </p>
    </div>
  );
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
