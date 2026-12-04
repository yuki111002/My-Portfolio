import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, within, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProjectsDeck from '@/components/ProjectsDeck';
import { PROJECTS } from '@/data/portfolioData';

describe('ProjectsDeck interactive fanned card deck', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders tall enlarged AICS Portal card with header logo, center preview image, compact description below, blurred side cards, Visit button without footer tech text, and progress bar', () => {
    render(<ProjectsDeck projects={PROJECTS} />);

    const activeCard = screen.getByRole('article');
    expect(activeCard.className).toMatch(/h-\[450px\]/);
    expect(activeCard.className).toMatch(/sm:h-\[540px\]/);
    expect(activeCard.parentElement.className).toMatch(/sm:w-\[460px\]/);
    expect(activeCard.parentElement.className).not.toMatch(/blur-\[/);
    expect(within(activeCard).getByText(/AICS Portal/)).toBeInTheDocument();
    expect(within(activeCard).getByText('CAPSTONE')).toBeInTheDocument();
    expect(within(activeCard).getByText('WEBSITE')).toBeInTheDocument();

    // Small project logo stays in the header band
    const logoImg = within(activeCard).getByAltText('AICS Portal logo');
    expect(logoImg).toHaveAttribute('src', '/AICSl-logo.jpg');

    // Center picture frame displays AICS preview screenshot between header logo and description below
    const mediaFrame = within(activeCard).getByTestId('project-card-media');
    expect(mediaFrame).toBeInTheDocument();
    expect(mediaFrame).toHaveAttribute('data-has-preview', 'true');
    expect(
      within(mediaFrame).getByAltText('AICS Portal preview')
    ).toHaveAttribute('src', '/AICS-preview.jpg');
    expect(
      logoImg.compareDocumentPosition(mediaFrame) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    const description = within(activeCard).getByText(PROJECTS[0].description);
    expect(
      mediaFrame.compareDocumentPosition(description) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    // Footer tech stack label MUST NOT appear beside Visit button
    expect(
      within(activeCard).queryByText(/PHP · MySQL · Python OCR/i)
    ).not.toBeInTheDocument();

    // Background 2 side cards are slanted AND blurred so only the middle card is readable
    const prevSideCard = screen.getByRole('button', {
      name: /view previous project:/i,
    });
    const nextSideCard = screen.getByRole('button', {
      name: /view next project:/i,
    });
    expect(prevSideCard.className).toMatch(/h-\[450px\]/);
    expect(nextSideCard.className).toMatch(/h-\[450px\]/);
    expect(prevSideCard.parentElement.className).toMatch(/-rotate-6/);
    expect(nextSideCard.parentElement.className).toMatch(/rotate-6/);
    expect(prevSideCard.parentElement.className).toMatch(/blur-\[/);
    expect(nextSideCard.parentElement.className).toMatch(/blur-\[/);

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

  it('cycles through projects showing respective previews (StudyBuddy, SAC Reserve placeholder) and no footer tech text', async () => {
    const user = userEvent.setup();
    render(<ProjectsDeck projects={PROJECTS} />);

    await user.click(screen.getByRole('button', { name: /^next project$/i }));

    let activeCard = screen.getByRole('article');
    expect(within(activeCard).getByText(/StudyBuddy/)).toBeInTheDocument();
    expect(within(activeCard).getByText('PERSONAL PROJECT')).toBeInTheDocument();
    expect(
      within(activeCard).getByAltText('StudyBuddy preview')
    ).toHaveAttribute('src', '/StudyBuddy-preview.png');
    expect(
      within(activeCard).queryByText(/Next\.js · React · Neon PostgreSQL/i)
    ).not.toBeInTheDocument();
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
      within(activeCard).getByTestId('project-card-media')
    ).toHaveAttribute('data-has-preview', 'false');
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

  it('restarts and runs the 10000ms auto-scroll timer after clicking Next or Previous even while pointer remains on the button', () => {
    vi.useFakeTimers();
    render(<ProjectsDeck projects={PROJECTS} />);

    const deckRegion = screen.getByRole('region', {
      name: /featured projects carousel/i,
    });
    const nextBtn = screen.getByRole('button', { name: /^next project$/i });
    const prevBtn = screen.getByRole('button', { name: /^previous project$/i });

    // Real desktop interaction: mouse enters region -> clicks Next (giving button focus) -> mouse stays over button
    fireEvent.mouseEnter(deckRegion);
    fireEvent.focus(nextBtn);
    fireEvent.click(nextBtn);

    expect(
      screen.getByRole('button', { name: /select project StudyBuddy/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Progress bar must be running (not frozen paused!)
    const progressFill = screen
      .getByTestId('project-progress-bar')
      .querySelector('.project-progress-fill');
    expect(progressFill.style.animationPlayState).toBe('running');

    // After 10000ms, carousel auto-advances from StudyBuddy -> Mt. Igbobolo Resort
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('button', { name: /select project Mt\. Igbobolo Resort/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Same for Previous button: clicking Previous restarts the 10000ms timer cleanly
    fireEvent.focus(prevBtn);
    fireEvent.click(prevBtn);
    expect(
      screen.getByRole('button', { name: /select project StudyBuddy/i })
    ).toHaveAttribute('aria-pressed', 'true');

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('button', { name: /select project Mt\. Igbobolo Resort/i })
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
