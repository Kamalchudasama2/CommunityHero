export type IssueStatus = 'submitted' | 'verified' | 'assigned' | 'worker_en_route' | 'resolved';

export type IssueCategory = 
  | 'Pothole' 
  | 'Garbage' 
  | 'Water Leakage' 
  | 'Broken Streetlight' 
  | 'Drainage Blockage' 
  | 'Public Damage';

export interface LocationCoordinates {
  lat: number;
  lng: number;
  address?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'citizen' | 'authority' | 'worker' | 'moderator';
  points: number;
  reputation: number;
  badges: string[];
  solvedCount: number;
  reportedCount: number;
}

export interface VerificationLog {
  id: string;
  reportId: string;
  userId: string;
  verifiedAt: string;
  imageUrl?: string;
  notes?: string;
  voteType: 'verify' | 'reject';
}

export interface IssueReport {
  id: string;
  title: string;
  category: IssueCategory;
  description: string;
  status: IssueStatus;
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  department: string;
  coordinates: LocationCoordinates;
  imageUrl: string;
  afterImageUrl?: string;
  reporterId: string;
  reporterName: string;
  createdAt: string;
  updatedAt: string;
  votesCount: number;
  votedUserIds: string[];
  commentsCount: number;
  isDuplicate?: boolean;
  duplicateOfId?: string;
  workerId?: string;
  workerName?: string;
  estimatedResolution?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  adminName: string;
  activeWorkers: number;
  slaTargetHours: number;
  resolutionRate: number;
}

export interface Worker {
  id: string;
  name: string;
  departmentCode: string;
  status: 'idle' | 'assigned' | 'on_route' | 'busy';
  activeReportId?: string;
}

export interface RewardBadge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  pointsRequired: number;
}

export interface PredictiveRiskPoint {
  id: string;
  category: IssueCategory;
  coordinates: LocationCoordinates;
  riskScore: number; // 0 to 100
  factors: string[];
  lastResolvedDate?: string;
}
