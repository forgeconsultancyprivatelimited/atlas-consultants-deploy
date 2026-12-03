import React, { useState } from 'react';
import { useCrm, formatCurrency } from '../../context/CrmContext';
import { CurrencyCode, Proposal, ProposalStatus } from '../../types/crm';
import {
  CheckCircle2,
  Download,
  FileCheck,
  FileText,
  Plus,
  Printer,
  Trash2,
  X,
  Zap,
} from 'lucide-react';

const PROPOSAL_STATUSES: ProposalStatus[] = [
  'Draft',
  'Sent',
  'Viewed',
  'Accepted',
  'Rejected',
  'Expired',
];

export const ProposalBuilderView: React.FC = () => {
  const { proposals, addProposal, updateProposal, convertProposalToProject, setAdminTab } = useCrm();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProposalForPrint, setSelectedProposalForPrint] = useState<Proposal | null>(null);

  const [formData, setFormData] = useState({
    clientName: 'Sarah Jenkins',
    companyName: 'Apex Industrial Dynamics',
    email: 's.jenkins@apexindustrial.com',
    country: 'United States',
    serviceCategory: 'Commercial Realignment & GTM Architecture',
    scopeOfWork: 'Comprehensive commercial audit, pricing restructuring, enterprise sales playbooks, and brand positioning overhaul.',
    deliverables: [
      'Commercial Strategy & Positioning Brief',
      'Turnkey Pricing & Margin Restructuring',
      'Enterprise Sales Deck & Narrative Guide',
      'Executive Leadership Alignment Workshop',
    ],
    timeline: '6–8 Weeks Engagement',
    pricingAmount: 600000,
    currency: 'INR' as CurrencyCode,
    paymentStructure: '40% Mobilization Deposit / 30% Blueprint Delivery / 30% Activation Gate',
    termsAndConditions: 'All work delivered under strict confidentiality and non-disclosure standards. Revisions included within 30 days of milestone sign-off.',
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    status: 'Sent' as ProposalStatus,
  });

  const handleCreateProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName.trim() || !formData.clientName.trim()) {
      alert('Company Name and Client Name are required.');
      return;
    }

    addProposal(formData);
    setModalOpen(false);
  };

  const handleAcceptProposal = (proposal: Proposal) => {
    const result = convertProposalToProject(proposal.id);
    if (result) {
      alert(`Proposal Accepted! Created active project ${result.project.projectCode} and generated initial Invoice ${result.invoice.invoiceNumber}.`);
      setAdminTab('projects');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            CLIENT PROPOSALS & CONTRACTS
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Proposal Builder & SOW
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Draft, send, and convert strategic advisory proposals into active projects and billings.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded-lg transition-colors cursor-pointer"
        >
          <Plus size={14} />
          <span>New Proposal</span>
        </button>
      </div>

      {/* Proposals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {proposals.map((prop) => (
          <div
            key={prop.id}
            className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A] rounded-xl p-6 flex flex-col justify-between transition-all group shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-[#C7A45A] font-semibold">{prop.proposalNumber}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                    prop.status === 'Accepted'
                      ? 'bg-emerald-950 text-emerald-300'
                      : prop.status === 'Sent'
                      ? 'bg-blue-950 text-blue-300'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {prop.status}
                </span>
              </div>

              <h3 className="text-xl font-bold text-white font-heading mb-1">
                {prop.companyName}
              </h3>
              <div className="text-xs text-slate-400 mb-4">
                Lead: {prop.clientName} · {prop.country}
              </div>

              <div className="p-3 bg-[#08090C] rounded-lg border border-[#303744]/60 space-y-1.5 text-xs mb-4">
                <div className="flex justify-between text-slate-400">
                  <span>Scope:</span>
                  <span className="text-slate-200 truncate max-w-[160px]">{prop.serviceCategory}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Investment:</span>
                  <span className="text-emerald-400 font-mono font-bold">
                    {formatCurrency(prop.pricingAmount, prop.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Valid Until:</span>
                  <span className="text-slate-200 font-mono">{prop.expiryDate}</span>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div className="text-[10px] font-mono uppercase text-slate-400">Deliverables ({prop.deliverables.length}):</div>
                {prop.deliverables.slice(0, 2).map((d, i) => (
                  <div key={i} className="text-slate-300 truncate text-[11px] flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-[#C7A45A]" />
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-[#303744] flex items-center justify-between text-xs">
              <button
                onClick={() => setSelectedProposalForPrint(prop)}
                className="text-slate-300 hover:text-white flex items-center gap-1"
              >
                <Printer size={12} />
                <span>View / Print</span>
              </button>

              {prop.status !== 'Accepted' ? (
                <button
                  onClick={() => handleAcceptProposal(prop)}
                  className="px-3 py-1.5 bg-[#123B73] hover:bg-[#1a4b8f] text-white rounded font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Zap size={12} className="text-[#C7A45A]" />
                  <span>Accept & Convert</span>
                </button>
              ) : (
                <span className="text-emerald-400 font-mono text-[11px] flex items-center gap-1">
                  <CheckCircle2 size={12} />
                  <span>Project Created</span>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {proposals.length === 0 && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-12 text-center space-y-3">
          <FileText size={36} className="text-slate-400 mx-auto" />
          <div className="text-sm font-semibold text-white">No Proposals Created Yet</div>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            All records start at zero. When engaging prospective clients, create custom proposals and SOWs here.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold bg-[#C7A45A] text-[#08090C] rounded-lg mt-2 cursor-pointer"
          >
            Create First Proposal
          </button>
        </div>
      )}

      {/* New Proposal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold text-white font-heading mb-1">
              Create Client Proposal & SOW
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Define scope of work, deliverables, timeline, and structured milestones.
            </p>

            <form onSubmit={handleCreateProposal} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Contact Executive *</label>
                  <input
                    type="text"
                    required
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Email</label>
                  <input
                    type="email"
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

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Valid Until</label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Service & Engagement Scope</label>
                <input
                  type="text"
                  required
                  value={formData.serviceCategory}
                  onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Detailed Scope Narrative</label>
                <textarea
                  rows={3}
                  value={formData.scopeOfWork}
                  onChange={(e) => setFormData({ ...formData, scopeOfWork: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Pricing Investment</label>
                  <input
                    type="number"
                    required
                    value={formData.pricingAmount}
                    onChange={(e) => setFormData({ ...formData, pricingAmount: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Currency</label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value as CurrencyCode })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="AED">AED (د.إ)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="CAD">CAD ($)</option>
                    <option value="AUD">AUD ($)</option>
                  </select>
                </div>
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
                  Create Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable SOW Modal */}
      {selectedProposalForPrint && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-[#08090C] rounded-xl max-w-3xl w-full p-8 sm:p-12 shadow-2xl relative my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-6 border-b border-slate-200 mb-8 print:hidden">
              <span className="text-xs font-mono font-bold text-slate-500 uppercase">
                STRATEGIC PROPOSAL & SOW
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-[#08090C] text-white text-xs rounded hover:bg-slate-800"
                >
                  Print / Save SOW PDF
                </button>
                <button
                  onClick={() => setSelectedProposalForPrint(null)}
                  className="p-1.5 text-slate-500 hover:text-black"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex justify-between items-start mb-8">
              <div>
                <div className="text-2xl font-extrabold font-heading tracking-widest text-[#08090C]">
                  ATLAS CONSULTANTS
                </div>
                <div className="text-xs text-slate-500">Strategy · Creativity · Transformation</div>
              </div>
              <div className="text-right text-xs text-slate-600 font-mono">
                Proposal #: {selectedProposalForPrint.proposalNumber}<br />
                Expires: {selectedProposalForPrint.expiryDate}
              </div>
            </div>

            <div className="mb-6 p-4 bg-slate-50 rounded border border-slate-200 text-xs">
              <span className="font-mono uppercase text-slate-400 block mb-1">Prepared For:</span>
              <div className="text-base font-bold text-slate-900">{selectedProposalForPrint.companyName}</div>
              <div className="text-slate-600">Attn: {selectedProposalForPrint.clientName} ({selectedProposalForPrint.country})</div>
            </div>

            <div className="space-y-4 text-xs text-slate-700 leading-relaxed mb-8">
              <div>
                <h4 className="font-bold text-slate-900 uppercase font-mono text-[11px] mb-1">1. Scope of Engagement</h4>
                <p>{selectedProposalForPrint.scopeOfWork}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase font-mono text-[11px] mb-1">2. Core Deliverables</h4>
                <ul className="list-disc pl-5 space-y-1">
                  {selectedProposalForPrint.deliverables.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase font-mono text-[11px] mb-1">3. Commercial Investment</h4>
                <div className="text-lg font-bold font-mono text-slate-900">
                  {formatCurrency(selectedProposalForPrint.pricingAmount, selectedProposalForPrint.currency)}
                </div>
                <div className="text-slate-500 mt-0.5">{selectedProposalForPrint.paymentStructure}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
