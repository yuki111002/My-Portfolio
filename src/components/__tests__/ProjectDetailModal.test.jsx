import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProjectDetailModal from '@/components/ProjectDetailModal';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { tick001Sound } from '@/lib/tick-001';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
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
  techStack: ['PHP', 'MySQL', 'Tailwind CSS', 'Python OCR'],
  screenshots: [],
};

const SAMPLE_PROJECT_WITH_SCREENSHOTS = {
  ...SAMPLE_PROJECT_EMPTY_SCREENSHOTS,
  id: 'studybuddy',
  title: 'StudyBuddy',
  subtitle: 'AI Learning & Quiz Companion',
  logoUrl: '/StudyBuddy-logo.jpg',
  visitUrl: 'https://studybuddy-ph.vercel.app/',
  screenshots: [
    { src: '/screenshots/sb-1.png', alt: 'StudyBuddy dashboard' },
    '/screenshots/sb-2.png',
  ],
};

describe('ProjectDetailModal', () => {
  beforeEach(() => {
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
    document.body.style.overflow = '';
  });

  it('renders nothing when project is null', () => {
    render(<ProjectDetailModal project={null} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders via portal into document.body with header, placeholder carousel, about, features, tech stack, and body scroll lock', async () => {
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
    expect(document.body.style.overflow).toBe('hidden');

    // Header: logo, badges, title, subtitle, Visit Website CTA, close button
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
      name: /visit website ↗/i,
    });
    expect(visitLink).toHaveAttribute('href', 'https://aicsportal.dev');
    expect(visitLink).toHaveAttribute('target', '_blank');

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

    // Details body: ABOUT, KEY FEATURES, TECH STACK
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
      expect(within(dialog).getByText(tech)).toBeInTheDocument();
    }

    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('renders real screenshot images and cycles them when project.screenshots is populated', async () => {
    const user = userEvent.setup();
    render(
      <ProjectDetailModal
        project={SAMPLE_PROJECT_WITH_SCREENSHOTS}
        onClose={vi.fn()}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByAltText('StudyBuddy dashboard')
    ).toHaveAttribute('src', '/screenshots/sb-1.png');

    await user.click(
      within(dialog).getByRole('button', { name: /next screenshot/i })
    );

    expect(
      within(dialog).getByAltText(/StudyBuddy screenshot 2/i)
    ).toHaveAttribute('src', '/screenshots/sb-2.png');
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
});
