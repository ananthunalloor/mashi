import { AppShell } from "./components/AppShell";
import { EngineStatus } from "./components/EngineStatus";
import { Card } from "./components/ui/Card";
import { ThemeButton } from "./theme/ThemeButton";

export default function App() {
  return (
    <AppShell actions={<ThemeButton />}>
      <Card>
        <h2 className="text-title-md">No notes yet</h2>
        <p className="mt-1 text-body-md text-on-surface-variant">
          Your voice and notes never leave your device.
        </p>
      </Card>
      <EngineStatus />
    </AppShell>
  );
}
