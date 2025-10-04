export interface User {
  id: string;
  created_at: Date;
  email: string;
  allowed_responses_count: number;
  plan: 'free' | 'pro' | 'free_trial_over';
}
