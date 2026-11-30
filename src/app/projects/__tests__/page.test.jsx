import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import ProjectsPage from '@/app/projects/page';
import { PROJECTS } from '@/data/portfolioData';

describe('Dedicated /projects showcase page', () => {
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
});
