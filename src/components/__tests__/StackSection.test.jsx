import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StackSection from '@/components/StackSection';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { STACK } from '@/data/portfolioData';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
  warmUpSoundEngine: vi.fn().mockResolvedValue(true),
  getAudioContext: vi.fn(() => ({ state: 'running', resume: vi.fn() })),
  decodeAudioData: vi.fn().mockResolvedValue({}),
}));

describe('StackSection homepage pills, mobile 2-row marquee, and /stack VIEW ALL link', () => {
  beforeEach(() => {
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
  });

  it('renders VIEW ALL as an internal link to /stack and static non-hoverable desktop pills on sm+', () => {
    render(
      <PreferencesProvider>
        <StackSection items={STACK} />
      </PreferencesProvider>
    );

    expect(
      screen.getByRole('heading', { name: /^tech stack & workflow$/i })
    ).toBeInTheDocument();
    expect(document.getElementById('stack')?.tagName).toBe('SECTION');

    const viewAllLink = screen.getByRole('link', { name: /view all/i });
    expect(viewAllLink).toHaveAttribute('href', '/stack');

    const desktopList = document.getElementById('stack-pills-list');
    expect(desktopList).toBeInTheDocument();
    expect(desktopList.className).toMatch(/hidden/);
    expect(desktopList.className).toMatch(/sm:flex/);

    const nextJsPill = within(desktopList).getByText('Next.js');
    expect(nextJsPill).toBeInTheDocument();
    expect(nextJsPill.className).not.toMatch(/hover:-translate-y/);

    // Hovering static homepage stack pills MUST NOT trigger sound
    fireEvent.mouseEnter(nextJsPill);
    expect(playSoundMock).not.toHaveBeenCalled();

    expect(within(desktopList).queryByText('TDD Workflows')).not.toBeInTheDocument();
    expect(within(desktopList).getByRole('button', { name: /\+ more/i })).toBeInTheDocument();
  });

  it('expands hidden desktop stack items inline when the dashed + more button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <PreferencesProvider>
        <StackSection items={STACK} />
      </PreferencesProvider>
    );

    const desktopList = document.getElementById('stack-pills-list');
    await user.click(within(desktopList).getByRole('button', { name: /\+ more/i }));

    expect(within(desktopList).getByText('TDD Workflows')).toBeInTheDocument();
    expect(
      within(desktopList).queryByRole('button', { name: /\+ more/i })
    ).not.toBeInTheDocument();
  });

  it('renders a dedicated SVG logo inside every desktop STACK & WORKFLOW pill before and after expanding', async () => {
    const user = userEvent.setup();
    render(
      <PreferencesProvider>
        <StackSection items={STACK} />
      </PreferencesProvider>
    );

    const desktopList = document.getElementById('stack-pills-list');
    await user.click(within(desktopList).getByRole('button', { name: /\+ more/i }));

    for (const item of STACK) {
      const pill = within(desktopList).getByText(item);
      const svg = pill.querySelector('svg[aria-hidden="true"]');
      expect(svg, `Expected SVG logo inside pill "${item}"`).toBeInTheDocument();
      expect(svg).toHaveAttribute('data-stack-icon', item);
    }
  });

  it('renders a mobile-only 2-row edge-to-edge seamless marquee showing all stack items with logos', () => {
    const { container } = render(
      <PreferencesProvider>
        <StackSection items={STACK} />
      </PreferencesProvider>
    );

    const mobileMarquee = container.querySelector(
      '[data-mobile-stack-marquee="true"]'
    );
    expect(mobileMarquee).toBeInTheDocument();
    expect(mobileMarquee.className).toMatch(/sm:hidden/);
    expect(mobileMarquee.className).toMatch(/-mx-5/);
    expect(mobileMarquee.className).toMatch(/marquee-edge-fade/);

    const rows = mobileMarquee.querySelectorAll('[data-stack-marquee-row="true"]');
    expect(rows).toHaveLength(2);

    const primaryTexts = [];
    rows.forEach((row) => {
      const copies = row.querySelectorAll('[data-marquee-copy="true"]');
      expect(copies).toHaveLength(2);
      const pills = copies[0].querySelectorAll('li');
      pills.forEach((pill) => {
        const label = pill.textContent.trim();
        primaryTexts.push(label);
        const svg = pill.querySelector('svg[aria-hidden="true"]');
        expect(svg).toBeInTheDocument();
        expect(svg).toHaveAttribute('data-stack-icon', label);
      });
    });

    expect(primaryTexts).toEqual(STACK);
  });
});
