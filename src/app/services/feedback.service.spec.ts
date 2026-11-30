import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { FeedbackService } from './feedback.service';

describe('FeedbackService', () => {
  let service: FeedbackService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FeedbackService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FeedbackService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts the reply email and message to the authenticated feedback endpoint', () => {
    service.send({
      email: 'martinc1399@gmail.com',
      message: 'No puedo completar una licencia',
      website: '',
      submitted_at: '2026-11-27T12:00:00.000Z',
    }).subscribe();

    const request = http.expectOne('/api/v1/my-club/feedback/');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: 'martinc1399@gmail.com',
      message: 'No puedo completar una licencia',
      website: '',
      submitted_at: '2026-11-27T12:00:00.000Z',
    });
    request.flush({ ok: true });
  });
});
