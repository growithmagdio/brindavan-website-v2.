import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    // Preserve existing navigation/portal synchronization during the framework upgrade.
    // Refactoring these effects is separate from the mechanical migration.
    files: [
      "src/components/layout/Nav.tsx",
      "src/components/portal/AdminClientDetailShell.tsx",
      "src/components/portal/PortalDashboardShell.tsx",
    ],
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  globalIgnores([".claude/**", ".next/**", "out/**", "build/**", "output/**", "docs/reference/**", "next-env.d.ts"]),
]);
