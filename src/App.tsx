import { AppShell } from "./components/AppShell";

export default function App() {
  return (
    <AppShell>
      <section className="rounded-lg border border-outline-variant bg-card p-4">
        <h2 className="text-title-md">No notes yet</h2>
        <p className="mt-1 text-body-md text-on-surface-variant">
          Your voice and notes never leave your device.
        </p>
      </section>
    </AppShell>
  );
}
