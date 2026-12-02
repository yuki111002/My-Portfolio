import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StackSection from '@/components/StackSection';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { STACK } from '@/data/portfolioData';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
  getAudioContext: vi.fn(() => ({ state: 'running', resume: vi.fn() })),
  decodeAudioData: vi.fn().mockResolvedValue({}),
}));

describe('StackSection homepage static pills and /stack VIEW ALL link', () => {
  beforeEach(() => {
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
  });

  it('renders VIEW ALL as an internal link to /stack and static non-hoverable pills on homepage', () => {
    render(
      <PreferencesProvider>
        <StackSection items={STACK} />
      </PreferencesProvider>
    );

    expect(screen.getByText(/stack & workflow/i)).toBeInTheDocument();

    const viewAllLink = screen.getByRole('link', { name: /view all/i });
    expect(viewAllLink).toHaveAttribute('href', '/stack');

    const nextJsPill = screen.getByText('Next.js');
    expect(nextJsPill).toBeInTheDocument();
    expect(nextJsPill.className).not.toMatch(/hover:-translate-y/);

    // Hovering static homepage stack pills MUST NOT trigger sound
    fireEvent.mouseEnter(nextJsPill);
    expect(playSoundMock).not.toHaveBeenCalled();

    expect(screen.queryByText('TDD Workflows')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /\+ more/i })).toBeInTheDocument();
  });

  it('expands hidden stack items inline when the dashed + more button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <PreferencesProvider>
        <StackSection items={STACK} />
      </PreferencesProvider>
    );

    await user.click(screen.getByRole('button', { name: /\+ more/i }));

    expect(screen.getByText('TDD Workflows')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /\+ more/i })
    ).not.toBeInTheDocument();
  });

  it('renders a dedicated SVG logo inside every STACK & WORKFLOW pill before and after expanding', async () => {
    const user = userEvent.setup();
    render(
      <PreferencesProvider>
        <StackSection items={STACK} />
      </PreferencesProvider>
    );

    // Expand all 18 items and confirm every pill renders its respective logo
    await user.click(screen.getByRole('button', { name: /\+ more/i }));

    for (const item of STACK) {
      const pill = screen.getByText(item);
      const svg = pill.querySelector('svg[aria-hidden="true"]');
      expect(svg, `Expected SVG logo inside pill "${item}"`).toBeInTheDocument();
      expect(svg).toHaveAttribute('data-stack-icon', item);
    }
  });
});
