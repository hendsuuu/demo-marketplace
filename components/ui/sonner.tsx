"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-surface group-[.toaster]:text-heading group-[.toaster]:border-border group-[.toaster]:shadow-[var(--shadow-pop)] group-[.toaster]:rounded-md",
          description: "group-[.toast]:text-body",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-on-primary group-[.toast]:rounded-pill",
          cancelButton:
            "group-[.toast]:bg-surface-2 group-[.toast]:text-body group-[.toast]:rounded-pill",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
