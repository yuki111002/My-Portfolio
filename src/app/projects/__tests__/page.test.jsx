import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import ProjectsPage from '@/app/projects/page';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { tick001Sound } from '@/lib/tick-001';
import { PROJECTS } from '@/data/portfolioData';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
  getAudioContext: vi.fn(() => ({ state: 'running', resume: vi.fn() })),
  decodeAudioData: vi.fn().mockResolvedValue({}),
}));

describe('Dedicated /projects showcase page', () => {
  beforeEach(() => {
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
  });
  it('renders a back link to / and the projects heading', () => {
    render(<ProjectsPage />);

    const backLink = screen.getByRole('link', { name: /← back/i });
    expect(backLink).toHaveAttribute('href', '/');

    expect(
      screen.getByRole('heading', { level: 1, name: /^projects$/i })
    ).toBeInTheDocument();
  });

  it('renders all 4 full-width project showcase cards with exact badges, Visit Website CTAs, and BUILT WITH tech rows', () => {
    render(<ProjectsPage />);

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(PROJECTS.length);

    PROJECTS.forEach((project, idx) => {
      const card = cards[idx];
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

      const cta = within(card).getByRole('link', { name: /visit website ↗/i });
      expect(cta).toHaveAttribute('href', project.visitUrl);

      expect(within(card).getByText('BUILT WITH')).toBeInTheDocument();
      expect(
        within(card).getByText(project.techStack.join(' · '))
      ).toBeInTheDocument();
    });

    expect(screen.queryByText(/app store/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/google play/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /live demo|source code/i })).not.toBeInTheDocument();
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
    const visitLinks = screen.getAllByRole('link', { name: /visit website ↗/i });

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
