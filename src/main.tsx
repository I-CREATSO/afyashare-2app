import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// ── Data migration v5 ──────────────────────────────────────────────────────────
// If stored medicines lack medicine_id (pre-v5 data), clear them so the new
// default seed data (with medicine_id + type:'donor') is used instead.
// This fixes the PARACETAMOL → 0 results bug for existing localStorage users.
(function migrateData() {
  try {
    const raw = localStorage.getItem('afyashare_medicines');
    if (raw) {
      const meds = JSON.parse(raw) as Array<{ medicine_id?: string; type?: string }>;
      const needsMigration = meds.some(m => !m.medicine_id || m.type === 'pharmacy');
      if (needsMigration) {
        localStorage.removeItem('afyashare_medicines');
        console.info('[AfyaShare] Migrated medicine data to v5 (bilingual search support)');
      }
    }
  } catch (_) { /* ignore parse errors */ }
})();

createRoot(document.getElementById("root")!).render(<App />);

