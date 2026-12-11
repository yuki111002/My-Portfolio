import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PreferencesProvider } from '@/context/PreferencesContext';
import NavigationShell from '@/components/NavigationShell';
import { tick001Sound } from '@/lib/tick-001';
import { impactMetalMedium000Sound } from '@/lib/impact-metal-medium-000';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
  warmUpSoundEngine: vi.fn().mockResolvedValue(true),
  getAudioContext: vi.fn(() => ({ state: 'running', resume: vi.fn() })),
  decodeAudioData: vi.fn().mockResolvedValue({}),
}));

function renderWithProvider() {
  return render(
    <PreferencesProvider>
      <NavigationShell>
        <div>Portfolio Content</div>
      </NavigationShell>
    </PreferencesProvider>
  );
}

describe('NavigationShell sidebar, mobile drawer, 2-way theme & @soundcn controls', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = 'dark';
    document.documentElement.removeAttribute('data-theme');
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
  });

  it('displays Nathaniel Yu and only the 4 portfolio sections without excluded items', () => {
    renderWithProvider();

    const sidebar = screen.getByRole('complementary', {
      name: /sidebar navigation/i,
    });

    expect(within(sidebar).getByText('Nathaniel Yu')).toBeInTheDocument();

    const navLinks = within(sidebar).getAllByRole('link');
    const linkLabels = navLinks.map((link) => link.textContent?.trim());
    expect(linkLabels).toEqual([
      'Nathaniel Yu',
      'Projects',
      'Experience',
      'Tech Stack',
      'Certifications',
    ]);
  });

  it('renders only Light and Dark theme buttons (no System button) and updates document root attributes', async () => {
    const user = userEvent.setup();
    renderWithProvider();

    const sidebar = screen.getByRole('complementary', {
      name: /sidebar navigation/i,
    });

    expect(
      within(sidebar).queryByRole('button', { name: /system theme/i })
    ).not.toBeInTheDocument();

    const darkBtn = within(sidebar).getByRole('button', { name: /dark theme/i });
    const lightBtn = within(sidebar).getByRole('button', { name: /light theme/i });

    expect(darkBtn).toHaveAttribute('aria-pressed', 'true');

    await user.click(lightBtn);
    expect(lightBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('portfolio-theme')).toBe('light');

    await user.click(darkBtn);
    expect(darkBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('triggers View Transitions radial shockwave clip-path animation from clicked button coordinates when supported', async () => {
    const user = userEvent.setup();
    const animateMock = vi.fn();
    document.documentElement.animate = animateMock;

    const startViewTransitionMock = vi.fn((cb) => {
      cb();
      return { ready: Promise.resolve() };
    });
    document.startViewTransition = startViewTransitionMock;

    renderWithProvider();

    const sidebar = screen.getByRole('complementary', {
      name: /sidebar navigation/i,
    });
    const lightBtn = within(sidebar).getByRole('button', { name: /light theme/i });

    await user.click(lightBtn);

    expect(startViewTransitionMock).toHaveBeenCalledTimes(1);
    expect(animateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        clipPath: expect.arrayContaining([
          expect.stringMatching(/^circle\(0px at /),
          expect.stringMatching(/^circle\(\d+(\.\d+)?px at /),
        ]),
      }),
      expect.objectContaining({
        pseudoElement: '::view-transition-new(root)',
      })
    );

    delete document.startViewTransition;
  });

  it('plays softer hover tick than click tick and plays impact-metal-medium-000 when unmuting', async () => {
    const user = userEvent.setup();
    renderWithProvider();

    const sidebar = screen.getByRole('complementary', {
      name: /sidebar navigation/i,
    });

    // Hover nav link triggers softer tick-001
    const projectsLink = within(sidebar).getByRole('link', { name: 'Projects' });
    fireEvent.mouseEnter(projectsLink);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: expect.any(Number) })
    );
    const hoverVolume = playSoundMock.mock.calls[0][1].volume;

    playSoundMock.mockClear();

    // Click nav link triggers crisper tick-001 at higher volume than hover
    fireEvent.click(projectsLink);
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: expect.any(Number) })
    );
    const clickVolume = playSoundMock.mock.calls[0][1].volume;
    expect(hoverVolume).toBeLessThan(clickVolume);

    playSoundMock.mockClear();

    // Mute then unmute plays impact-metal-medium-000
    const muteBtn = within(sidebar).getByRole('button', {
      name: /mute sound and haptic feedback/i,
    });
    await user.click(muteBtn);

    const enableBtn = within(sidebar).getByRole('button', {
      name: /enable sound and haptic feedback/i,
    });
    playSoundMock.mockClear();

    await user.click(enableBtn);
    expect(playSoundMock).toHaveBeenCalledWith(
      impactMetalMedium000Sound.dataUri,
      expect.any(Object)
    );
  });

  it('mounts mobile drawer via portal into document.body with 100dvh, closes on Escape/link tap, and omits System button', async () => {
    const user = userEvent.setup();
    render(
      <PreferencesProvider>
        <NavigationShell>
          <section id="stack">Stack Target</section>
        </NavigationShell>
      </PreferencesProvider>
    );

    const stackTarget = document.getElementById('stack');
    const scrollIntoViewMock = vi.fn();
    stackTarget.scrollIntoView = scrollIntoViewMock;

    const menuButton = screen.getByRole('button', {
      name: /open navigation menu/i,
    });
    await user.click(menuButton);

    const drawer = screen.getByRole('region', { name: /mobile navigation menu/i });
    expect(drawer.parentElement).toBe(document.body);
    expect(drawer.className).toMatch(/100dvh/);
    expect(
      within(drawer).queryByRole('button', { name: /system theme/i })
    ).not.toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: /light theme/i })).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: /dark theme/i })).toBeInTheDocument();

    // Tapping a link closes the drawer and smoothly scrolls the section to vertical center
    await user.click(within(drawer).getByRole('link', { name: 'Tech Stack' }));
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center',
    });
    expect(
      screen.queryByRole('region', { name: /mobile navigation menu/i })
    ).not.toBeInTheDocument();

    // Re-open and close with Escape
    await user.click(screen.getByRole('button', { name: /open navigation menu/i }));
    await user.keyboard('{Escape}');
    expect(
      screen.getByRole('button', { name: /open navigation menu/i })
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('smoothly scrolls every sidebar section (Projects, Experience, Tech Stack, Certifications) to vertical center, updates hash, and configures center-band IntersectionObserver', async () => {
    const user = userEvent.setup();
    const observedConfigs = [];
    const OriginalIO = window.IntersectionObserver;
    window.IntersectionObserver = vi.fn(function MockIO(cb, options) {
      observedConfigs.push(options);
      this.observe = vi.fn();
      this.disconnect = vi.fn();
    });
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState');

    render(
      <PreferencesProvider>
        <NavigationShell>
          <section id="projects">Projects Target</section>
          <section id="experience">Experience Target</section>
          <section id="stack">Tech Stack Target</section>
          <section id="certifications">Certifications Target</section>
        </NavigationShell>
      </PreferencesProvider>
    );

    expect(observedConfigs[0]).toEqual(
      expect.objectContaining({ rootMargin: '-35% 0px -35% 0px' })
    );

    const sidebar = screen.getByRole('complementary', {
      name: /sidebar navigation/i,
    });

    const cases = [
      { id: 'projects', label: 'Projects' },
      { id: 'experience', label: 'Experience' },
      { id: 'stack', label: 'Tech Stack' },
      { id: 'certifications', label: 'Certifications' },
    ];

    for (const { id, label } of cases) {
      const target = document.getElementById(id);
      const scrollIntoViewMock = vi.fn();
      target.scrollIntoView = scrollIntoViewMock;

      const link = within(sidebar).getByRole('link', { name: label });
      await user.click(link);

      expect(scrollIntoViewMock).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'center',
      });
      expect(link).toHaveAttribute('aria-current', 'location');
      expect(replaceStateSpy).toHaveBeenCalledWith(null, '', `#${id}`);
    }

    replaceStateSpy.mockRestore();
    window.IntersectionObserver = OriginalIO;
  });

  it('mounts the global WarpGridBackground canvas across every page wrapped by NavigationShell', () => {
    const { container } = renderWithProvider();
    const warpGrid = container.querySelector('canvas[data-warp-grid="true"]');
    expect(warpGrid).toBeInTheDocument();
    expect(warpGrid).toHaveAttribute('aria-hidden', 'true');
  });
});
