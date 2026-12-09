import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import StackPage from '@/app/stack/page';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { STACK_CATEGORIES } from '@/data/portfolioData';
import { tick001Sound } from '@/lib/tick-001';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
  warmUpSoundEngine: vi.fn().mockResolvedValue(true),
  getAudioContext: vi.fn(() => ({ state: 'running', resume: vi.fn() })),
  decodeAudioData: vi.fn().mockResolvedValue({}),
}));

describe('Dedicated /stack categorized page', () => {
  beforeEach(() => {
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
  });

  it('renders back link, tech stack heading, all 5 verified categories, interactive hover pills, and no footer', () => {
    render(
      <PreferencesProvider>
        <StackPage />
      </PreferencesProvider>
    );

    expect(screen.getByRole('link', { name: /← back/i })).toHaveAttribute(
      'href',
      '/'
    );
    expect(screen.getByRole('main').className).toMatch(/pt-3/);
    expect(screen.getByRole('main').className).not.toMatch(/py-12|lg:py-24/);
    expect(
      screen.getByRole('heading', { level: 1, name: /^tech stack$/i })
    ).toBeInTheDocument();

    for (const group of STACK_CATEGORIES) {
      expect(screen.getByText(group.category)).toBeInTheDocument();
      for (const item of group.items) {
        expect(screen.getByText(item)).toBeInTheDocument();
      }
    }

    // Hovering a stack pill on /stack triggers hover tick sound
    const pill = screen.getByText('Next.js');
    expect(pill.className).toMatch(/hover:-translate-y/);
    fireEvent.mouseEnter(pill);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: expect.any(Number) })
    );

    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('plays hover tick sound on ← back link', () => {
    render(
      <PreferencesProvider>
        <StackPage />
      </PreferencesProvider>
    );

    const backLink = screen.getByRole('link', { name: /← back/i });
    fireEvent.mouseEnter(backLink);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: expect.any(Number) })
    );
  });

  it('renders a respective SVG logo inside every categorized stack pill on /stack', () => {
    render(
      <PreferencesProvider>
        <StackPage />
      </PreferencesProvider>
    );

    for (const group of STACK_CATEGORIES) {
      for (const item of group.items) {
        const pill = screen.getByText(item);
        const svg = pill.querySelector('svg[aria-hidden="true"]');
        expect(svg, `Expected SVG logo inside /stack pill "${item}"`).toBeInTheDocument();
        expect(svg).toHaveAttribute('data-stack-icon', item);
      }
    }
  });
});
