import { Component, OnInit, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { HeaderComponent } from '../../../../shared/acquier/header/header.component';
import {
  FeedbackFormComponent,
  FeedbackMessage,
  FeedbackStatus,
} from '../../../../shared/acquier/feedback-form/feedback-form.component';
import { TeamBrandingService } from '../../../../../services/team-branding.service';
import { FeedbackService } from '../../../../../services/feedback.service';
import { Router } from '@angular/router';

/**
 * Questions & Feedback tab (Figma 2688:53511 · "Direct form").
 * Frontend only for now: who receives the messages is still a team decision,
 * so `onSend` is where the sending call goes once that exists.
 */
@Component({
  selector: 'acrylic-questions-feedback',
  standalone: true,
  imports: [TranslocoModule, HeaderComponent, FeedbackFormComponent],
  templateUrl: './questions-feedback.component.html',
  styleUrl: './questions-feedback.component.scss',
})
export class QuestionsFeedbackComponent implements OnInit {
  private brandingService = inject(TeamBrandingService);
  private feedbackService = inject(FeedbackService);
  private router = inject(Router);

  /** Club branding for the page header, same source the other tabs use. */
  private initialBranding = this.brandingService.getActiveBranding();
  teamName = this.initialBranding.teamName;
  teamLogo = this.initialBranding.teamLogo;
  tagline = this.initialBranding.tagline;
  primaryColor = this.initialBranding.primaryColor;
  secondaryColor = this.initialBranding.secondaryColor;

  status: FeedbackStatus = 'idle';

  private readonly cooldownMs = 30_000;
  private readonly cooldownKey = 'acrylic.feedback.cooldownUntil';
  private readonly dupeKey = 'acrylic.feedback.lastMessageV2';

  ngOnInit(): void {
    this.brandingService.applyCssVars(this.initialBranding);
  }

  /**
   * Confirm immediately. The HTTP request continues in the background; until
   * the backend contract is live, no failure state replaces the optimistic success.
   */
  onSend(message: FeedbackMessage): void {
    if (this.status === 'sending' || this.status === 'sent') { return; }

    if (message.website?.trim()) {
      this.status = 'sent';
      return;
    }

    const now = Date.now();
    let cooldownUntil = 0;
    try {
      cooldownUntil = Number(sessionStorage.getItem(this.cooldownKey) || 0);
    } catch {
      cooldownUntil = 0;
    }
    if (cooldownUntil > now) {
      this.status = 'error';
      return;
    }

    const duplicate = `${message.email.toLowerCase()}\n${message.message}`;
    let previousDuplicate = '';
    try {
      previousDuplicate = sessionStorage.getItem(this.dupeKey) || '';
    } catch {
      previousDuplicate = '';
    }
    if (previousDuplicate === duplicate) {
      this.status = 'error';
      return;
    }

    this.status = 'sent';
    try {
      sessionStorage.setItem(this.cooldownKey, String(Date.now() + this.cooldownMs));
      sessionStorage.setItem(this.dupeKey, duplicate);
    } catch {
      // Session storage is optional; the backend remains the authority.
    }

    this.feedbackService.send({
      message: message.message,
      email: message.email,
      website: message.website,
      submitted_at: new Date().toISOString(),
    }).subscribe({
      next: () => {},
      error: () => {},
    });
  }

  sendAnother(): void {
    this.status = 'idle';
  }

  goHome(): void {
    this.router.navigate(['/brand/dashboard']);
  }
}
