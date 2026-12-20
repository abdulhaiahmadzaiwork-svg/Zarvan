import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router';
import { ProcessShowcase } from '../components/engineering/ProcessShowcase';

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('prefers-reduced-motion'), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Mineral processing showcase', () => {
  it('lists the process stages, updates the caption and falls back to a still image without WebGL', async () => {
    const rootRoute = createRootRoute({ component: () => <ProcessShowcase /> });
    const router = createRouter({ routeTree: rootRoute, history: createMemoryHistory({ initialEntries: ['/'] }) });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole('heading', { name: 'Mineral processing line', level: 3 })).toBeInTheDocument();
    expect(await screen.findByText(/does not support interactive 3D/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Flotation/ }));
    expect(screen.getByRole('heading', { name: 'Flotation cells', level: 3 })).toBeInTheDocument();
    expect(screen.getByText(/not a validated engineering design/)).toBeInTheDocument();
  });
});
