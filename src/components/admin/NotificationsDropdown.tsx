import React, { useState, useRef, useEffect } from 'react';
import { useCrm } from '../../context/CrmContext';
import { apiFetch } from '../../lib/api';
import {
  Bell,
  CheckCheck,
  AlertCircle,
  Info,
  CheckCircle2,
  Calendar,
  FileText,
  DollarSign,
  Briefcase,
  X,
} from 'lucide-react';
import { NotificationType } from '../../types/crm';

interface ServerNotificationRow {
  id: string;
  event_type: string;
  title: string;
  message: string;
  client_name: string;
  related_record_type: string;
  is_read: number;
  created_at: string;
}

export const NotificationsDropdown: React.FC = () => {
  const {
    notifications: crmNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    setAdminTab,
  } = useCrm();

  const [serverNotifications, setServerNotifications] = useState<ServerNotificationRow[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const loadServerNotifications = async () => {
    const res = await apiFetch<{ notifications: ServerNotificationRow[] }>('/api/admin/notifications');
    if (res.ok && res.data?.notifications) {
      setServerNotifications(res.data.notifications);
    }
  };

  useEffect(() => {
    loadServerNotifications();
    const interval = setInterval(loadServerNotifications, 30_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const mapServerTab = (recType: string) => {
    switch (recType) {
      case 'invoice':
      case 'payment':
        return 'finance';
      case 'order':
        return 'orders';
      case 'quotation':
        return 'quotations';
      case 'client':
      case 'support':
        return 'clients';
      default:
        return 'dashboard';
    }
  };

  const mergedNotifications = [
    ...serverNotifications.map((n) => ({
      id: n.id,
      source: 'server' as const,
      type: (n.related_record_type || 'system') as NotificationType,
      title: n.title,
      message: n.message,
      date: n.created_at,
      read: Boolean(n.is_read),
      linkTab: mapServerTab(n.related_record_type),
    })),
    ...crmNotifications.map((n) => ({
      id: n.id,
      source: 'crm' as const,
      type: n.type,
      title: n.title,
      message: n.message,
      date: n.date,
      read: n.read,
      linkTab: n.linkTab || 'dashboard',
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const unreadCount = mergedNotifications.filter((n) => !n.read).length;

  const handleMarkRead = async (item: (typeof mergedNotifications)[number]) => {
    if (item.source === 'server') {
      await apiFetch(`/api/admin/notifications/${item.id}/read`, { method: 'PATCH' });
      setServerNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: 1 } : n))
      );
    } else {
      markNotificationRead(item.id);
    }
  };

  const handleMarkAllRead = async () => {
    markAllNotificationsRead();
    await apiFetch('/api/admin/notifications/read-all', { method: 'POST' });
    setServerNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'lead':
      case 'client':
        return <Briefcase size={14} className="text-[#C7A45A]" />;
      case 'meeting':
        return <Calendar size={14} className="text-blue-400" />;
      case 'proposal':
      case 'quotation':
        return <FileText size={14} className="text-purple-400" />;
      case 'invoice':
      case 'order':
        return <DollarSign size={14} className="text-amber-400" />;
      case 'payment':
        return <CheckCircle2 size={14} className="text-emerald-400" />;
      default:
        return <Info size={14} className="text-slate-400" />;
    }
  };

  const filtered =
    filterType === 'all'
      ? mergedNotifications
      : filterType === 'unread'
      ? mergedNotifications.filter((n) => !n.read)
      : mergedNotifications.filter((n) => n.read);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) loadServerNotifications();
        }}
        className="relative p-2 text-slate-300 hover:text-white rounded-lg hover:bg-[#171A20] transition-colors cursor-pointer"
        aria-label="View notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 rounded bg-[#C7A45A] text-[#08090C] text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#171A20] border border-[#303744] rounded-xl shadow-2xl z-50 overflow-hidden">
          <div className="p-4 border-b border-[#303744] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Admin Notification Center
              </span>
              {unreadCount > 0 && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#081D3A] text-[#C7A45A] border border-[#303744]">
                  {unreadCount} unread
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-[11px] text-[#C7A45A] hover:text-[#d5b367] flex items-center gap-1 cursor-pointer font-medium"
                >
                  <CheckCheck size={12} />
                  <span>Mark all read</span>
                </button>
              )}
              <button onClick={() => setIsOpen(false)} className="p-1 text-slate-400 hover:text-white rounded cursor-pointer">
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="px-4 py-2 bg-[#08090C] border-b border-[#303744] flex items-center gap-2 text-[11px]">
            {[
              { id: 'all', label: 'All' },
              { id: 'unread', label: `Unread (${unreadCount})` },
              { id: 'read', label: 'Read' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id)}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  filterType === f.id
                    ? 'bg-[#081D3A] text-[#C7A45A] font-medium border border-[#C7A45A]/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#303744]/40">
            {filtered.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <AlertCircle size={22} className="text-slate-400 mx-auto" />
                <p className="text-xs text-slate-300">No notifications in this filter.</p>
                <p className="text-[11px] text-slate-400">
                  Client onboarding, quotes, invoices, orders, and Razorpay events trigger instant alerts here.
                </p>
              </div>
            ) : (
              filtered.map((notif) => (
                <div
                  key={`${notif.source}-${notif.id}`}
                  onClick={() => {
                    handleMarkRead(notif);
                    if (notif.linkTab) {
                      setAdminTab(notif.linkTab as any);
                      setIsOpen(false);
                    }
                  }}
                  className={`p-3.5 hover:bg-[#08090C] transition-colors cursor-pointer flex items-start gap-3 ${
                    !notif.read ? 'bg-[#081D3A]/20' : ''
                  }`}
                >
                  <div className="mt-0.5 w-6 h-6 rounded-md bg-[#08090C] border border-[#303744] flex items-center justify-center shrink-0">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className={`text-xs font-semibold truncate ${!notif.read ? 'text-white' : 'text-slate-300'}`}>
                        {notif.title}
                      </span>
                      {!notif.read && <span className="w-1.5 h-1.5 rounded-full bg-[#C7A45A] shrink-0" />}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug line-clamp-2 mb-1">{notif.message}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono tabular-nums">
                      <span>
                        {new Date(notif.date).toLocaleDateString()} ·{' '}
                        {new Date(notif.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="text-[#C7A45A] uppercase">Open {notif.linkTab} &rarr;</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
