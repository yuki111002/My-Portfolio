import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  PROFILE,
  NAV_SECTIONS,
  PROJECTS,
  EXPERIENCES,
  STACK,
  STACK_CATEGORIES,
  BADGES_AND_CERTIFICATIONS,
} from '@/data/portfolioData';

describe('portfolioData single source of truth', () => {
  it('exports Nathaniel Yu profile with /profile.jpg, real social links, 2-column hero metadata, user-friendly bio, and internal /projects route', () => {
    expect(PROFILE).toBeDefined();
    expect(PROFILE.name).toBe('Nathaniel Yu');
    expect(PROFILE.email).toBe('3yunatnat@gmail.com');
    expect(PROFILE.portrait).toBe('/profile.jpg');
    expect(PROFILE.basedIn).toBe('Antique, PH');
    expect(PROFILE.focus).toBe('Full-Stack Web Developer');
    expect(PROFILE.currently).toBeUndefined();
    expect(PROFILE.heroLead).toBe('Web Developer & AI Engineer');
    expect(PROFILE.heroSubcopy).toBe(
      'Fourth-year IT student focused on software engineering and applied AI—building practical web apps for everyday use.'
    );
    expect(PROFILE.links).toEqual([
      { label: 'github', url: 'https://github.com/yuki111002' },
      {
        label: 'linkedin',
        url: 'https://www.linkedin.com/in/nathaniel-yu-987b7a343/',
      },
    ]);
    expect(PROFILE.allProjectsUrl).toBe('/projects');
  });

  it('exports exactly 4 NAV_SECTIONS matching portfolio sections only', () => {
    expect(NAV_SECTIONS).toEqual([
      { id: 'projects', label: 'Projects', href: '/#projects' },
      { id: 'experience', label: 'Experience', href: '/#experience' },
      { id: 'stack', label: 'Tech Stack', href: '/#stack' },
      { id: 'certifications', label: 'Certifications', href: '/#certifications' },
    ]);
  });

  it('exports only the 2 active PROJECTS (AICS Portal and StudyBuddy) with rich modal details and screenshots arrays', () => {
    expect(Array.isArray(PROJECTS)).toBe(true);
    expect(PROJECTS).toHaveLength(2);

    const titles = PROJECTS.map((p) => p.title);
    expect(titles).toEqual(['AICS Portal', 'StudyBuddy']);
    expect(titles).not.toContain('Mt. Igbobolo Resort');
    expect(titles).not.toContain('SAC Reserve');

    expect(PROJECTS[0].logoUrl).toBe('/AICSl-logo.jpg');
    expect(PROJECTS[0].previewImage).toBe('/AICS-preview.jpg');
    expect(PROJECTS[0].badges).toEqual(['CAPSTONE', 'WEBSITE']);
    expect(PROJECTS[0].visitUrl).toBe('https://aicsportal.dev');
    expect(PROJECTS[0].techStack).toEqual([
      'PHP',
      'MySQL',
      'Tailwind CSS',
      'JavaScript',
      'Python OCR',
      'Gemini API',
      'Groq RAG',
    ]);

    expect(PROJECTS[1].logoUrl).toBe('/StudyBuddy-logo.jpg');
    expect(PROJECTS[1].previewImage).toBe('/studybuddy-landing.png');
    expect(PROJECTS[1].badges).toEqual(['PERSONAL PROJECT', 'WEBSITE']);
    expect(PROJECTS[1].visitUrl).toBe('https://studybuddy-ph.vercel.app/');
    expect(PROJECTS[1].techStack).toEqual([
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Neon PostgreSQL',
      'Prisma',
      'Gemini API',
      'Groq',
    ]);

    expect(PROJECTS[0].screenshots.map((s) => s.src)).toEqual([
      '/AICS-preview.jpg',
      '/aics-user-dashboard.jpg',
      '/aics-user-gis.jpg',
      '/aics-admin-dashboard.jpg',
      '/aics-admin-map.jpg',
    ]);
    for (const shot of PROJECTS[0].screenshots) {
      expect(shot.alt.length).toBeGreaterThan(5);
      expect(shot.caption.length).toBeGreaterThan(5);
      expect(
        fs.existsSync(path.join(process.cwd(), 'public', shot.src))
      ).toBe(true);
    }

    expect(PROJECTS[1].screenshots).toHaveLength(4);
    expect(PROJECTS[1].screenshots.map((s) => s.src)).toEqual([
      '/studybuddy-landing.png',
      '/studybuddy-dashboard.png',
      '/studybuddy-create-quiz.png',
      '/studybuddy-quiz.png',
    ]);
    for (const shot of PROJECTS[1].screenshots) {
      expect(shot.alt.length).toBeGreaterThan(5);
      expect(shot.caption.length).toBeGreaterThan(5);
      expect(
        fs.existsSync(path.join(process.cwd(), 'public', shot.src))
      ).toBe(true);
    }

    for (const project of PROJECTS) {
      expect(project.description.length).toBeGreaterThan(20);
      expect(project.description.length).toBeLessThanOrEqual(115);
      expect(project.longDescription.length).toBeGreaterThan(20);
      expect(project.longDescription.length).toBeLessThanOrEqual(115);
      expect(typeof project.about).toBe('string');
      expect(project.about.length).toBeGreaterThan(40);
      expect(Array.isArray(project.features)).toBe(true);
      expect(project.features).toHaveLength(4);
      expect(Array.isArray(project.techStack)).toBe(true);
      expect(project.techStack.length).toBeGreaterThan(0);
      expect(Array.isArray(project.screenshots)).toBe(true);
      expect(project.screenshots.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('exports updated EXPERIENCES with Full-Stack & AI Developer and no em dashes', () => {
    expect(Array.isArray(EXPERIENCES)).toBe(true);
    expect(EXPERIENCES).toHaveLength(5);

    expect(EXPERIENCES[0]).toEqual({
      year: '2026',
      title: 'Programmer',
      organization: 'PSWDO Antique · AICS Portal',
    });
    expect(EXPERIENCES[1]).toEqual({
      year: '2026',
      title: 'IBM Philippines - Industry Visit & Seminar',
      organization: 'Eastwood City, Quezon City',
    });
    expect(EXPERIENCES[2]).toEqual({
      year: '2026',
      title: 'Concentrix - Industry Visit & Seminar',
      organization: 'Bonifacio Global City (BGC)',
    });
    expect(EXPERIENCES[3]).toEqual({
      year: '2026',
      title: 'Full-Stack & AI Developer',
      organization: 'Independent · Web & Mobile Systems',
    });
    expect(EXPERIENCES[4]).toEqual({
      year: '2023–2027',
      title: "BS in Information Technology - Dean's Lister",
      organization: "St. Anthony's College · San Jose, Antique",
    });

    for (const exp of EXPERIENCES) {
      expect(exp.title).not.toContain('—');
      expect(exp.organization).not.toContain('—');
      expect(exp.title).not.toMatch(/AI-First Software Builder/i);
    }
  });

  it('exports only the real IBM SkillsBuild certificate in BADGES_AND_CERTIFICATIONS and verified STACK_CATEGORIES', () => {
    expect(Array.isArray(BADGES_AND_CERTIFICATIONS)).toBe(true);
    expect(BADGES_AND_CERTIFICATIONS).toHaveLength(1);
    expect(BADGES_AND_CERTIFICATIONS[0]).toEqual({
      id: 'ibm-craft-precise-prompts',
      title: 'Craft Precise Prompts for AI Models',
      issuer: 'IBM SkillsBuild',
      issuedDate: '29 NOV 2026',
      verifyUrl: 'https://www.credly.com/go/c6wRaIdw',
      imageUrl: '/CraftPrecisePromptsforAIModels_Badge.webp',
    });

    expect(STACK_CATEGORIES.map((c) => c.category)).toEqual([
      'FRONTEND',
      'BACKEND & MOBILE',
      'DATABASES & CLOUD',
      'AI & AGENTIC WORKFLOWS',
      'DEVELOPER TOOLS',
    ]);
    expect(STACK).toHaveLength(18);
  });
});
