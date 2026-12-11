import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, within, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProjectsDeck from '@/components/ProjectsDeck';
import { PROJECTS } from '@/data/portfolioData';

describe('ProjectsDeck interactive fanned card deck', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.style.overflow = '';
  });

  it('renders 2-project deck with centered arrow-free sliding Visit button, no Details link, blurred side card, and progress bar', () => {
    render(<ProjectsDeck projects={PROJECTS} />);

    const activeCard = screen.getByRole('article');
    expect(activeCard.className).toMatch(/card-border-shine/);
    expect(
      activeCard.querySelector('[data-card-border-shine="true"]')
    ).toBeInTheDocument();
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

    // Footer tech stack label and Details → link MUST NOT appear
    expect(
      within(activeCard).queryByText(/PHP · MySQL · Python OCR/i)
    ).not.toBeInTheDocument();
    expect(within(activeCard).queryByText(/details/i)).not.toBeInTheDocument();

    // Adjacent preview card is StudyBuddy, slanted and blurred
    const nextSideCard = screen.getByRole('button', {
      name: /view next project: StudyBuddy/i,
    });
    expect(nextSideCard.className).toMatch(/h-\[450px\]/);
    expect(nextSideCard.parentElement.className).toMatch(/rotate-6/);
    expect(nextSideCard.parentElement.className).toMatch(/blur-\[/);

    // Removed projects are absent
    expect(screen.queryByText(/Mt\. Igbobolo Resort/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/SAC Reserve/i)).not.toBeInTheDocument();

    // Centered Visit button without ↗ arrow and with sliding left-to-right hover fill layer
    const visitLink = within(activeCard).getByRole('link', {
      name: /^visit$/i,
    });
    expect(visitLink).toHaveAttribute('href', 'https://aicsportal.dev');
    expect(visitLink.textContent).not.toContain('↗');
    expect(visitLink.parentElement.className).toMatch(/\bjustify-center\b/);

    const hoverFill = visitLink.querySelector('[data-visit-hover-fill="true"]');
    expect(hoverFill).toBeInTheDocument();
    expect(hoverFill.className).toMatch(/-translate-x-full/);
    expect(hoverFill.className).toMatch(/group-hover:translate-x-0/);
    expect(
      visitLink.querySelector('[data-cta-hover-shine="true"]')
    ).toBeInTheDocument();

    expect(
      within(activeCard).getByTestId('project-progress-bar')
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('link', { name: /live demo/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /source code/i })
    ).not.toBeInTheDocument();
  });

  it('cycles cleanly between AICS Portal and StudyBuddy', async () => {
    const user = userEvent.setup();
    render(<ProjectsDeck projects={PROJECTS} />);

    await user.click(screen.getByRole('button', { name: /^next project$/i }));

    let activeCard = screen.getByRole('article');
    expect(within(activeCard).getByText(/StudyBuddy/)).toBeInTheDocument();
    expect(within(activeCard).getByText('PERSONAL PROJECT')).toBeInTheDocument();
    expect(
      within(activeCard).getByAltText('StudyBuddy preview')
    ).toHaveAttribute('src', '/studybuddy-landing.png');
    expect(
      within(activeCard).getByRole('link', { name: /^visit$/i })
    ).toHaveAttribute('href', 'https://studybuddy-ph.vercel.app/');

    await user.click(
      screen.getByRole('button', { name: /select project AICS Portal/i })
    );

    activeCard = screen.getByRole('article');
    expect(within(activeCard).getByText(/AICS Portal/)).toBeInTheDocument();
  });

  it('opens ProjectDetailModal when clicking the active card, closes on Escape/X, and does not open when clicking Visit directly', async () => {
    const user = userEvent.setup();
    render(<ProjectsDeck projects={PROJECTS} />);

    const activeCard = screen.getByRole('article');
    const visitLink = within(activeCard).getByRole('link', {
      name: /^visit$/i,
    });

    // Clicking Visit directly must NOT open the modal
    visitLink.addEventListener('click', (e) => e.preventDefault());
    await user.click(visitLink);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Clicking the card opens ProjectDetailModal with details
    await user.click(activeCard);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByAltText('AICS Portal logo')).toBeInTheDocument();
    const modalVisitLink = within(dialog).getByRole('link', {
      name: /^visit website$/i,
    });
    expect(modalVisitLink).toHaveAttribute('href', 'https://aicsportal.dev');
    expect(modalVisitLink.textContent).not.toContain('↗');
    expect(
      within(dialog).getByRole('button', { name: /previous screenshot/i })
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: /next screenshot/i })
    ).toBeInTheDocument();
    expect(within(dialog).getByText(PROJECTS[0].about)).toBeInTheDocument();
    expect(within(dialog).getByText(PROJECTS[0].features[0])).toBeInTheDocument();
    expect(within(dialog).getByText('Groq RAG')).toBeInTheDocument();

    // Escape closes cleanly
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Open again and close via X button
    await user.click(activeCard);
    await user.click(
      screen.getByRole('button', { name: /close project details/i })
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('auto-advances after 10000ms and keeps timer and progress bar running while hovered', () => {
    vi.useFakeTimers();
    render(<ProjectsDeck projects={PROJECTS} />);

    const deckRegion = screen.getByRole('region', {
      name: /featured projects carousel/i,
    });
    const activeCard = screen.getByRole('article');

    expect(
      screen.getByRole('button', { name: /select project AICS Portal/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Hovering both the deck region and the active project card must NOT pause the timer
    fireEvent.mouseEnter(deckRegion);
    fireEvent.mouseEnter(activeCard);

    const progressFill = screen
      .getByTestId('project-progress-bar')
      .querySelector('.project-progress-fill');
    expect(progressFill.style.animationPlayState).toBe('running');

    // Should NOT advance at 5000ms
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(
      screen.getByRole('button', { name: /select project AICS Portal/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Continues advancing cleanly at 10000ms even while pointer stays hovered over the card
    act(() => {
      vi.advanceTimersByTime(5000);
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

    fireEvent.mouseEnter(deckRegion);
    fireEvent.focus(nextBtn);
    fireEvent.click(nextBtn);

    expect(
      screen.getByRole('button', { name: /select project StudyBuddy/i })
    ).toHaveAttribute('aria-pressed', 'true');

    const progressFill = screen
      .getByTestId('project-progress-bar')
      .querySelector('.project-progress-fill');
    expect(progressFill.style.animationPlayState).toBe('running');

    // After 10000ms, carousel auto-advances from StudyBuddy -> AICS Portal
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('button', { name: /select project AICS Portal/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Clicking Previous goes to StudyBuddy and restarts the 10000ms timer cleanly
    fireEvent.focus(prevBtn);
    fireEvent.click(prevBtn);
    expect(
      screen.getByRole('button', { name: /select project StudyBuddy/i })
    ).toHaveAttribute('aria-pressed', 'true');

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('button', { name: /select project AICS Portal/i })
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
