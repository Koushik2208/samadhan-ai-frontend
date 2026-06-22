import type { Complaint, ComplaintDetailResponse, ComplaintStatus, ComplaintEvent, Message } from './types';

// Central flag to toggle between mock data and real API calls
export const USE_MOCKS = false;

// Key name for localstorage
const STORAGE_KEY = 'samadhan_admin_api_key';

// Helper to get API Key
export function getApiKey(): string {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return stored;
  
  // Fallback to environment variable if set
  const envKey = import.meta.env.VITE_API_KEY;
  if (envKey) {
    localStorage.setItem(STORAGE_KEY, envKey);
    return envKey;
  }
  return '';
}

// Helper to set API Key
export function setApiKey(key: string): void {
  localStorage.setItem(STORAGE_KEY, key);
}

// Helper to clear API Key
export function clearApiKey(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// Check if admin is authenticated (has API Key)
export function isAuthenticated(): boolean {
  return !!getApiKey();
}

// In-memory mock database so updates persist across dashboard interactions
const mockComplaints: Complaint[] = [
  {
    referenceId: 'SA-042',
    phone: '••••••6687',
    category: 'Water Supply',
    location: 'Sector 15, Belapur',
    description: 'Foul smell and low pressure in main water line since yesterday. Please inspect the main line.',
    duration: '2 min ago',
    priority: 'high',
    status: 'open',
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
  {
    referenceId: 'SA-039',
    phone: '••••••1243',
    category: 'Roads',
    location: 'Nerul East',
    description: 'Pothole collection near Sector 4 junction causing traffic delays and vehicle damage.',
    duration: '14 min ago',
    priority: 'medium',
    status: 'in_progress',
    createdAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
  {
    referenceId: 'SA-038',
    phone: '••••••9901',
    category: 'Sanitation',
    location: 'Vashi Sector 17',
    description: 'Public bins overflowing. Garbage collection trucks have skipped this zone twice this week.',
    duration: '1 hr ago',
    priority: 'low',
    status: 'resolved',
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
  {
    referenceId: 'SA-035',
    phone: '••••••5522',
    category: 'Electricity',
    location: 'Kharghar',
    description: 'Streetlight pole out of service outside housing colony gate. Poses security risks at night.',
    duration: '3 hrs ago',
    priority: 'high',
    status: 'pending_info',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    referenceId: 'SA-031',
    phone: '••••••8876',
    category: 'Maintenance',
    location: 'Sanpada',
    description: 'Cracks detected in sub-pathway retaining wall. Minor repairs needed before monsoons.',
    duration: '5 hrs ago',
    priority: 'medium',
    status: 'closed',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  }
];

// Associated events database
const mockEvents: Record<string, ComplaintEvent[]> = {
  'SA-042': [
    {
      type: 'status_change',
      fromStatus: null,
      toStatus: 'open',
      note: 'Complaint registered by citizen',
      createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    }
  ],
  'SA-039': [
    {
      type: 'status_change',
      fromStatus: null,
      toStatus: 'open',
      note: 'Pothole complaint lodged',
      createdAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    },
    {
      type: 'status_change',
      fromStatus: 'open',
      toStatus: 'in_progress',
      note: 'Road repair team assigned to patch Sector 4 potholes',
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    }
  ],
  'SA-038': [
    {
      type: 'status_change',
      fromStatus: null,
      toStatus: 'open',
      note: 'Registered overflow complaint',
      createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    },
    {
      type: 'status_change',
      fromStatus: 'open',
      toStatus: 'resolved',
      note: 'Garbage cleared and bin sanitized',
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    }
  ],
  'SA-035': [
    {
      type: 'status_change',
      fromStatus: null,
      toStatus: 'open',
      note: 'Complaint registered',
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    },
    {
      type: 'status_change',
      fromStatus: 'open',
      toStatus: 'pending_info',
      note: 'Request sent to citizen for exact pole number',
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    }
  ],
  'SA-031': [
    {
      type: 'status_change',
      fromStatus: null,
      toStatus: 'open',
      note: 'Wall cracking reported',
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      type: 'status_change',
      fromStatus: 'open',
      toStatus: 'resolved',
      note: 'Retaining wall structural review and patch completed',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      type: 'status_change',
      fromStatus: 'resolved',
      toStatus: 'closed',
      note: 'Verification check passed, case closed',
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    }
  ]
};

// Associated messages database
const mockMessages: Record<string, Message[]> = {
  'SA-042': [
    {
      direction: 'in',
      body: 'Hello, the water from my tap smells funny today and the pressure is very low.',
      createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    }
  ],
  'SA-039': [
    {
      direction: 'in',
      body: 'There are at least 5 deep potholes on the Nerul East bridge underpass.',
      createdAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    },
    {
      direction: 'out',
      body: 'Hello, our PWD field team has been notified and scheduled for repair tonight.',
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    }
  ],
  'SA-038': [
    {
      direction: 'in',
      body: 'Garbage bin in Ward 17 hasn\'t been emptied in 3 days. It\'s overflowing.',
      createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    },
    {
      direction: 'out',
      body: 'Sanitation truck #04 has cleared the site. Thank you for your patience.',
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    }
  ],
  'SA-035': [
    {
      direction: 'in',
      body: 'Streetlight is broken near the gate.',
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    },
    {
      direction: 'out',
      body: 'Thank you. Could you let us know the nearest pole number written in yellow paint?',
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    }
  ],
  'SA-031': [
    {
      direction: 'in',
      body: 'The walkway concrete wall has cracked and might fall.',
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      direction: 'out',
      body: 'We have dispatched maintenance. The cracks were filled with concrete compound.',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      direction: 'in',
      body: 'Looks solid now. Thanks for the quick support.',
      createdAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
    }
  ]
};

// Base Fetcher
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://samadhan-ai-backend.onrender.com';
  const apiKey = getApiKey();

  if (!apiKey) {
    throw new Error('API Key is missing. Please authenticate.');
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    cache: 'no-store',
  });

  if (res.status === 401 || res.status === 403) {
    clearApiKey();
    throw new Error('Unauthorized or invalid API key. Please re-authenticate.');
  }

  if (!res.ok) {
    const text = await res.text();
    let message = 'API request failed';
    try {
      const parsed = JSON.parse(text);
      message = parsed.message || message;
    } catch {
      message = text || message;
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

// API CLIENT EXPORTS
export const api = {
  /**
   * Get all complaints matching filters.
   */
  async getComplaints(filters: { status?: string; category?: string; q?: string } = {}): Promise<Complaint[]> {
    if (USE_MOCKS) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return mockComplaints.filter((c) => {
        if (filters.status && c.status !== filters.status) return false;
        if (filters.category && c.category !== filters.category) return false;
        if (filters.q) {
          const query = filters.q.toLowerCase();
          const matchRef = c.referenceId.toLowerCase().includes(query);
          const matchDesc = c.description.toLowerCase().includes(query);
          const matchLoc = c.location.toLowerCase().includes(query);
          const matchPhone = c.phone.toLowerCase().includes(query);
          const matchCat = c.category.toLowerCase().includes(query);
          if (!matchRef && !matchDesc && !matchLoc && !matchPhone && !matchCat) return false;
        }
        return true;
      });
    }

    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.category) params.set('category', filters.category);
    if (filters.q) params.set('q', filters.q);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    return request<Complaint[]>(`/api/admin/complaints${queryString}`);
  },

  /**
   * Get complaint detail, including messages and event log.
   */
  async getComplaintDetail(referenceId: string): Promise<ComplaintDetailResponse> {
    if (USE_MOCKS) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const complaint = mockComplaints.find((c) => c.referenceId === referenceId);
      if (!complaint) {
        throw new Error(`Complaint with Reference ID ${referenceId} not found.`);
      }
      return {
        complaint,
        messages: mockMessages[referenceId] || [],
        events: mockEvents[referenceId] || [],
      };
    }

    return request<ComplaintDetailResponse>(`/api/admin/complaints/${referenceId}`);
  },

  /**
   * Update complaint status and attach optional note.
   */
  async updateComplaintStatus(
    referenceId: string,
    status: ComplaintStatus,
    note?: string
  ): Promise<ComplaintDetailResponse> {
    if (USE_MOCKS) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const compIndex = mockComplaints.findIndex((c) => c.referenceId === referenceId);
      if (compIndex === -1) {
        throw new Error(`Complaint with Reference ID ${referenceId} not found.`);
      }

      const prevStatus = mockComplaints[compIndex].status;
      
      // Update complaint
      const updatedComplaint = {
        ...mockComplaints[compIndex],
        status,
        updatedAt: new Date().toISOString(),
      };
      mockComplaints[compIndex] = updatedComplaint;

      // Add a status change event
      const newEvent: ComplaintEvent = {
        type: 'status_change',
        fromStatus: prevStatus,
        toStatus: status,
        note: note || `Status updated to ${status}`,
        createdAt: new Date().toISOString(),
      };
      mockEvents[referenceId] = [newEvent, ...(mockEvents[referenceId] || [])];

      // Add automated message confirming system update if desired, or just return
      return {
        complaint: updatedComplaint,
        messages: mockMessages[referenceId] || [],
        events: mockEvents[referenceId] || [],
      };
    }

    return request<ComplaintDetailResponse>(`/api/admin/complaints/${referenceId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    });
  }
};
