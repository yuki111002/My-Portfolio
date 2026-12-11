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
    document.documentElement.className = '';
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

    expect(lightBtn).toHaveAttribute('aria-pressed', 'true');
    expect(darkBtn).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.dataset.theme).toBe('light');

    await user.click(darkBtn);
    expect(darkBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('portfolio-theme')).toBe('dark');

    await user.click(lightBtn);
    expect(lightBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('portfolio-theme')).toBe('light');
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
    const darkBtn = within(sidebar).getByRole('button', { name: /dark theme/i });

    await user.click(darkBtn);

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

  it('smoothly scrolls every sidebar section (Projects, Experience, Tech Stack, Certifications) to vertical center without using IntersectionObserver', async () => {
    const user = userEvent.setup();
    const ioSpy = vi.fn();
    const OriginalIO = window.IntersectionObserver;
    window.IntersectionObserver = ioSpy;
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState');

    try {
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

      expect(ioSpy).not.toHaveBeenCalled();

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
    } finally {
      replaceStateSpy.mockRestore();
      window.IntersectionObserver = OriginalIO;
    }
  });

  it('holds clicked active section during smooth scroll click-lock and tracks closest section to viewport center on manual scroll', async () => {
    const user = userEvent.setup();
    let now = 10000;
    const dateNowSpy = vi.spyOn(Date, 'now').mockImplementation(() => now);
    const rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb) => {
        cb(now);
        return 1;
      });
    const cancelRafSpy = vi
      .spyOn(window, 'cancelAnimationFrame')
      .mockImplementation(() => {});

    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 1000,
    });
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 4000,
    });
    let currentScrollY = 0;
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      get: () => currentScrollY,
    });

    render(
      <PreferencesProvider>
        <NavigationShell>
          <section id="projects">Projects</section>
          <section id="experience">Experience</section>
          <section id="stack">Tech Stack</section>
          <section id="certifications">Certifications</section>
        </NavigationShell>
      </PreferencesProvider>
    );

    const setRect = (id, top, height = 300) => {
      document.getElementById(id).getBoundingClientRect = () => ({
        top,
        bottom: top + height,
        height,
        left: 0,
        right: 1000,
        width: 1000,
      });
    };

    const sidebar = screen.getByRole('complementary', {
      name: /sidebar navigation/i,
    });
    const projectsLink = within(sidebar).getByRole('link', { name: 'Projects' });
    const experienceLink = within(sidebar).getByRole('link', { name: 'Experience' });
    const stackLink = within(sidebar).getByRole('link', { name: 'Tech Stack' });
    const certsLink = within(sidebar).getByRole('link', { name: 'Certifications' });

    document.getElementById('certifications').scrollIntoView = vi.fn();

    // Clicking Certifications sets it active immediately and engages 750ms click-lock
    await user.click(certsLink);
    expect(certsLink).toHaveAttribute('aria-current', 'location');

    // Mid-flight scroll past Experience (within 750ms lock) MUST NOT bounce active state
    now = 10400;
    currentScrollY = 1200;
    setRect('projects', -500);
    setRect('experience', 300); // midpoint 450 === 0.45 * 1000
    setRect('stack', 900);
    setRect('certifications', 1500);
    fireEvent.scroll(window);

    expect(certsLink).toHaveAttribute('aria-current', 'location');
    expect(experienceLink).not.toHaveAttribute('aria-current', 'location');

    // After 750ms click-lock expires, manual scroll tracks the section closest to viewport midpoint (450px)
    now = 10800;
    fireEvent.scroll(window);
    expect(experienceLink).toHaveAttribute('aria-current', 'location');

    // Manual scroll bringing Tech Stack closest to viewport center
    currentScrollY = 1900;
    setRect('projects', -1100);
    setRect('experience', -200);
    setRect('stack', 320); // midpoint 470 (closest to 450)
    setRect('certifications', 1000);
    fireEvent.scroll(window);
    expect(stackLink).toHaveAttribute('aria-current', 'location');

    // Top-of-page guard (< 80px) activates Projects
    currentScrollY = 20;
    fireEvent.scroll(window);
    expect(projectsLink).toHaveAttribute('aria-current', 'location');

    // Bottom-of-page guard (within 40px of scrollHeight) activates Certifications
    currentScrollY = 2980;
    fireEvent.scroll(window);
    expect(certsLink).toHaveAttribute('aria-current', 'location');

    dateNowSpy.mockRestore();
    rafSpy.mockRestore();
    cancelRafSpy.mockRestore();
  });

  it('renders 3yunatnat@gmail.com above theme/sound controls in desktop sidebar and mobile drawer with click-to-copy feedback', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    renderWithProvider();

    const sidebar = screen.getByRole('complementary', {
      name: /sidebar navigation/i,
    });
    const emailButton = within(sidebar).getByRole('button', {
      name: /3yunatnat@gmail\.com/i,
    });
    expect(emailButton).toBeInTheDocument();
    expect(emailButton).toHaveAttribute('title', 'Copy email');
    expect(emailButton.querySelector('svg')).toBeInTheDocument();

    const themeSwitcher = within(sidebar).getByRole('group', {
      name: /theme switcher/i,
    });
    expect(
      emailButton.compareDocumentPosition(themeSwitcher) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    await user.click(emailButton);
    expect(writeTextMock).toHaveBeenCalledWith('3yunatnat@gmail.com');
    expect(emailButton).not.toBeDisabled();
    expect(within(sidebar).getByText(/copied!/i)).toBeInTheDocument();

    // Live region sits outside the button so screen readers announce copy state reliably
    const statusRegion = within(sidebar).getByRole('status');
    expect(emailButton).not.toContainElement(statusRegion);

    // Also present in mobile drawer above mobile theme switcher
    await user.click(
      screen.getByRole('button', { name: /open navigation menu/i })
    );
    const drawer = screen.getByRole('region', {
      name: /mobile navigation menu/i,
    });
    const mobileEmailBtn = within(drawer).getByRole('button', {
      name: /3yunatnat@gmail\.com/i,
    });
    const mobileThemeSwitcher = within(drawer).getByRole('group', {
      name: /theme switcher/i,
    });
    expect(mobileEmailBtn).toHaveAttribute('title', 'Copy email');
    expect(
      mobileEmailBtn.compareDocumentPosition(mobileThemeSwitcher) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('mounts the global WarpGridBackground canvas across every page wrapped by NavigationShell', () => {
    const { container } = renderWithProvider();
    const warpGrid = container.querySelector('canvas[data-warp-grid="true"]');
    expect(warpGrid).toBeInTheDocument();
    expect(warpGrid).toHaveAttribute('aria-hidden', 'true');
  });
});
