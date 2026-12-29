import type { ReactNode } from "react";

/** Page frame: header and one column of content, inside the phone safe areas. */
export function AppShell({ actions, children }: { actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[68ch] flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex items-center justify-between border-b border-outline-variant py-1 pr-2 pl-4">
        <h1 className="text-headline-lg">Mashi</h1>
        {actions}
      </header>
      <main className="flex-1 p-4">{children}</main>
    </div>
  );
}
