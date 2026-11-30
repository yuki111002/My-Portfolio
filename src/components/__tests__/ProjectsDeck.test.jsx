import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, within, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProjectsDeck from '@/components/ProjectsDeck';
import { PROJECTS } from '@/data/portfolioData';

describe('ProjectsDeck interactive fanned card deck', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders AICS Portal with CAPSTONE + WEBSITE badges, visible mobile slanted side cards, single Visit button, and bottom progress bar', () => {
    render(<ProjectsDeck projects={PROJECTS} />);

    const activeCard = screen.getByRole('article');
    expect(activeCard.className).toMatch(/h-\[275px\]/);
    expect(activeCard.className).toMatch(/sm:h-\[305px\]/);
    expect(within(activeCard).getByText(/AICS Portal/)).toBeInTheDocument();
    expect(within(activeCard).getByText('CAPSTONE')).toBeInTheDocument();
    expect(within(activeCard).getByText('WEBSITE')).toBeInTheDocument();

    const prevSideCard = screen.getByRole('button', {
      name: /view previous project:/i,
    });
    const nextSideCard = screen.getByRole('button', {
      name: /view next project:/i,
    });
    expect(prevSideCard.className).toMatch(/h-\[275px\]/);
    expect(nextSideCard.className).toMatch(/h-\[275px\]/);
    expect(prevSideCard.parentElement.className).toMatch(/-rotate-6/);
    expect(nextSideCard.parentElement.className).toMatch(/rotate-6/);

    const visitLink = within(activeCard).getByRole('link', {
      name: /visit ↗/i,
    });
    expect(visitLink).toHaveAttribute('href', 'https://aicsportal.dev');

    expect(
      within(activeCard).getByTestId('project-progress-bar')
    ).toBeInTheDocument();

    expect(screen.queryByRole('link', { name: /live demo/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /source code/i })).not.toBeInTheDocument();
  });

  it('cycles through projects showing exact badge counts for StudyBuddy and SAC Reserve', async () => {
    const user = userEvent.setup();
    render(<ProjectsDeck projects={PROJECTS} />);

    await user.click(screen.getByRole('button', { name: /^next project$/i }));

    let activeCard = screen.getByRole('article');
    expect(within(activeCard).getByText(/StudyBuddy/)).toBeInTheDocument();
    expect(within(activeCard).getByText('PERSONAL PROJECT')).toBeInTheDocument();
    expect(within(activeCard).getByRole('link', { name: /visit ↗/i })).toHaveAttribute(
      'href',
      'https://studybuddy-ph.vercel.app/'
    );

    await user.click(
      screen.getByRole('button', { name: /select project SAC Reserve/i })
    );

    activeCard = screen.getByRole('article');
    expect(within(activeCard).getByText(/SAC Reserve/)).toBeInTheDocument();
    expect(within(activeCard).getByText('ACADEMIC PROJECT')).toBeInTheDocument();
    expect(within(activeCard).getByText('ANDROID APP')).toBeInTheDocument();
    expect(
      within(activeCard).queryByText('PERSONAL PROJECT')
    ).not.toBeInTheDocument();
    expect(within(activeCard).getByRole('link', { name: /visit ↗/i })).toBeInTheDocument();
  });

  it('auto-advances after 10000ms and pauses while hovered', () => {
    vi.useFakeTimers();
    render(<ProjectsDeck projects={PROJECTS} />);

    const deckRegion = screen.getByRole('region', {
      name: /featured projects carousel/i,
    });

    expect(
      screen.getByRole('button', { name: /select project AICS Portal/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Should NOT advance at 5000ms
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(
      screen.getByRole('button', { name: /select project AICS Portal/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Hover pauses auto-scroll
    fireEvent.mouseEnter(deckRegion);
    act(() => {
      vi.advanceTimersByTime(12000);
    });
    expect(
      screen.getByRole('button', { name: /select project AICS Portal/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Mouse leave resumes 10000ms auto-scroll with directional animation
    fireEvent.mouseLeave(deckRegion);
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('button', { name: /select project StudyBuddy/i })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('article')).toHaveAttribute(
      'data-direction',
      'next'
    );
  });
});
