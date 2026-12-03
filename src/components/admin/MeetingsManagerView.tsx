import React, { useState } from 'react';
import { useCrm } from '../../context/CrmContext';
import { ScheduledMeeting } from '../../types/crm';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  Phone,
  Plus,
  Video,
  X,
} from 'lucide-react';

export const MeetingsManagerView: React.FC = () => {
  const { meetings, bookMeeting, updateMeetingStatus } = useCrm();

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    clientName: '',
    companyName: '',
    email: '',
    phone: '',
    country: 'India',
    timezone: 'Asia/Kolkata (IST +5:30)',
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    timeSlot: '03:00 PM IST',
    serviceInterested: 'Strategic Advisory Briefing',
    meetingType: 'Video Call (Google Meet)' as ScheduledMeeting['meetingType'],
    notes: 'Initial discovery and opportunity evaluation.',
    status: 'Confirmed' as ScheduledMeeting['status'],
  });

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientName.trim() || !formData.email.trim()) {
      alert('Client Name and Email are required.');
      return;
    }

    bookMeeting(formData);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            CLIENT DISCOVERY & CALENDAR
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Client Consultations & Meetings
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Time-zone-aware briefing sessions booked from the public website or scheduled manually.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded-lg transition-colors cursor-pointer"
        >
          <Plus size={14} />
          <span>Schedule Meeting</span>
        </button>
      </div>

      {/* Meetings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {meetings.map((m) => (
          <div
            key={m.id}
            className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A] rounded-xl p-6 flex flex-col justify-between transition-all group shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-[#C7A45A] font-semibold flex items-center gap-1">
                  <Calendar size={13} />
                  <span>{m.date}</span>
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                    m.status === 'Confirmed'
                      ? 'bg-emerald-950 text-emerald-300'
                      : m.status === 'Completed'
                      ? 'bg-blue-950 text-blue-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {m.status}
                </span>
              </div>

              <h3 className="text-xl font-bold text-white font-heading mb-1">
                {m.clientName}
              </h3>
              <div className="text-xs text-slate-400 mb-4">
                {m.companyName} · {m.country}
              </div>

              <div className="p-3 bg-[#08090C] rounded-lg border border-[#303744]/60 space-y-1.5 text-xs mb-4">
                <div className="flex items-center gap-2 text-slate-300">
                  <Clock size={13} className="text-[#C7A45A]" />
                  <span>{m.timeSlot} ({m.timezone})</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Video size={13} className="text-blue-400" />
                  <span>{m.meetingType}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                  <Mail size={13} />
                  <span>{m.email}</span>
                </div>
              </div>

              {m.notes && (
                <div className="text-xs text-slate-300 bg-[#08090C] p-2.5 rounded border border-[#303744]/40">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block mb-0.5">Briefing Notes:</span>
                  <p className="line-clamp-2">{m.notes}</p>
                </div>
              )}
            </div>

            <div className="pt-4 mt-4 border-t border-[#303744] flex items-center justify-between text-xs">
              <span className="text-slate-400 text-[11px] font-mono">
                Auto-synced with CRM
              </span>
              <button
                onClick={() => updateMeetingStatus(m.id, m.status === 'Confirmed' ? 'Completed' : 'Confirmed')}
                className="text-[11px] text-[#C7A45A] hover:underline"
              >
                {m.status === 'Confirmed' ? 'Mark Completed' : 'Re-open'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {meetings.length === 0 && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-12 text-center space-y-3">
          <Calendar size={36} className="text-slate-400 mx-auto" />
          <div className="text-sm font-semibold text-white">No Upcoming Client Consultations</div>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            All meetings start at zero. Prospective clients booking via the "Book a Consultation" page will automatically schedule here.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold bg-[#C7A45A] text-[#08090C] rounded-lg mt-2 cursor-pointer"
          >
            Schedule Briefing Manually
          </button>
        </div>
      )}

      {/* Manual Booking Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold text-white font-heading mb-1">
              Schedule Client Briefing
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Manually book an executive consultation with automatic calendar & CRM lead sync.
            </p>

            <form onSubmit={handleBookSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Company</label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Time Slot</label>
                  <input
                    type="text"
                    value={formData.timeSlot}
                    onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                    placeholder="e.g. 03:00 PM IST"
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Timezone</label>
                <select
                  value={formData.timezone}
                  onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                >
                  <option value="Asia/Kolkata (IST +5:30)">India (IST, GMT+5:30)</option>
                  <option value="America/New_York (EST)">USA East Coast (EST, GMT-5)</option>
                  <option value="America/Los_Angeles (PST)">USA West Coast (PST, GMT-8)</option>
                  <option value="Europe/London (GMT/BST)">UK & Ireland (GMT/BST)</option>
                  <option value="Asia/Dubai (GST +4)">UAE & Middle East (GST, GMT+4)</option>
                  <option value="Australia/Sydney (AEST)">Australia (AEST, GMT+10)</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-[#303744]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#C7A45A] text-[#08090C] font-semibold uppercase tracking-wider rounded-lg hover:bg-[#d5b367]"
                >
                  Confirm Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
