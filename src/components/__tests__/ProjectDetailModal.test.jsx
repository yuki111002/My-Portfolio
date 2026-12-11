import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProjectDetailModal from '@/components/ProjectDetailModal';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { tick001Sound } from '@/lib/tick-001';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
  warmUpSoundEngine: vi.fn().mockResolvedValue(true),
  getAudioContext: vi.fn(() => ({ state: 'running', resume: vi.fn() })),
  decodeAudioData: vi.fn().mockResolvedValue({}),
}));

const SAMPLE_PROJECT_EMPTY_SCREENSHOTS = {
  id: 'aics-portal',
  title: 'AICS Portal',
  subtitle: 'PSWDO Antique Pre-Screening & OCR',
  badges: ['CAPSTONE', 'WEBSITE'],
  logoUrl: '/AICSl-logo.jpg',
  iconType: 'gov',
  visitUrl: 'https://aicsportal.dev',
  about:
    'Web-based Assistance to Individuals in Crisis Situation (AICS) pre-screening and automated document verification portal built for PSWDO Antique.',
  features: [
    'Automated OCR and computer-vision document verification',
    'Applicant pre-screening workflow with status tracking',
    'Automated SMS distribution notifications',
    '"Ask AICS" virtual assistant for eligibility questions',
  ],
  techStack: [
    'PHP',
    'MySQL',
    'Tailwind CSS',
    'JavaScript',
    'Python OCR',
    'Gemini API',
    'Groq RAG',
  ],
  screenshots: [],
};

const SAMPLE_PROJECT_WITH_SCREENSHOTS = {
  ...SAMPLE_PROJECT_EMPTY_SCREENSHOTS,
  id: 'studybuddy',
  title: 'StudyBuddy',
  subtitle: 'AI Learning & Quiz Companion',
  logoUrl: '/StudyBuddy-logo.jpg',
  visitUrl: 'https://studybuddy-ph.vercel.app/',
  techStack: [
    'Next.js',
    'React',
    'TypeScript',
    'Tailwind CSS',
    'Neon PostgreSQL',
    'Prisma',
    'Gemini API',
    'Groq',
  ],
  screenshots: [
    {
      src: '/StudyBuddy-preview.png',
      alt: 'StudyBuddy landing page',
      caption: 'StudyBuddy Landing Page',
    },
    {
      src: '/screenshots/studybuddy-dashboard.png',
      alt: 'StudyBuddy dashboard',
      caption: 'Study Dashboard with Decks & Attempts',
    },
    '/screenshots/study-buddy-createquiz.png',
  ],
};

