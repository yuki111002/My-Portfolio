import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CertificationsSection from '@/components/CertificationsSection';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { BADGES_AND_CERTIFICATIONS } from '@/data/portfolioData';

describe('CertificationsSection compact centered card & full-screen lightbox modal', () => {
  it('renders compact centered card without an inline certificate image on the card face', () => {
    render(
      <PreferencesProvider>
        <CertificationsSection items={BADGES_AND_CERTIFICATIONS} />
      </PreferencesProvider>
    );

    expect(
      screen.getByRole('heading', { name: /03 — badges & certifications/i })
    ).toBeInTheDocument();

    expect(
      screen.getByText('Craft Precise Prompts for AI Models')
    ).toBeInTheDocument();
    expect(screen.getByText('IBM SKILLSBUILD')).toBeInTheDocument();
    expect(screen.getByText('< VERIFY >')).toBeInTheDocument();
    expect(screen.getByTestId('ibm-logo')).toBeInTheDocument();

    const certCard = screen.getByRole('article');
    expect(certCard.className).toMatch(/card-border-shine/);
    expect(
      certCard.querySelector('[data-card-border-shine="true"]')
    ).toBeInTheDocument();

    // No inline certificate <img> on the card face when modal is closed
    expect(
      screen.queryByAltText(/Craft Precise Prompts for AI Models/i)
    ).not.toBeInTheDocument();
  });

  it('opens the portal full-screen dialog modal with certificate image and Credly link when clicking the card, and closes with Escape or Close button', async () => {
    const user = userEvent.setup();
    render(
      <PreferencesProvider>
        <CertificationsSection items={BADGES_AND_CERTIFICATIONS} />
      </PreferencesProvider>
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const cardButton = screen.getByRole('button', {
      name: /Craft Precise Prompts for AI Models/i,
    });
    await user.click(cardButton);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog.parentElement).toBe(document.body);
    expect(dialog.className).toMatch(/z-\[100\]/);
    expect(dialog.className).toMatch(/backdrop-blur-md/);

    const modalImg = within(dialog).getByAltText(
      /Craft Precise Prompts for AI Models/i
    );
    expect(modalImg).toHaveAttribute(
      'src',
      '/CraftPrecisePromptsforAIModels_Badge.webp'
    );

    const modalTitle = within(dialog).getByText(
      'Craft Precise Prompts for AI Models'
    );
    expect(modalTitle.className).not.toMatch(/\btruncate\b/);

    const modalFooter = within(dialog).getByTestId('cert-modal-footer');
    expect(modalFooter.className).toMatch(/\bjustify-center\b/);
    expect(modalFooter.className).not.toMatch(/sm:justify-end/);

    const verifyLink = within(modalFooter).getByRole('link', {
      name: /^verify on credly$/i,
    });
    expect(verifyLink).toHaveAttribute(
      'href',
      'https://www.credly.com/go/c6wRaIdw'
    );
    expect(verifyLink.textContent?.trim()).toBe('Verify on Credly');
    expect(verifyLink.textContent).not.toContain('↗');
    expect(verifyLink.querySelector('svg')).toBeNull();
    expect(
      verifyLink.querySelector('[data-visit-hover-fill="true"]')
    ).toBeInTheDocument();
    expect(
      verifyLink.querySelector('[data-cta-hover-shine="true"]')
    ).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Open again and close via close button
    await user.click(cardButton);
    const closeBtn = screen.getByRole('button', { name: /close certificate/i });
    await user.click(closeBtn);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
