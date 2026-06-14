import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export function AuthShell({ title, subtitle, children, footer }: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4">
      <div className="absolute left-1/2 top-1/2 -z-10 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-hero opacity-20 blur-3xl" />
      <div className="glass w-full max-w-md rounded-3xl p-8 shadow-glow">
        <Link to="/" className="mb-6 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-hero">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold gradient-text">StudySage</span>
        </Link>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        <div className="mt-6">{children}</div>
        <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>
      </div>
    </div>
  );
}

export const inputCls =
  "w-full rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm outline-none transition focus:border-primary";

export const btnCls =
  "w-full rounded-xl bg-gradient-hero py-3 text-sm font-semibold text-white shadow-glow transition hover:scale-[1.01] disabled:opacity-60";