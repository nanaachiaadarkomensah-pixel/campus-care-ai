"use client";

import { Button, type ButtonProps } from "@/components/ui/button";
import { GoogleIcon } from "./google-icon";
import { useAppStore } from "@/store/use-app-store";
import { cn } from "@/lib/utils";

export function GoogleAuthButton({
  className,
  label = "Sign in with Google",
  ...props
}: ButtonProps & { label?: string }) {
  const setAuthModalOpen = useAppStore((s) => s.setAuthModalOpen);

  return (
    <Button
      variant="outline"
      onClick={() => setAuthModalOpen(true)}
      className={cn("gap-2 font-semibold", className)}
      {...props}
    >
      <GoogleIcon className="size-4" />
      {label}
    </Button>
  );
}
