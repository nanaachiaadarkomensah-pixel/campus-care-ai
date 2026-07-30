"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Cpu, ShieldCheck, UserRound } from "lucide-react";
import { CampusCareLogo } from "@/components/brand/campus-care-logo";
import type { ChatMessage } from "@/lib/types";
import { cn, initials, relativeTime } from "@/lib/utils";

/* Renders a very light subset of markdown: **bold** and line breaks. */
function RichText({ text }: { text: string }) {
  const blocks = text.split("\n").filter((line, i, arr) => !(line === "" && arr[i - 1] === ""));

  return (
    <>
      {blocks.map((line, i) => {
        if (line.trim() === "") return <span key={i} className="block h-2" />;
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <span key={i} className="block">
            {parts.map((part, j) =>
              part.startsWith("**") && part.endsWith("**") ? (
                <strong key={j} className="font-bold">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                <span key={j}>{part}</span>
              ),
            )}
          </span>
        );
      })}
    </>
  );
}

export function ChatBubbleRow({
  message,
  studentName,
}: {
  message: ChatMessage;
  studentName?: string;
}) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={cn("flex w-full gap-3", isUser ? "flex-row-reverse" : "flex-row")}
    >
      {/* ---- avatar ---- */}
      <div className="shrink-0">
        {isUser ? (
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-medical-700 text-[11px] font-bold text-white shadow-sm">
            {initials(studentName) || <UserRound className="size-4" />}
          </span>
        ) : (
          <span className="relative grid size-9 place-items-center rounded-xl border border-emerald-200/70 bg-card shadow-sm dark:border-emerald-500/25">
            <CampusCareLogo size={20} idSuffix={`msg-${message.id}`} />
          </span>
        )}
      </div>

      {/* ---- bubble ---- */}
      <div className={cn("min-w-0 max-w-[85%] sm:max-w-[78%]", isUser && "flex flex-col items-end")}>
        {!isUser && (
          <div className="mb-1 flex items-center gap-2 px-1">
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              CampusCare AI
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-muted-foreground">
              {message.offline ? (
                <>
                  <Cpu className="size-2.5" />
                  Rule engine
                </>
              ) : (
                <>
                  <ShieldCheck className="size-2.5" />
                  Nurse triage
                </>
              )}
            </span>
          </div>
        )}

        <div
          className={cn(
            "rounded-2xl px-4 py-3 text-[14px] leading-relaxed shadow-sm",
            isUser
              ? "rounded-tr-md bg-gradient-to-br from-emerald-600 to-emerald-700 text-white"
              : "rounded-tl-md border border-border bg-card text-card-foreground",
          )}
        >
          {message.content && <RichText text={message.content} />}

          {/* ---- attachments ---- */}
          {message.attachments && message.attachments.length > 0 && (
            <div className={cn("flex flex-wrap gap-2", message.content && "mt-3")}>
              {message.attachments.map((att) => (
                <span
                  key={att.id}
                  className="relative block size-28 overflow-hidden rounded-xl border border-white/25 bg-black/10"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={att.dataUrl}
                    alt={att.name || "Uploaded clinical photograph"}
                    className="size-full object-cover"
                  />
                </span>
              ))}
            </div>
          )}
        </div>

        <span className="mt-1 px-1 text-[10px] text-muted-foreground">
          {relativeTime(message.createdAt)}
        </span>
      </div>
    </motion.div>
  );
}

/* ---------- Typing indicator ---------- */

export function TypingBubble({ label = "Reasoning clinically…" }: { label?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex gap-3"
    >
      <span className="relative grid size-9 shrink-0 place-items-center rounded-xl border border-emerald-200/70 bg-card shadow-sm dark:border-emerald-500/25">
        <span className="absolute inset-0 animate-pulse-ring rounded-xl bg-emerald-500/20" />
        <CampusCareLogo size={20} animated idSuffix="typing" className="relative" />
      </span>
      <div className="flex items-center gap-2.5 rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3.5 shadow-sm">
        <span className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-1.5 rounded-full bg-emerald-500 animate-dot-bounce"
              style={{ animationDelay: `${i * 0.16}s` }}
            />
          ))}
        </span>
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
      </div>
    </motion.div>
  );
}
