import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface FeedbackRequest {
  message: string;
  email: string;
  website?: string;
  submitted_at: string;
}

export interface FeedbackResponse {
  ok: boolean;
}

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.API_URL}/${environment.VERSION}/my-club/feedback/`;

  send(request: FeedbackRequest): Observable<FeedbackResponse> {
    return this.http.post<FeedbackResponse>(this.endpoint, request);
  }
}