describe('ProjectDetailModal', () => {
  beforeEach(() => {
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
    document.body.style.overflow = '';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders nothing when project is null', () => {
    render(<ProjectDetailModal project={null} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders via portal into document.body with arrow-free sliding Visit Website CTA, placeholder carousel, tech stack logos, and body scroll lock', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { unmount } = render(
      <PreferencesProvider>
        <ProjectDetailModal
          project={SAMPLE_PROJECT_EMPTY_SCREENSHOTS}
          onClose={onClose}
        />
      </PreferencesProvider>
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog.parentElement).toBe(document.body);
    expect(dialog.className).toMatch(/z-\[100\]/);
    expect(dialog.className).toMatch(/backdrop-blur-md/);
    expect(dialog.className).toMatch(/animate-fade-in/);
    expect(dialog.firstElementChild.className).toMatch(/animate-modal-in/);
    expect(dialog.firstElementChild.className).toMatch(/w-\[94vw\]/);
    expect(dialog.firstElementChild.className).toMatch(/max-w-\[1280px\]/);
    expect(document.body.style.overflow).toBe('hidden');

    // Header: logo, badges, title, subtitle, arrow-free sliding Visit Website CTA
    expect(within(dialog).getByAltText('AICS Portal logo')).toHaveAttribute(
      'src',
      '/AICSl-logo.jpg'
    );
    expect(within(dialog).getByText('CAPSTONE')).toBeInTheDocument();
    expect(within(dialog).getByText('WEBSITE')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('heading', { name: /AICS Portal/i })
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(SAMPLE_PROJECT_EMPTY_SCREENSHOTS.subtitle)
    ).toBeInTheDocument();

    const visitLink = within(dialog).getByRole('link', {
      name: /^visit website$/i,
    });
    expect(visitLink).toHaveAttribute('href', 'https://aicsportal.dev');
    expect(visitLink).toHaveAttribute('target', '_blank');
    expect(visitLink.textContent).not.toContain('↗');
    const hoverFill = visitLink.querySelector('[data-visit-hover-fill="true"]');
    expect(hoverFill).toBeInTheDocument();
    expect(hoverFill.className).toMatch(/-translate-x-full/);
    expect(hoverFill.className).toMatch(/group-hover:translate-x-0/);
    expect(
      visitLink.querySelector('[data-cta-hover-shine="true"]')
    ).toBeInTheDocument();

    // Widened 2-column split body: text details on left (lg:order-1), screenshot gallery on right (lg:order-2)
    const splitBody = within(dialog).getByTestId('modal-split-body');
    expect(splitBody.className).toMatch(/lg:grid-cols-\[1\.05fr_1\.35fr\]/);
    const detailsCol = within(splitBody).getByTestId('modal-details-column');
    const galleryCol = within(splitBody).getByTestId('modal-gallery-column');
    expect(detailsCol.className).toMatch(/lg:order-1/);
    expect(galleryCol.className).toMatch(/lg:order-2/);
    expect(
      detailsCol.compareDocumentPosition(galleryCol) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(within(detailsCol).getByText(/^about$/i)).toBeInTheDocument();
    expect(within(detailsCol).getByText(/^key features$/i)).toBeInTheDocument();
    expect(within(detailsCol).getByText(/^tech stack$/i)).toBeInTheDocument();
    expect(
      within(galleryCol).getByRole('button', { name: /previous screenshot/i })
    ).toBeInTheDocument();
    expect(
      within(galleryCol).getByRole('button', { name: /next screenshot/i })
    ).toBeInTheDocument();

    // Carousel with placeholder state and working Previous / Next / dot controls
    const carousel = within(dialog).getByRole('region', {
      name: /AICS Portal screenshots/i,
    });
    expect(carousel).toHaveAttribute('aria-roledescription', 'carousel');
    expect(
      within(carousel).getByText(/screenshots coming soon/i)
    ).toBeInTheDocument();
    expect(within(carousel).getByText(/portfolioData\.js/i)).toBeInTheDocument();

    const nextBtn = within(carousel).getByRole('button', {
      name: /next screenshot/i,
    });
    const prevBtn = within(carousel).getByRole('button', {
      name: /previous screenshot/i,
    });
    const dots = within(carousel).getAllByRole('button', {
      name: /view slide \d+/i,
    });
    expect(dots.length).toBeGreaterThanOrEqual(2);
    expect(dots[0]).toHaveAttribute('aria-current', 'true');

    await user.click(nextBtn);
    expect(dots[1]).toHaveAttribute('aria-current', 'true');
    expect(playSoundMock).toHaveBeenCalledWith(
      tick001Sound.dataUri,
      expect.objectContaining({ volume: expect.any(Number) })
    );

    await user.click(prevBtn);
    expect(dots[0]).toHaveAttribute('aria-current', 'true');

    // Details body: ABOUT, KEY FEATURES, TECH STACK with SVG logo inside every pill
    expect(within(dialog).getByText(/^about$/i)).toBeInTheDocument();
    expect(
      within(dialog).getByText(SAMPLE_PROJECT_EMPTY_SCREENSHOTS.about)
    ).toBeInTheDocument();

    expect(within(dialog).getByText(/^key features$/i)).toBeInTheDocument();
    for (const feature of SAMPLE_PROJECT_EMPTY_SCREENSHOTS.features) {
      expect(within(dialog).getByText(feature)).toBeInTheDocument();
    }

    expect(within(dialog).getByText(/^tech stack$/i)).toBeInTheDocument();
    for (const tech of SAMPLE_PROJECT_EMPTY_SCREENSHOTS.techStack) {
      const label = within(dialog).getByText(tech);
      const pill = label.closest('li');
      expect(pill).toBeInTheDocument();
      const iconSvg = pill.querySelector(`svg[data-tech-icon="${tech}"]`);
      expect(iconSvg).toBeInTheDocument();
    }

    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('mounts all real screenshots simultaneously inside a rounded-2xl overflow-hidden frame with eager decoding and switches active slide opacity/transform immediately', async () => {
    const user = userEvent.setup();
    render(
      <ProjectDetailModal
        project={SAMPLE_PROJECT_WITH_SCREENSHOTS}
        onClose={vi.fn()}
      />
    );

    const dialog = screen.getByRole('dialog');
    const stage = within(dialog).getByTestId('modal-carousel-stage');
    expect(stage.className).toMatch(/rounded-2xl/);
    expect(stage.className).toMatch(/overflow-hidden/);

    // All 3 screenshots are mounted in the DOM simultaneously for zero-delay transitions
    const slide1Img = within(stage).getByAltText('StudyBuddy landing page');
    const slide2Img = within(stage).getByAltText('StudyBuddy dashboard');
    const slide3Img = within(stage).getByAltText(/StudyBuddy screenshot 3/i);

    expect(slide1Img).toHaveAttribute('src', '/StudyBuddy-preview.png');
    expect(slide2Img).toHaveAttribute('src', '/screenshots/studybuddy-dashboard.png');
    expect(slide3Img).toHaveAttribute('src', '/screenshots/study-buddy-createquiz.png');

    for (const img of [slide1Img, slide2Img, slide3Img]) {
      expect(img).toHaveAttribute('loading', 'eager');
      expect(img).toHaveAttribute('decoding', 'async');
      expect(img.className).toMatch(/rounded-none/);
    }

    const slide1 = slide1Img.closest('[role="group"]');
    const slide2 = slide2Img.closest('[role="group"]');
    const slide3 = slide3Img.closest('[role="group"]');

    expect(slide1).toHaveAttribute('data-slide-active', 'true');
    expect(slide1.className).toMatch(/opacity-100/);
    expect(slide2).toHaveAttribute('data-slide-active', 'false');
    expect(slide2.className).toMatch(/opacity-0/);
    expect(within(stage).getByText('StudyBuddy Landing Page')).toBeInTheDocument();

    // Clicking Next immediately activates slide 2 without unmounting slide 1
    await user.click(
      within(dialog).getByRole('button', { name: /next screenshot/i })
    );
    expect(slide1).toHaveAttribute('data-slide-active', 'false');
    expect(slide1.className).toMatch(/opacity-0/);
    expect(slide2).toHaveAttribute('data-slide-active', 'true');
    expect(slide2.className).toMatch(/opacity-100/);
    expect(slide1Img).toBeInTheDocument();

    // Clicking Next again activates slide 3
    await user.click(
      within(dialog).getByRole('button', { name: /next screenshot/i })
    );
    expect(slide3).toHaveAttribute('data-slide-active', 'true');
    expect(slide3.className).toMatch(/opacity-100/);

    for (const tech of SAMPLE_PROJECT_WITH_SCREENSHOTS.techStack) {
      const pill = within(dialog).getByText(tech).closest('li');
      expect(pill.querySelector(`svg[data-tech-icon="${tech}"]`)).toBeInTheDocument();
    }
  });

  it('closes on Escape key, close button click, and backdrop click, but not when clicking inside the modal panel', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <PreferencesProvider>
        <ProjectDetailModal
          project={SAMPLE_PROJECT_EMPTY_SCREENSHOTS}
          onClose={onClose}
        />
      </PreferencesProvider>
    );

    const dialog = screen.getByRole('dialog');

    // Clicking inside the panel must not close
    await user.click(within(dialog).getByText(/^about$/i));
    expect(onClose).not.toHaveBeenCalled();

    // Pressing Escape closes
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    // Clicking X button closes
    await user.click(
      within(dialog).getByRole('button', { name: /close project details/i })
    );
    expect(onClose).toHaveBeenCalledTimes(2);

    // Clicking backdrop closes
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('auto-advances modal screenshots every 10000ms, pauses on stage hover, resets on manual controls, and renders a timer progress bar', () => {
    vi.useFakeTimers();

    render(
      <PreferencesProvider>
        <ProjectDetailModal
          project={SAMPLE_PROJECT_WITH_SCREENSHOTS}
          onClose={vi.fn()}
        />
      </PreferencesProvider>
    );

    const dialog = screen.getByRole('dialog');
    const stage = within(dialog).getByTestId('modal-carousel-stage');
    const timerBar = within(stage).getByTestId('modal-slide-timer');
    const timerFill = timerBar.querySelector('.modal-slide-progress-fill');
    expect(timerBar).toBeInTheDocument();
    expect(timerFill).toBeInTheDocument();
    expect(timerFill.style.animationPlayState).toBe('running');

    const dots = within(dialog).getAllByRole('button', { name: /view slide \d+/i });
    expect(dots[0]).toHaveAttribute('aria-current', 'true');

    // Does not advance at 5000ms
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(dots[0]).toHaveAttribute('aria-current', 'true');

    // Auto-advances to slide 2 at 10000ms
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(dots[1]).toHaveAttribute('aria-current', 'true');

    // Hovering image stage pauses both timer bar and auto-scroll
    fireEvent.mouseEnter(stage);
    expect(
      within(stage)
        .getByTestId('modal-slide-timer')
        .querySelector('.modal-slide-progress-fill').style.animationPlayState
    ).toBe('paused');
    act(() => {
      vi.advanceTimersByTime(15000);
    });
    expect(dots[1]).toHaveAttribute('aria-current', 'true');

    // Leaving image stage resumes 10000ms auto-scroll -> slide 3
    fireEvent.mouseLeave(stage);
    expect(
      within(stage)
        .getByTestId('modal-slide-timer')
        .querySelector('.modal-slide-progress-fill').style.animationPlayState
    ).toBe('running');
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(dots[2]).toHaveAttribute('aria-current', 'true');

    // Manual Next click after 6000ms resets the 10000ms timer cleanly
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /next screenshot/i }));
    expect(dots[0]).toHaveAttribute('aria-current', 'true');

    // Should NOT advance 6000ms later (would have if timer hadn't reset)
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(dots[0]).toHaveAttribute('aria-current', 'true');

    // Advances after full remaining 4000ms (total 10000ms since manual click)
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(dots[1]).toHaveAttribute('aria-current', 'true');
  });
});
