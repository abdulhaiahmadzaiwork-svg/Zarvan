import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EngineeringExplorer } from '../components/engineering/EngineeringExplorer';
import { engineeringScenes } from '../components/engineering/scenes';

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('prefers-reduced-motion'), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Engineering explorer', () => {
  it('offers a sector selector, view list and captions, and falls back to a still image without WebGL', async () => {
    render(<EngineeringExplorer scenes={['oilfield', 'copper']} label="Engineering explorer" title="See the operation beneath the surface." intro="Intro" />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map(tab => tab.textContent)).toEqual(['Oil field', 'Copper']);
    expect(screen.getByRole('heading', { name: 'The field from the air', level: 3 })).toBeInTheDocument();
    // Nothing heavy starts until the visitor asks for the 3D view.
    expect(screen.queryByText(/does not support interactive 3D/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Explore in 3D/ }));
    expect(await screen.findByText(/does not support interactive 3D/)).toBeInTheDocument();

    expect(screen.getByText(/names and coordinates removed/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Rig floor/ }));
    expect(screen.getByRole('heading', { name: 'On the rig floor', level: 3 })).toBeInTheDocument();

    fireEvent.click(tabs[1]!);
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: 'Pit to concentrator', level: 3 })).toBeInTheDocument();
    expect(screen.getByText(/do not represent a specific site/)).toBeInTheDocument();
  });

  it('labels every scene as conceptual and keeps the supplied camera views', () => {
    for (const scene of Object.values(engineeringScenes)) {
      expect(scene.views.length).toBeGreaterThanOrEqual(3);
      if (!scene.field) expect(scene.model).toMatch(/^\/models\/[a-z]+\/model\.glb$/);
      expect(scene.poster).toMatch(/^\/models\/[a-z]+\/poster\.webp$/);
      for (const view of scene.views) expect(view.caption).not.toMatch(/\d+\s?(m|km|bbl|t|%|ppm|g\/t)\b/);
    }
  });
});
