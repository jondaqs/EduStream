
export enum UserRole {
  LEARNER = 'LEARNER',
  TEACHER = 'TEACHER',
  PARENT = 'PARENT',
  ADMIN = 'ADMIN'
}

export enum VerificationStatus {
  UNSUBMITTED = 'UNSUBMITTED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum SubscriptionTier {
  ANNUAL = 'ANNUAL',
  MONTHLY = 'MONTHLY',
  PER_CONTENT = 'PER_CONTENT',
  NONE = 'NONE'
}

export type AssignmentType = 'PDF' | 'VIDEO' | 'IMAGE' | 'URL' | 'NONE';

export interface VerificationDocument {
  id: string;
  name: string;
  description: string;
  url: string;
  type: 'ID' | 'CERTIFICATE' | 'PHOTO' | 'OTHER';
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: number;
  isFlagged?: boolean;
}

export interface Content {
  id: string;
  title: string;
  description: string;
  grade: string;
  subject: string;
  authorId: string;
  authorName: string;
  price: number; 
  creditsCost: number; 
  currency: string;
  thumbnail: string;
  body: string;
  quizzes: Quiz[];
  assignmentType: AssignmentType;
  videoUrl?: string; 
  imageUrls?: string[];
  isSuspended?: boolean;
  reviews: Review[];
  accessCount: number;
  completionCount: number;
}

export interface Quiz {
  id: string;
  question: string;
  type: 'MULTIPLE_CHOICE' | 'OPEN';
  options?: string[];
  correctAnswer?: string;
  marks: number;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  category: string;
  reward: string;
}

export interface CommunityReply {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: number;
  likes: { userId: string; userName: string }[];
  dislikes: { userId: string; userName: string }[];
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  title?: string;
  content: string;
  createdAt: number;
  likes: { userId: string; userName: string }[];
  dislikes: { userId: string; userName: string }[];
  flags: string[];
  isSuspended: boolean;
  replies: CommunityReply[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  currency: string;
  isVerified?: boolean;
  verificationStatus?: VerificationStatus;
  verificationDocuments?: VerificationDocument[];
  credits: number; 
  subscription?: SubscriptionTier;
  childrenIds?: string[];
  parentId?: string; 
  progress?: Record<string, number>;
  submissions?: Record<string, string>; // Maps contentId to submission data (URL or Base64)
  achievements?: string[];
  ownedContentIds?: string[]; 
}
