import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProjectsPage from '@/app/projects/page';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { tick001Sound } from '@/lib/tick-001';
import { PROJECTS } from '@/data/portfolioData';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
  warmUpSoundEngine: vi.fn().mockResolvedValue(true),
  getAudioContext: vi.fn(() => ({ state: 'running', resume: vi.fn() })),
  decodeAudioData: vi.fn().mockResolvedValue({}),
}));

describe('Dedicated /projects showcase page', () => {
  beforeEach(() => {
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
    document.body.style.overflow = '';
  });

  it('renders a back link to / and the projects heading', () => {
    render(<ProjectsPage />);

    const backLink = screen.getByRole('link', { name: /← back/i });
    expect(backLink).toHaveAttribute('href', '/');

    expect(
      screen.getByRole('heading', { level: 1, name: /^projects$/i })
    ).toBeInTheDocument();
  });

  it('renders only the 2 active project showcase cards with arrow-free sliding Visit Website buttons and omits removed projects', () => {
    render(<ProjectsPage />);

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(2);
    expect(PROJECTS).toHaveLength(2);

    PROJECTS.forEach((project, idx) => {
      const card = cards[idx];
      expect(card.className).toMatch(/card-border-shine/);
      expect(
        card.querySelector('[data-card-border-shine="true"]')
      ).toBeInTheDocument();
      expect(
        within(card).getByRole('heading', {
          level: 2,
          name: new RegExp(project.title),
        })
      ).toBeInTheDocument();
      expect(within(card).getByText(project.longDescription)).toBeInTheDocument();

      for (const badge of project.badges) {
        expect(within(card).getByText(badge)).toBeInTheDocument();
      }

      const cta = within(card).getByRole('link', { name: /^visit website$/i });
      expect(cta).toHaveAttribute('href', project.visitUrl);
      expect(cta.textContent).not.toContain('↗');
      const hoverFill = cta.querySelector('[data-visit-hover-fill="true"]');
      expect(hoverFill).toBeInTheDocument();
      expect(hoverFill.className).toMatch(/-translate-x-full/);
      expect(hoverFill.className).toMatch(/group-hover:translate-x-0/);

      expect(within(card).getByText('BUILT WITH')).toBeInTheDocument();
      expect(
        within(card).getByText(project.techStack.join(' · '))
      ).toBeInTheDocument();
    });

    expect(screen.queryByText(/Mt\. Igbobolo Resort/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/SAC Reserve/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/app store/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/google play/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /live demo|source code/i })
    ).not.toBeInTheDocument();
  });

  it('opens ProjectDetailModal when clicking a project card and does not open when clicking Visit Website directly', async () => {
    const user = userEvent.setup();
    render(
      <PreferencesProvider>
        <ProjectsPage />
      </PreferencesProvider>
    );

    const cards = screen.getAllByRole('article');
    const studyBuddyCard = cards[1];
    const visitLink = within(studyBuddyCard).getByRole('link', {
      name: /^visit website$/i,
    });

    // Clicking Visit Website must NOT open the modal
    visitLink.addEventListener('click', (e) => e.preventDefault());
    await user.click(visitLink);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Clicking the card opens ProjectDetailModal for StudyBuddy
    await user.click(studyBuddyCard);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByAltText('StudyBuddy logo')).toHaveAttribute(
      'src',
      '/StudyBuddy-logo.jpg'
    );
    expect(
      within(dialog).getByRole('link', { name: /^visit website$/i })
    ).toHaveAttribute('href', 'https://studybuddy-ph.vercel.app/');
    expect(
      within(dialog).getByRole('button', { name: /previous screenshot/i })
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: /next screenshot/i })
    ).toBeInTheDocument();
    expect(within(dialog).getByText(PROJECTS[1].about)).toBeInTheDocument();
    expect(within(dialog).getByText(PROJECTS[1].features[0])).toBeInTheDocument();
    expect(within(dialog).getByText('Prisma')).toBeInTheDocument();

    // Escape closes modal
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('plays hover tick sound on ← back and Visit Website links', () => {
    let now = 1000;
    const nowSpy = vi.spyOn(Date, 'now').mockImplementation(() => now);

    render(
      <PreferencesProvider>
        <ProjectsPage />
      </PreferencesProvider>
    );

    const backLink = screen.getByRole('link', { name: /← back/i });
    const visitLinks = screen.getAllByRole('link', { name: /^visit website$/i });

    for (const link of [backLink, visitLinks[0]]) {
      playSoundMock.mockClear();
      now += 100;
      fireEvent.mouseEnter(link);
      expect(playSoundMock).toHaveBeenCalledWith(
        tick001Sound.dataUri,
        expect.objectContaining({ volume: expect.any(Number) })
      );
    }

    nowSpy.mockRestore();
  });
});
