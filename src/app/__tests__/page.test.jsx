import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import HomePage from '@/app/page';
import {
  PROJECTS,
  EXPERIENCES,
  BADGES_AND_CERTIFICATIONS,
} from '@/data/portfolioData';

describe('HomePage portfolio layout, elevated dark palette, and badges & certifications', () => {
  it('uses the elevated #121215 dark canvas and layered #f4f4f6 light canvas tokens', () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), 'src/app/globals.css'),
      'utf8'
    );
    expect(css).toContain('--canvas: #121215');
    expect(css).toContain('--canvas: #f4f4f6');
    expect(css).toContain('--card: #ffffff');
    expect(css).not.toContain('--canvas: #080808');
  });

  it('renders hero with centered mobile portrait, 4-icon AI cluster tooltips, and concise AI engineering + prompting pills', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Nathaniel Yu' })
    ).toBeInTheDocument();

    const portrait = screen.getByAltText(/Nathaniel Yu/i);
    expect(portrait).toHaveAttribute('src', '/profile_2.jpg');
    expect(portrait.className).toMatch(/portrait-editorial/);
    expect(portrait.parentElement.className).toMatch(/mx-auto/);

    const hero = screen.getByRole('banner');
    expect(within(hero).getByText('Gemini')).toBeInTheDocument();
    expect(within(hero).getByText('Groq')).toBeInTheDocument();
    expect(within(hero).getByText('AI Agents')).toBeInTheDocument();
    expect(within(hero).getByText('Prompting')).toBeInTheDocument();
    expect(within(hero).getByText(/IT student/i)).toBeInTheDocument();
    expect(within(hero).getByText('AI engineering')).toBeInTheDocument();
    expect(within(hero).getByText('prompting')).toBeInTheDocument();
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

    expect(within(expList).getByText('2023–2027')).toBeInTheDocument();
    expect(
      within(expSection).getByRole('link', { name: /view all/i })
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
});
