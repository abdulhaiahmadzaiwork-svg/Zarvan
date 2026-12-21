import { createFileRoute, redirect } from "@tanstack/react-router";

// The register moved to Industry Intelligence; keep old links working.
export const Route = createFileRoute("/contracts/")({
  beforeLoad: () => { throw redirect({ to: "/industry-intelligence/mining-petroleum-contracts", replace: true }); },
});
