export type ComplaintStatus =
  | 'open'
  | 'assigned'
  | 'in_progress'
  | 'pending_info'
  | 'resolved'
  | 'closed'
  | 'rejected';

export interface Complaint {
  referenceId: string;
  phone: string;
  category: string;
  location: string;
  description: string;
  duration: string;
  priority: 'low' | 'medium' | 'high';
  status: ComplaintStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ComplaintEvent {
  type: string;
  fromStatus: ComplaintStatus | null;
  toStatus: ComplaintStatus;
  note?: string;
  createdAt: string;
}

export interface Message {
  direction: 'in' | 'out';
  body: string;
  createdAt: string;
}

export interface ComplaintDetailResponse {
  complaint: Complaint;
  messages: Message[];
  events: ComplaintEvent[];
}
