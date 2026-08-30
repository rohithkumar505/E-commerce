export interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  helpful: number;
  daysAgo: number;
}

export interface Question {
  id: string;
  author: string;
  question: string;
  answer?: string;
  daysAgo: number;
}
