import { useState, useEffect } from 'react';
import {
  api,
  getApiKey,
  setApiKey,
  clearApiKey,
  isAuthenticated as checkAuth,
  USE_MOCKS,
} from './lib/api';
import type { Complaint, ComplaintDetailResponse, ComplaintStatus } from './lib/types';
import {
  LayoutDashboard,
  AlertTriangle,
  BarChart3,
  Settings,
  Grid3X3,
  Bell,
  HelpCircle,
  RefreshCw,
  Search,
  Plus,
  ChevronRight,
  MapPin,
  Phone,
  Clock,
  MessageSquare,
  History,
  X,
  Lock,
  Download,
  Droplet,
  Map,
  Trash2,
  Zap,
  Wrench,
  Activity
} from 'lucide-react';

// Status styling mapping according to DESIGN.md and code.html
const STATUS_STYLES: Record<
  ComplaintStatus,
  { label: string; bg: string; text: string; border: string; barBg: string }
> = {
  open: {
    label: 'Open',
    bg: 'bg-amber-100/70 dark:bg-amber-950/20',
    text: 'text-amber-800 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-800/40',
    barBg: 'bg-amber-500',
  },
  assigned: {
    label: 'Assigned',
    bg: 'bg-blue-100/70 dark:bg-blue-950/20',
    text: 'text-blue-800 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-800/40',
    barBg: 'bg-blue-500',
  },
  in_progress: {
    label: 'In Progress',
    bg: 'bg-blue-100/70 dark:bg-blue-950/20',
    text: 'text-blue-800 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-800/40',
    barBg: 'bg-blue-500',
  },
  pending_info: {
    label: 'Pending Info',
    bg: 'bg-orange-100/70 dark:bg-orange-950/20',
    text: 'text-orange-800 dark:text-orange-400',
    border: 'border-orange-200 dark:border-orange-800/40',
    barBg: 'bg-orange-500',
  },
  resolved: {
    label: 'Resolved',
    bg: 'bg-green-100/70 dark:bg-green-950/20',
    text: 'text-green-800 dark:text-green-400',
    border: 'border-green-200 dark:border-green-800/40',
    barBg: 'bg-green-500',
  },
  closed: {
    label: 'Closed',
    bg: 'bg-gray-100/70 dark:bg-gray-900/20',
    text: 'text-gray-600 dark:text-gray-400',
    border: 'border-gray-200 dark:border-gray-800/40',
    barBg: 'bg-gray-400',
  },
  rejected: {
    label: 'Rejected',
    bg: 'bg-red-100/70 dark:bg-red-950/20',
    text: 'text-red-800 dark:text-red-400',
    border: 'border-red-200 dark:border-red-800/40',
    barBg: 'bg-red-500',
  },
};

const PRIORITY_STYLES = {
  high: {
    label: 'HIGH',
    dotBg: 'bg-red-600',
    bg: 'bg-red-50 dark:bg-red-950/10',
    border: 'border-red-100 dark:border-red-900/25',
    text: 'text-red-700 dark:text-red-400',
    barBg: 'bg-red-500',
  },
  medium: {
    label: 'MEDIUM',
    dotBg: 'bg-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-950/10',
    border: 'border-amber-100 dark:border-amber-900/25',
    text: 'text-amber-700 dark:text-amber-400',
    barBg: 'bg-amber-500',
  },
  low: {
    label: 'LOW',
    dotBg: 'bg-gray-400 dark:bg-gray-500',
    bg: 'bg-gray-50 dark:bg-gray-900/10',
    border: 'border-gray-100 dark:border-gray-800/25',
    text: 'text-gray-600 dark:text-gray-400',
    barBg: 'bg-gray-400',
  },
};

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'Water Supply': Droplet,
  'Roads': Map,
  'Sanitation': Trash2,
  'Electricity': Zap,
  'Maintenance': Wrench,
};

