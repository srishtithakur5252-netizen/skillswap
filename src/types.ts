export type SkillCategory =
  | 'Programming'
  | 'Design & UI/UX'
  | 'Data & AI'
  | 'Communication'
  | 'Creative Media'
  | 'Music & Languages'
  | 'Product & Career';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerEntryType = 'booking' | 'refund' | 'earning';

export interface Member {
  id: string;
  name: string;
  handle: string;
  major: string;
  year: string;
  bio: string;
  avatarBg: string;
  avatarAccent: string;
  initials: string;
  startingCredits: number; // Always 10 per specification
  teachesTags: string[];
  wantsToLearnTags: string[];
  campusBadge: string;
}

export interface TimeSlot {
  id: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  bookedByBookingId: string | null;
}

export interface SkillRating {
  id: string;
  bookingId: string;
  learnerId: string;
  learnerName: string;
  score: number; // 1 to 5
  comment?: string;
  createdAt: string;
}

export interface SkillOffer {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  mentorId: string;
  mentorName: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration; // 30 or 60
  creditCost: number; // 1 to 5
  ratings: SkillRating[];
  slots: TimeSlot[];
  tags: string[];
  outcomes: string[];
  createdAt: string;
}

export interface Booking {
  id: string; // Unique readable Booking ID e.g. "BK-7F3A92"
  offerId: string;
  offerTitle: string;
  category: SkillCategory;
  slotId: string;
  learnerId: string;
  learnerName: string;
  mentorId: string;
  mentorName: string;
  startTime: string;
  endTime: string;
  duration: SessionDuration;
  creditCost: number;
  status: BookingStatus;
  createdAt: string;
  completedAt?: string;
  cancelledAt?: string;
  refundAmount?: number;
  rating?: number; // 1 to 5 once rated
  reviewComment?: string;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerEntryType;
  amount: number; // negative for booking, positive for refund / earning
  bookingId: string;
  sessionTitle: string;
  counterpartyName: string;
  note: string;
  createdAt: string;
}

export interface PlatformState {
  currentMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  seededAt: string;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  code?:
    | 'INSUFFICIENT_CREDITS'
    | 'SLOT_TAKEN'
    | 'SLOT_IN_PAST'
    | 'BOOKING_LIMIT_REACHED'
    | 'TIME_OVERLAP'
    | 'SELF_BOOKING'
    | 'NOT_FOUND'
    | 'INVALID_STATE'
    | 'BEFORE_START_TIME'
    | 'ALREADY_RATED'
    | 'VALIDATION_ERROR';
  data?: T;
}
