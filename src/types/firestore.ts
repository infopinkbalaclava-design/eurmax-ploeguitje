export interface TeamSettings {
  swapApprovalRequired: boolean;
  enableAnnouncements: boolean;
  notifications?: {
    email?: boolean;
    sms?: boolean;
    push?: boolean;
  };
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  avatarUrl?: string;
  createdAt: number;
  createdBy: string;
  settings?: TeamSettings;
}

export interface UserRoles {
  headAdmin: boolean;
  teamAdmins: string[];
}

export interface UserDoc {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  roles: UserRoles;
  profile?: Record<string, unknown>;
}

export type ShiftStatus = 'scheduled' | 'completed' | 'canceled' | 'swap-pending';

export interface Shift {
  id: string;
  teamId: string;
  startAt: number;
  endAt: number;
  role?: string;
  assignedTo?: string;
  status: ShiftStatus;
  createdBy: string;
  notes?: string;
}

export type SwapStatus = 'pending' | 'approved' | 'denied' | 'canceled';

export interface SwapRequest {
  id: string;
  teamId: string;
  fromShiftId: string;
  toShiftId?: string;
  requesterUid: string;
  status: SwapStatus;
  requestedAt: number;
  handledBy?: string;
  decisionAt?: number;
  rationale?: string;
}

export interface AnnouncementAttachment {
  url: string;
  name: string;
  type: string;
}

export interface Announcement {
  id: string;
  teamId: string;
  text: string;
  pinned: boolean;
  createdBy: string;
  createdAt: number;
  attachments?: AnnouncementAttachment[];
}

export interface PresenceStatus {
  uid: string;
  online: boolean;
  lastSeen: number;
}

export interface AuditLog {
  id: string;
  action: string;
  actorUid: string;
  teamId?: string;
  meta?: Record<string, unknown>;
  timestamp: number;
}
