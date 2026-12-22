import { createFileRoute, redirect } from "@tanstack/react-router";

// Only the contract register is published under Industry Intelligence for now.
export const Route = createFileRoute("/industry-intelligence/")({
  beforeLoad: () => { throw redirect({ to: "/industry-intelligence/mining-petroleum-contracts", replace: true }); },
});
