export interface ProfileStats {
  handle: string;
  rating: number | null;
  maxRating: number | null;
  rank: string | null;
  maxRank: string | null;
  avatar: string | null;
  country: string | null;
  organization: string | null;
  totalSolved: number;
  totalSubmissions: number;
  contestCount: number;
  acceptanceRate: number;
  registrationTime: string | null;
  lastOnlineTime: string | null;
  cachedAt: string;
}

export interface RatingBucket {
  rating: number;
  solved: number;
  attempted: number;
  successRate: number;
}

export interface TagAnalysis {
  tag: string;
  solved: number;
  attempted: number;
  avgRating: number;
  successRate: number;
}

export interface ActivityDay {
  date: string;
  submissions: number;
  accepted: number;
  contestParticipation: boolean;
}

export interface ContestTrend {
  contestId: number;
  name: string;
  rank: number;
  oldRating: number;
  newRating: number;
  ratingChange: number;
  date: string;
}

export interface ContestSummary {
  totalContests: number;
  bestRank: number;
  worstRank: number;
  avgRank: number;
  bestRatingGain: number;
  worstRatingLoss: number;
  currentRating: number;
  maxRating: number;
  trend: ContestTrend[];
}

export interface WeaknessItem {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  metric?: string;
}

export interface RoadmapWeek {
  week: string;
  tasks: string[];
}

export interface DailyPlan {
  [day: string]: string[];
}

export interface Milestone {
  month: number;
  expectedRating: number;
  goal: string;
}

export interface CoachingReport {
  summary: string;
  weaknesses: WeaknessItem[];
  roadmap: RoadmapWeek[];
  dailyPlan: DailyPlan;
  milestones: Milestone[];
  provider: string;
  currentRating: number;
  targetRating: number;
  generatedAt: string;
}

export interface ProblemRecommendation {
  problemId: string;
  problemName: string;
  rating: number;
  tags: string[];
  url: string;
  reason: string;
  priority: number;
}

export type ActivityPeriod = '30d' | '6m' | 'all';
