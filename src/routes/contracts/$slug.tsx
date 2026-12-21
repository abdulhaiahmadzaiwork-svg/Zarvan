import { createFileRoute, redirect } from "@tanstack/react-router";

// Old contract sheets open the same contract's profile in the register.
export const Route = createFileRoute("/contracts/$slug")({
  beforeLoad: ({ params }) => { throw redirect({ to: "/industry-intelligence/mining-petroleum-contracts", search: { contract: params.slug }, replace: true }); },
});
