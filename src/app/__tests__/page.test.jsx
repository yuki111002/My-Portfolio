import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import HomePage from '@/app/page';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { tick001Sound } from '@/lib/tick-001';
import {
  PROJECTS,
  EXPERIENCES,
  BADGES_AND_CERTIFICATIONS,
} from '@/data/portfolioData';

const playSoundMock = vi.fn().mockResolvedValue({ stop: vi.fn() });

vi.mock('@/lib/sound-engine', () => ({
  playSound: (...args) => playSoundMock(...args),
  warmUpSoundEngine: vi.fn().mockResolvedValue(true),
  getAudioContext: vi.fn(() => ({ state: 'running', resume: vi.fn() })),
  decodeAudioData: vi.fn().mockResolvedValue({}),
}));

describe('HomePage portfolio layout, elevated dark palette, and badges & certifications', () => {
  beforeEach(() => {
    playSoundMock.mockClear();
    window.AudioContext = vi.fn();
  });
  it('uses the Sage Pine dark (#0B100B) and light (#DFE3D4) palette tokens and minimalist thin-line pill scrollbar tokens', () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/globals.css'),
      'utf8'
    );
    expect(css).toContain('--sage-mist: #DFE3D4');
    expect(css).toContain('--sage-soft: #A7B79C');
    expect(css).toContain('--sage-pine: #5F765E');
    expect(css).toContain('--sage-forest: #223225');
    expect(css).toContain('--sage-obsidian: #0B100B');
    expect(css).toContain('--canvas: #0B100B');
    expect(css).toContain('--canvas: #DFE3D4');
    expect(css).toContain('--card: #F4F6EE');
    expect(css).toContain('--card: #121A13');
    expect(css).toContain('::-webkit-scrollbar');
    expect(css).toContain('::-webkit-scrollbar-button');
    expect(css).toContain('::-webkit-scrollbar-track');
    expect(css).toContain('::-webkit-scrollbar-thumb');
    expect(css).toContain('cubic-bezier(0.22, 1, 0.36, 1)');
    expect(css).toContain('.portrait-bottom-fade');
    expect(css).toContain('mask-image: linear-gradient(to bottom, #000 62%, transparent 100%)');
    expect(css).toContain('.animate-fade-in');
    expect(css).toContain('.animate-modal-in');

    const layoutSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/layout.js'),
      'utf8'
    );
    expect(layoutSrc).not.toMatch(/geistPixel\.variable\}\s+dark/);
    expect(layoutSrc).toMatch(/t\s*===\s*['"]dark['"]\s*\?\s*['"]dark['"]\s*:\s*['"]light['"]/);
  });

  it('renders minimal 100dvh landing hero with 2-column metadata bar, balanced mosaic portrait, prominent GitHub/LinkedIn CTAs, and no hero background signature', () => {
    const { container } = render(
      <PreferencesProvider>
        <HomePage />
      </PreferencesProvider>
    );

    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Nathaniel Yu',
    });
    expect(heading).toBeInTheDocument();
    expect(heading.className).toMatch(/font-pixel/);

    const hero = screen.getByRole('banner');
    expect(within(hero).queryByText(/^currently$/i)).not.toBeInTheDocument();
    expect(within(hero).queryByText(/AI-First Builder/i)).not.toBeInTheDocument();
    expect(within(hero).getByText(/^based in$/i)).toBeInTheDocument();
    expect(within(hero).getByText(/^focus$/i)).toBeInTheDocument();
    expect(within(hero).getAllByText('Antique, PH').length).toBeGreaterThan(0);
    expect(
      within(hero).getAllByText('Full-Stack Web Developer').length
    ).toBeGreaterThan(0);

    const canvas = container.querySelector(
      'canvas[data-portrait-src="/profile.jpg"]'
    );
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('data-color-mode', 'sage-pine');
    expect(
      container.querySelector('[data-rift-runway="true"]')
    ).toBeInTheDocument();
    expect(
      container.querySelectorAll('svg[data-signature-mark="true"]')
    ).toHaveLength(0);

    const githubCta = within(hero).getByRole('link', { name: /^github$/i });
    const linkedinCta = within(hero).getByRole('link', { name: /^linkedin$/i });
    expect(githubCta).toHaveAttribute('data-cta-variant', 'primary');
    expect(linkedinCta).toHaveAttribute('data-cta-variant', 'secondary');
    expect(
      heading.compareDocumentPosition(githubCta) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      heading.compareDocumentPosition(linkedinCta) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    expect(hero.textContent).toContain('Web Developer & AI Engineer');
    expect(hero.textContent).toContain(
      'Fourth-year IT student focused on software engineering and applied AI—building practical web apps for everyday use.'
    );
    expect(hero.textContent).not.toMatch(/junior developer/i);

    expect(
      within(hero).queryByRole('button', { name: /explore the work/i })
    ).not.toBeInTheDocument();
  });

  it('renders 01 — projects with logo image for AICS Portal and internal /projects link', () => {
    render(<HomePage />);

    const projectsHeading = screen.getByRole('heading', {
      name: /01 — projects/i,
    });
    const projectsSection = projectsHeading.closest('section');

    expect(
      within(projectsSection).getByRole('link', { name: /all projects/i })
    ).toHaveAttribute('href', '/projects');

    const activeCard = within(projectsSection).getByRole('article');
    const logoImg = within(activeCard).getByAltText(`${PROJECTS[0].title} logo`);
    expect(logoImg).toHaveAttribute('src', '/AICSl-logo.jpg');
  });

  it('renders 02 — experience & milestones on a single-line header row with IBM, Concentrix, and /stack VIEW ALL link', () => {
    render(<HomePage />);

    const mainEl = screen.getByRole('main');
    expect(mainEl.className).toMatch(/max-w-5xl|max-w-6xl/);
    expect(mainEl.className).toMatch(/pb-\[35vh\]/);
    expect(mainEl.className).toMatch(/space-y-24/);

    const expHeading = screen.getByRole('heading', {
      name: /02 — experience & milestones/i,
    });
    expect(expHeading.parentElement.className).toMatch(/flex-nowrap/);

    const expSection = expHeading.closest('section');
    const expList = within(expSection).getByRole('list', {
      name: /experience and milestones/i,
    });

    for (const exp of EXPERIENCES) {
      expect(within(expList).getByText(exp.title)).toBeInTheDocument();
      expect(within(expList).getByText(exp.organization)).toBeInTheDocument();
    }

    expect(
      within(expList).getByText('Full-Stack & AI Developer')
    ).toBeInTheDocument();
    expect(
      within(expList).queryByText(/AI-First Software Builder/i)
    ).not.toBeInTheDocument();
    expect(expList.textContent).not.toContain('—');
    expect(within(expList).getByText('2023–2027')).toBeInTheDocument();

    // #stack and #certifications are distinct section targets separated from #experience
    const stackSection = document.getElementById('stack');
    const certsSection = document.getElementById('certifications');
    expect(stackSection).toBeInTheDocument();
    expect(certsSection).toBeInTheDocument();
    expect(stackSection.tagName).toBe('SECTION');
    expect(certsSection.tagName).toBe('SECTION');
    expect(expSection).not.toContainElement(stackSection);
    expect(stackSection).not.toContainElement(certsSection);
    expect(
      within(stackSection).getByRole('heading', {
        name: /^tech stack & workflow$/i,
      })
    ).toBeInTheDocument();
    expect(
      within(stackSection).getByRole('link', { name: /view all/i })
    ).toHaveAttribute('href', '/stack');
  });

  it('renders 03 — badges & certifications with real IBM SkillsBuild certificate and omits footer', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { name: /03 — badges & certifications/i })
    ).toBeInTheDocument();

    expect(
      screen.getByText(BADGES_AND_CERTIFICATIONS[0].title)
    ).toBeInTheDocument();
    expect(document.getElementById('certifications')).toBeInTheDocument();

    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: /github contribution/i })
    ).not.toBeInTheDocument();
  });

  it('plays hover tick sound on ALL PROJECTS, GITHUB ARCHIVE, and hero social links', () => {
    let now = 1000;
    const nowSpy = vi.spyOn(Date, 'now').mockImplementation(() => now);

    render(
      <PreferencesProvider>
        <HomePage />
      </PreferencesProvider>
    );

    const hero = screen.getByRole('banner');
    const links = [
      screen.getByRole('link', { name: /all projects/i }),
      screen.getByRole('link', { name: /github archive/i }),
      within(hero).getByRole('link', { name: /^github$/i }),
      within(hero).getByRole('link', { name: /^linkedin$/i }),
    ];

    for (const link of links) {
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