export default function App() {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(checkAuth());
  const [inputKey, setInputKey] = useState<string>('');

  // Table lists / filters
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 5;

  // Selected Detail states
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<ComplaintDetailResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Status Change actions
  const [updateStatus, setUpdateStatus] = useState<ComplaintStatus | ''>('');
  const [updateNote, setUpdateNote] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);
  
  // Detail Panel tabs
  const [activeTab, setActiveTab] = useState<'messages' | 'events'>('messages');

  // Clock state for header
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');

  // Time stamp update for Header
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeStr(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000 * 30);
    return () => clearInterval(interval);
  }, []);

  // Sync Prefill on load
  useEffect(() => {
    const key = getApiKey();
    if (key) setInputKey(key);
  }, []);

  // Fetch complaints wrapper
  const fetchList = async (showLoading = false) => {
    if (!isAuthenticated) return;
    if (showLoading) setLoading(true);
    try {
      const data = await api.getComplaints({
        status: statusFilter || undefined,
        category: categoryFilter || undefined,
        q: searchQuery || undefined,
      });
      setComplaints(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch complaints list.');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  // Fetch detailed single complaint info
  const fetchDetail = async (refId: string, showLoading = false) => {
    if (!isAuthenticated) return;
    if (showLoading) {
      setDetailLoading(true);
      setDetailError(null);
    }
    try {
      const data = await api.getComplaintDetail(refId);
      setDetailData(data);
      setUpdateStatus(data.complaint.status);
    } catch (err: any) {
      setDetailError(err.message || 'Failed to load details.');
    } finally {
      if (showLoading) setDetailLoading(false);
    }
  };

  // Trigger loading list when authentication status or filters change
  useEffect(() => {
    if (isAuthenticated) {
      fetchList(true);
      setCurrentPage(1);
    }
  }, [isAuthenticated, statusFilter, categoryFilter, searchQuery]);

  // Load details whenever select reference changes
  useEffect(() => {
    if (selectedId) {
      fetchDetail(selectedId, true);
      setUpdateNote('');
      setActionError(null);
    } else {
      setDetailData(null);
    }
  }, [selectedId]);

  // Live polling (every 4 seconds, suspended when hidden)
  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      fetchList(false);
      if (selectedId) fetchDetail(selectedId, false);
    }, 30000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchList(false);
        if (selectedId) fetchDetail(selectedId, false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isAuthenticated, selectedId, statusFilter, categoryFilter, searchQuery]);

  // Handle Login submitting API Key
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputKey.trim()) return;
    setApiKey(inputKey.trim());
    setIsAuthenticated(true);
    setError(null);
    setSelectedId(null);
    setDetailData(null);
  };

  // Log out reset
  const handleLogout = () => {
    clearApiKey();
    setIsAuthenticated(false);
    setComplaints([]);
    setSelectedId(null);
    setDetailData(null);
  };

  // PATCH Request for complaint status updates
  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !updateStatus || !detailData) return;

    setIsUpdating(true);
    setActionError(null);

    // Optimistic UI state manipulation
    const originalDetail = { ...detailData };
    const updatedComplaint: Complaint = {
      ...detailData.complaint,
      status: updateStatus,
      updatedAt: new Date().toISOString(),
    };

    setDetailData({
      ...detailData,
      complaint: updatedComplaint,
    });
    setComplaints((prev) =>
      prev.map((c) => (c.referenceId === selectedId ? updatedComplaint : c))
    );

    try {
      const response = await api.updateComplaintStatus(
        selectedId,
        updateStatus,
        updateNote.trim() || undefined
      );
      setDetailData(response);
      setUpdateNote('');
      fetchList(false);
    } catch (err: any) {
      setDetailData(originalDetail);
      setComplaints((prev) =>
        prev.map((c) => (c.referenceId === selectedId ? originalDetail.complaint : c))
      );
      setActionError(err.message || 'Failed to update status.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Optional: New Case generation feature to showcase real-time interface addition
  const handleCreateMockCase = async () => {
    if (!USE_MOCKS) {
      alert('New Case generation is only active in mock mode.');
      return;
    }
    // Generate randomized complaint indices
    const randId = `SA-0${Math.floor(Math.random() * 50 + 50)}`;
    const categories = ['Water Supply', 'Roads', 'Sanitation', 'Electricity', 'Maintenance'];
    const selectedCategory = categories[Math.floor(Math.random() * categories.length)];
    const locations = ['Sanpada Sector 5', 'Belapur Block A', 'Kharghar Sector 12', 'Vashi Sector 9', 'Airoli Lane 3'];
    const descriptions = [
      'Burst pipeline on major pathway is leaking clean water. Urgently require restoration crew.',
      'Sewer grates are completely clogged causing wastewater backup during rainy intervals.',
      'Frequent outage spikes noted during peak morning hours. Household safety checks required.',
      'Road side pavement cracked causing pedestrians to trip. Need brickwork patching.',
    ];

    const newMockItem: Complaint = {
      referenceId: randId,
      phone: `••••••${Math.floor(Math.random() * 8999 + 1000)}`,
      category: selectedCategory,
      location: locations[Math.floor(Math.random() * locations.length)],
      description: descriptions[Math.floor(Math.random() * descriptions.length)],
      duration: 'Just now',
      priority: Math.random() > 0.5 ? 'high' : Math.random() > 0.5 ? 'medium' : 'low',
      status: 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // We mutate our state list for immediate mock feel.
    setComplaints((prev) => [newMockItem, ...prev]);
  };

  // Helper date format
  const formatDateTime = (isoString: string) => {
    return new Date(isoString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Filter complaints based on frontend filter values (redundant but safe fallback)
  const filteredComplaints = complaints;

  // Pagination bounds
  const totalPages = Math.ceil(filteredComplaints.length / itemsPerPage) || 1;
  const paginatedComplaints = filteredComplaints.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Authentication UI
  if (!isAuthenticated) {
    const envKey = import.meta.env.VITE_API_KEY;
    return (
      <div className="min-h-screen bg-[#F7F5F2] text-on-surface flex items-center justify-center p-4 selection:bg-primary-container selection:text-white font-body-base antialiased">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(232,144,10,0.05),transparent_40%)] pointer-events-none" />
        <div className="w-full max-w-md bg-white border border-outline p-8 rounded-md shadow-sm relative overflow-hidden">
          <div className="flex justify-center mb-6">
            <div className="w-12 h-12 bg-primary-container flex items-center justify-center rounded-sm">
              <div className="w-6 h-6 border-4 border-white rotate-45"></div>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-center tracking-tight text-primary mb-1">
            Samadhan AI Portal
          </h2>
          <p className="text-on-surface-variant text-center text-xs mb-6">
            Operational Administration Dashboard
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="api-key" className="block text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                API Key Authorization
              </label>
              <input
                id="api-key"
                type="password"
                placeholder="Enter workspace administrative key..."
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-outline rounded-sm text-sm text-on-surface placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container font-mono"
                required
              />
            </div>

            {envKey && (
              <button
                type="button"
                onClick={() => setInputKey(envKey)}
                className="w-full py-2 bg-surface-container-low hover:bg-surface-container border border-outline rounded-sm text-xs font-semibold text-primary transition-all duration-100"
              >
                Prefill Config Key
              </button>
            )}

            <button
              type="submit"
              className="w-full py-2.5 bg-primary text-white hover:brightness-110 font-bold text-sm transition-all duration-100 rounded-sm active:scale-[0.99]"
            >
              Authorize System Access
            </button>
          </form>

          {/* Comment warning in line with requirements */}
          <div className="mt-6 flex items-start gap-3 p-3 bg-amber-50 border border-amber-100 rounded-sm text-xs text-amber-800">
            <Lock className="w-4 h-4 shrink-0 text-primary mt-0.5" />
            <div>
              <span className="font-bold block mb-0.5">Administrative Notice</span>
              This key is retained in browser local storage for persistent session convenience. Avoid saving on shared municipal kiosks.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard UI
  return (
    <div className="min-h-screen bg-background text-on-surface font-body-base antialiased flex h-screen overflow-hidden select-none">
      
      {/* 1. Sidebar Navigation */}
      <aside className="w-[240px] flex flex-col py-stack-md px-gutter border-r border-outline bg-background shrink-0">
        {/* Brand Header */}
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-6 h-6 bg-primary-container flex items-center justify-center rounded-sm">
            <div className="w-3 h-3 border-2 border-white rotate-45"></div>
          </div>
          <span className="font-headline-md text-headline-md font-bold text-primary">Samadhan AI</span>
        </div>

        {/* Links */}
        <nav className="flex-1 space-y-1">
          <button
            onClick={() => {}}
            className="w-full flex items-center gap-3 px-3 py-2 text-primary font-bold bg-surface-container-low rounded-sm transition-colors text-left text-sm"
          >
            <LayoutDashboard className="w-5 h-5 stroke-[2px]" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => {}}
            className="w-full flex items-center gap-3 px-3 py-2 text-on-surface-variant hover:bg-surface-container-low rounded-sm transition-colors text-left text-sm"
          >
            <AlertTriangle className="w-5 h-5 stroke-[2px]" />
            <span>Complaints</span>
          </button>

          <div className="opacity-40 cursor-not-allowed pt-1">
            <div className="flex items-center gap-3 px-3 py-2 text-on-surface-variant text-sm">
              <BarChart3 className="w-5 h-5 stroke-[2px]" />
              <span>Analytics</span>
            </div>
          </div>

          <div className="opacity-40 cursor-not-allowed">
            <div className="flex items-center gap-3 px-3 py-2 text-on-surface-variant text-sm">
              <Settings className="w-5 h-5 stroke-[2px]" />
              <span>Settings</span>
            </div>
          </div>
        </nav>

        {/* Bottom card info */}
        <div className="mt-auto space-y-4">
          <div className="bg-surface-container border border-outline p-3 rounded-sm flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Grid3X3 className="w-4 h-4 text-on-surface-variant stroke-[2px]" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Navi Mumbai MC</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${USE_MOCKS ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`}></span>
              <span className="text-xs text-on-surface-variant">
                API Status: {USE_MOCKS ? 'Mock Mode' : 'Online'}
              </span>
            </div>
          </div>

          {/* Quick Clear Sign Out */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 justify-center py-1.5 border border-outline bg-white hover:bg-surface-container-low text-xs font-semibold rounded-sm text-on-surface-variant hover:text-primary transition-all duration-100"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <main className="flex-1 flex flex-col h-full bg-[#F7F5F2] overflow-hidden relative">
        
        {/* Header */}
        <header className="h-16 flex justify-between items-center px-margin-desktop bg-surface border-b border-outline shrink-0">
          <div className="flex items-center gap-4">
            <h1 className="font-headline-lg text-2xl font-bold tracking-tight">Complaints</h1>
            <div className="flex items-center gap-2 px-3 py-1 bg-orange-50 border border-orange-100 rounded-full">
              <span className="w-2 h-2 bg-primary-container rounded-full animate-pulse-saffron"></span>
              <span className="text-xs font-semibold text-primary">Live</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right select-none">
              <p className="text-xs text-on-surface-variant leading-none">Last updated</p>
              <p className="text-sm font-medium mt-1">{currentTimeStr || 'Calculating...'}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                className="p-2 hover:bg-surface-container-low rounded-full transition-all text-on-surface-variant hover:text-primary"
                title="Notifications"
              >
                <Bell className="w-5 h-5 stroke-[2px]" />
              </button>
              <button
                className="p-2 hover:bg-surface-container-low rounded-full transition-all text-on-surface-variant hover:text-primary"
                title="Help Guide"
              >
                <HelpCircle className="w-5 h-5 stroke-[2px]" />
              </button>
              <button
                onClick={() => fetchList(true)}
                className="ml-2 flex items-center gap-2 bg-surface border border-outline px-4 py-1.5 hover:bg-surface-container-low active:bg-surface-container transition-all text-sm font-medium rounded-sm duration-100 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 text-on-surface stroke-[2px] ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </header>

        {/* Filters Row */}
        <section className="px-margin-desktop py-4 bg-[#F7F5F2] flex items-center gap-3 shrink-0">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
              <Search className="w-4 h-4 stroke-[2px]" />
            </span>
            <input
              type="text"
              placeholder="Search by location, phone, or keyword…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-surface border border-outline focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container text-sm rounded-sm placeholder-slate-400 text-on-surface"
            />
          </div>

          <div className="flex items-center gap-2">
            {/* Status Select */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-surface border border-outline text-sm py-2 pl-3 pr-8 focus:outline-none focus:ring-1 focus:ring-primary-container rounded-sm cursor-pointer"
            >
              <option value="">All statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="pending_info">Pending Info</option>
              <option value="closed">Closed</option>
            </select>

            {/* Category Select */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-surface border border-outline text-sm py-2 pl-3 pr-8 focus:outline-none focus:ring-1 focus:ring-primary-container rounded-sm cursor-pointer"
            >
              <option value="">All categories</option>
              <option value="Water Supply">Water Supply</option>
              <option value="Roads">Roads</option>
              <option value="Sanitation">Sanitation</option>
              <option value="Electricity">Electricity</option>
              <option value="Maintenance">Maintenance</option>
            </select>

            {/* Reset / More Filters */}
            <button
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('');
                setCategoryFilter('');
              }}
              className="flex items-center gap-2 bg-surface border border-outline px-4 py-2 hover:bg-surface-container-low active:bg-surface-container transition-all text-sm rounded-sm cursor-pointer duration-100"
            >
              <span>Reset Filters</span>
            </button>
          </div>

          <div className="ml-auto">
            <button
              onClick={handleCreateMockCase}
              className="bg-primary-container text-white px-4 py-2 font-bold text-sm hover:brightness-110 active:brightness-95 flex items-center gap-2 rounded-sm shadow-sm transition-all duration-100 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2px]" />
              <span>New Case</span>
            </button>
          </div>
        </section>

        {/* Table Content */}
        <section className="px-margin-desktop pb-6 flex-1 overflow-auto">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-sm flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-surface border border-outline rounded-sm overflow-hidden flex flex-col">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline bg-surface-container-low select-none">
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Case ID</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Category</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Status</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Location</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Phone</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Reported</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant text-center">Priority</th>
                  <th className="px-4 py-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {loading && paginatedComplaints.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-on-surface-variant text-sm">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                        <span>Synchronizing complaints...</span>
                      </div>
                    </td>
                  </tr>
                ) : paginatedComplaints.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-on-surface-variant text-sm">
                      No complaints match the specified filters.
                    </td>
                  </tr>
                ) : (
                  paginatedComplaints.map((c) => {
                    const isSelected = selectedId === c.referenceId;
                    const statusVal = STATUS_STYLES[c.status] || STATUS_STYLES.open;
                    const prioVal = PRIORITY_STYLES[c.priority] || PRIORITY_STYLES.low;
                    
                    // Retrieve appropriate category icon component
                    const IconComponent = CATEGORY_ICONS[c.category] || Activity;

                    return (
                      <tr
                        key={c.referenceId}
                        onClick={() => setSelectedId(c.referenceId)}
                        className={`hover:bg-[#F9FAFB] transition-colors cursor-pointer group select-none ${
                          isSelected ? 'bg-orange-50/70 hover:bg-orange-50' : ''
                        }`}
                      >
                        {/* Case ID with custom left border based on priority (high = red, med = orange, low = grey) */}
                        <td className="px-4 py-3.5 relative font-mono">
                          <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${prioVal.barBg}`}></div>
                          <span className="mono-id text-primary-container text-sm font-semibold">
                            {c.referenceId}
                          </span>
                        </td>

                        {/* Category */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2 text-sm font-medium text-on-surface">
                            <IconComponent className="w-4 h-4 text-primary" />
                            <span>{c.category}</span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3.5">
                          <span className={`px-2 py-0.5 rounded-sm text-[11px] font-bold uppercase border ${statusVal.bg} ${statusVal.text} ${statusVal.border}`}>
                            {statusVal.label}
                          </span>
                        </td>

                        {/* Location */}
                        <td className="px-4 py-3.5 text-sm text-on-surface truncate max-w-[200px]" title={c.location}>
                          {c.location}
                        </td>

                        {/* Phone */}
                        <td className="px-4 py-3.5 text-sm font-mono text-on-surface-variant">
                          {c.phone}
                        </td>

                        {/* Reported / Duration */}
                        <td className="px-4 py-3.5 text-sm text-on-surface-variant">
                          {c.duration || formatDateTime(c.createdAt)}
                        </td>

                        {/* Priority */}
                        <td className="px-4 py-3.5 text-center">
                          <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 border rounded-sm ${prioVal.bg} ${prioVal.border}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${prioVal.dotBg}`}></span>
                            <span className={`text-[10px] font-bold ${prioVal.text}`}>{prioVal.label}</span>
                          </div>
                        </td>

                        {/* Actions right arrow indicator */}
                        <td className="px-4 py-3.5 text-right">
                          <ChevronRight className="w-4 h-4 text-outline opacity-0 group-hover:opacity-100 transition-opacity" />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* Pagination Footer */}
            <div className="px-4 py-3 bg-surface-container-low border-t border-outline flex items-center justify-between text-xs font-medium text-on-surface-variant select-none">
              <div>
                Showing {filteredComplaints.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}-
                {Math.min(currentPage * itemsPerPage, filteredComplaints.length)} of {filteredComplaints.length} cases
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-2 py-1 bg-white border border-outline hover:bg-surface-container-highest transition-colors rounded-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-3 py-1 border rounded-sm transition-colors cursor-pointer ${
                      currentPage === i + 1
                        ? 'bg-primary-container text-white border-primary-container font-bold'
                        : 'bg-white border-outline hover:bg-surface-container-highest'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-2 py-1 bg-white border border-outline hover:bg-surface-container-highest transition-colors rounded-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Sliding Detail Drawer Pane */}
        {selectedId && (
          <div className="absolute inset-y-0 right-0 w-[460px] bg-white border-l border-outline shadow-2xl flex flex-col z-50 animate-slide-in-right">
            
            {/* Header info */}
            <div className="p-6 border-b border-outline flex justify-between items-start gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="mono-id text-primary font-bold text-lg tracking-wider">
                    {selectedId}
                  </span>
                  {detailData && (
                    <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold border ${PRIORITY_STYLES[detailData.complaint.priority].bg} ${PRIORITY_STYLES[detailData.complaint.priority].text} ${PRIORITY_STYLES[detailData.complaint.priority].border}`}>
                      {PRIORITY_STYLES[detailData.complaint.priority].label}
                    </span>
                  )}
                </div>
                <h2 className="text-sm font-bold text-on-surface-variant mt-1.5">
                  {detailData?.complaint.category || 'Loading Category...'}
                </h2>
              </div>

              <button
                onClick={() => setSelectedId(null)}
                className="p-1 rounded-full hover:bg-surface-container-low text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                title="Close Panel"
              >
                <X className="w-5 h-5 stroke-[2px]" />
              </button>
            </div>

            {/* Contents body (Scrollable) */}
            <div className="flex-1 overflow-y-auto divide-y divide-outline">
              
              {/* Loader */}
              {detailLoading && !detailData ? (
                <div className="py-20 text-center text-on-surface-variant text-sm flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                  <span>Loading operations log...</span>
                </div>
              ) : detailError ? (
                <div className="p-6 text-center text-error text-xs">
                  <p className="font-bold">Error loading record detail</p>
                  <p className="mt-1">{detailError}</p>
                </div>
              ) : detailData ? (
                <>
                  {/* Operations Fields */}
                  <div className="p-6 space-y-4 text-sm">
                    <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider block mb-1">
                          Phone Number
                        </span>
                        <div className="flex items-center gap-1.5 text-on-surface font-medium">
                          <Phone className="w-4 h-4 text-primary shrink-0" />
                          <span>{detailData.complaint.phone}</span>
                        </div>
                      </div>
                      
                      <div>
                        <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider block mb-1">
                          Registered
                        </span>
                        <div className="flex items-center gap-1.5 text-on-surface">
                          <Clock className="w-4 h-4 text-primary shrink-0" />
                          <span className="text-xs">{formatDateTime(detailData.complaint.createdAt)}</span>
                        </div>
                      </div>

                      <div className="col-span-2">
                        <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider block mb-1">
                          Location Detail
                        </span>
                        <div className="flex items-start gap-1.5 text-on-surface">
                          <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span>{detailData.complaint.location}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 bg-background border border-outline rounded-sm">
                      <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider block mb-1">
                        Citizen Description
                      </span>
                      <p className="text-xs text-on-surface leading-relaxed whitespace-pre-wrap font-normal">
                        {detailData.complaint.description}
                      </p>
                    </div>
                  </div>

                  {/* Resolution updating form */}
                  <div className="p-6 bg-[#F7F5F2]/50">
                    <span className="text-[10px] font-bold uppercase text-on-surface-variant tracking-wider block mb-3">
                      Case Status & Action log
                    </span>

                    <form onSubmit={handleStatusUpdate} className="space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={updateStatus}
                          onChange={(e) => setUpdateStatus(e.target.value as ComplaintStatus)}
                          disabled={isUpdating}
                          className="bg-white border border-outline rounded-sm text-xs font-semibold px-3 py-2 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container"
                        >
                          <option value="open">Open</option>
                          <option value="assigned">Assigned</option>
                          <option value="in_progress">In Progress</option>
                          <option value="pending_info">Pending Info</option>
                          <option value="resolved">Resolved</option>
                          <option value="closed">Closed</option>
                          <option value="rejected">Rejected</option>
                        </select>

                        <button
                          type="submit"
                          disabled={isUpdating || updateStatus === detailData.complaint.status}
                          className="bg-primary text-white hover:brightness-110 active:brightness-95 rounded-sm text-xs font-bold px-3 py-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {isUpdating ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <span>Change Status</span>
                          )}
                        </button>
                      </div>

                      <input
                        type="text"
                        placeholder="Attach resolution status audit note (optional)..."
                        value={updateNote}
                        onChange={(e) => setUpdateNote(e.target.value)}
                        disabled={isUpdating}
                        className="w-full px-3 py-2 bg-white border border-outline rounded-sm text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-container text-on-surface"
                      />

                      {actionError && (
                        <p className="text-[11px] text-error font-semibold">
                          {actionError}
                        </p>
                      )}
                    </form>
                  </div>

                  {/* Tabs log selection */}
                  <div className="flex border-b border-outline bg-background/50 select-none">
                    <button
                      onClick={() => setActiveTab('messages')}
                      className={`flex-1 py-3 text-xs font-semibold border-b flex items-center justify-center gap-1.5 transition-all ${
                        activeTab === 'messages'
                          ? 'border-primary text-primary bg-white'
                          : 'border-transparent text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat Log ({detailData.messages.length})</span>
                    </button>
                    
                    <button
                      onClick={() => setActiveTab('events')}
                      className={`flex-1 py-3 text-xs font-semibold border-b flex items-center justify-center gap-1.5 transition-all ${
                        activeTab === 'events'
                          ? 'border-primary text-primary bg-white'
                          : 'border-transparent text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <History className="w-3.5 h-3.5" />
                      <span>History Log ({detailData.events.length})</span>
                    </button>
                  </div>

                  {/* Dynamic Logs container */}
                  <div className="p-4 bg-[#FBFBFB] min-h-[220px]">
                    {activeTab === 'messages' ? (
                      detailData.messages.length === 0 ? (
                        <div className="text-center py-10 text-on-surface-variant text-xs font-medium">
                          No messages logged.
                        </div>
                      ) : (
                        <div className="space-y-3.5">
                          {detailData.messages.map((m, idx) => {
                            const isIn = m.direction === 'in';
                            return (
                              <div key={idx} className={`flex ${isIn ? 'justify-start' : 'justify-end'}`}>
                                <div
                                  className={`max-w-[85%] px-3 py-2 rounded-sm text-xs border ${
                                    isIn
                                      ? 'bg-white border-outline text-on-surface rounded-tl-none'
                                      : 'bg-primary-container text-white border-primary-container rounded-tr-none'
                                  }`}
                                >
                                  <p className="leading-relaxed font-normal">{m.body}</p>
                                  <span className={`block text-[9px] mt-1 text-right ${isIn ? 'text-on-surface-variant' : 'text-orange-100'}`}>
                                    {formatDateTime(m.createdAt)}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )
                    ) : (
                      detailData.events.length === 0 ? (
                        <div className="text-center py-10 text-on-surface-variant text-xs">
                          No audit trail events.
                        </div>
                      ) : (
                        <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-outline">
                          {detailData.events.map((evt, idx) => {
                            const toStatusVal = STATUS_STYLES[evt.toStatus] || STATUS_STYLES.open;
                            return (
                              <div key={idx} className="relative text-left group">
                                <span className="absolute -left-6 top-1 w-2 h-2 rounded-full border border-primary bg-white group-hover:bg-primary-container transition-colors" />
                                
                                <div className="flex flex-wrap gap-1 items-center">
                                  <span className="text-[10px] text-on-surface-variant">
                                    {formatDateTime(evt.createdAt)}
                                  </span>
                                  <span className="text-xs text-on-surface font-semibold">
                                    Status moved to
                                  </span>
                                  <span className={`px-1.5 py-0.2 rounded-sm text-[9px] font-bold border uppercase ${toStatusVal.bg} ${toStatusVal.text} ${toStatusVal.border}`}>
                                    {toStatusVal.label}
                                  </span>
                                </div>

                                {evt.note && (
                                  <div className="mt-1 text-xs text-on-surface-variant bg-white border border-outline p-2 rounded-sm">
                                    {evt.note}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        )}

        {/* Summary / Status Bar at bottom */}
        <footer className="h-12 bg-surface border-t border-outline flex items-center px-margin-desktop text-xs font-medium text-on-surface-variant gap-8 mt-auto shrink-0 select-none">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
            <span>12 Pending Verification</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
            <span>4 Escalated Criticals</span>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <span>V1.4.2 Admin Portal</span>
            <span className="text-outline">|</span>
            <button
              onClick={() => {
                alert('Downloading complaints CSV dump...');
              }}
              className="text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 stroke-[2px]" />
              <span>Download CSV Report</span>
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
