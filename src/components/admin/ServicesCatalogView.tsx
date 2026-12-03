import React, { useState } from 'react';
import { useCrm, formatCurrency } from '../../context/CrmContext';
import { ConsultingServiceItem, PricingModel } from '../../types/crm';
import { Check, Edit, Layers, Plus, Power, Trash2, X } from 'lucide-react';

const PRICING_MODELS: PricingModel[] = [
  'Fixed Project Fee',
  'Hourly Consulting',
  'Monthly Retainer',
  'Milestone-Based',
  'Custom Quotation',
];

export const ServicesCatalogView: React.FC = () => {
  const { services, updateService, addService } = useCrm();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ConsultingServiceItem | null>(null);

  const categories = ['All', ...Array.from(new Set(services.map((s) => s.category)))];

  const [formData, setFormData] = useState({
    sku: 'FC-STR-011',
    name: '',
    category: 'Strategy & Growth',
    description: '',
    deliverables: ['Deliverable 1', 'Deliverable 2'],
    pricingModel: 'Fixed Project Fee' as PricingModel,
    startingPriceINR: 150000,
    startingPriceUSD: 1800,
    estimatedTimeline: '4 Weeks',
    assignedConsultant: 'Alistair Vance',
    isActive: true,
  });

  const filteredServices = services.filter((s) => {
    return categoryFilter === 'All' || s.category === categoryFilter;
  });

  const handleOpenAdd = () => {
    setEditingService(null);
    setFormData({
      sku: `FC-GEN-${String(services.length + 1).padStart(3, '0')}`,
      name: '',
      category: 'Strategy & Growth',
      description: '',
      deliverables: ['Deliverable 1', 'Deliverable 2'],
      pricingModel: 'Fixed Project Fee',
      startingPriceINR: 150000,
      startingPriceUSD: 1800,
      estimatedTimeline: '4 Weeks',
      assignedConsultant: 'Alistair Vance',
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (srv: ConsultingServiceItem) => {
    setEditingService(srv);
    setFormData({
      sku: srv.sku,
      name: srv.name,
      category: srv.category,
      description: srv.description,
      deliverables: srv.deliverables,
      pricingModel: srv.pricingModel,
      startingPriceINR: srv.startingPriceINR,
      startingPriceUSD: srv.startingPriceUSD,
      estimatedTimeline: srv.estimatedTimeline,
      assignedConsultant: srv.assignedConsultant,
      isActive: srv.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Service Name is required.');
      return;
    }

    if (editingService) {
      updateService({
        ...editingService,
        ...formData,
      });
    } else {
      addService(formData);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            CONSULTING PRACTICE CATALOG
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Services & Pricing Models
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure practice areas, deliverable packages, and domestic vs international fee schedules.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded-lg transition-colors cursor-pointer"
        >
          <Plus size={14} />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Category filter */}
      <div className="flex items-center gap-2 overflow-x-auto p-1 bg-[#171A20] border border-[#303744] rounded-lg">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs rounded transition-colors whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-[#123B73] text-white font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {cat} ({cat === 'All' ? services.length : services.filter((s) => s.category === cat).length})
          </button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((srv) => (
          <div
            key={srv.id}
            className={`bg-[#171A20] border rounded-xl p-6 flex flex-col justify-between transition-all ${
              srv.isActive ? 'border-[#303744] hover:border-[#C7A45A]' : 'border-slate-800 opacity-60'
            }`}
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-[#C7A45A] font-semibold">{srv.sku}</span>
                <span className="text-slate-400">{srv.pricingModel}</span>
              </div>

              <h3 className="text-xl font-bold text-white font-heading mb-1">
                {srv.name}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                {srv.description}
              </p>

              {/* Rates */}
              <div className="p-3 bg-[#08090C] rounded-lg border border-[#303744]/60 space-y-1.5 text-xs mb-4">
                <div className="flex justify-between items-center text-slate-400">
                  <span>Indian Enterprise:</span>
                  <span className="font-mono font-bold text-emerald-400">
                    {formatCurrency(srv.startingPriceINR, 'INR')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-400">
                  <span>International Rate:</span>
                  <span className="font-mono font-bold text-white">
                    {formatCurrency(srv.startingPriceUSD, 'USD')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-400 pt-1 border-t border-[#303744]/40 text-[11px]">
                  <span>Est. Timeline:</span>
                  <span className="text-slate-200">{srv.estimatedTimeline}</span>
                </div>
              </div>

              {/* Deliverables */}
              <div className="space-y-1 text-xs">
                <div className="text-[10px] font-mono uppercase text-slate-400">Deliverables:</div>
                {srv.deliverables.slice(0, 3).map((d, i) => (
                  <div key={i} className="text-slate-300 flex items-center gap-1.5 text-[11px]">
                    <span className="w-1 h-1 rounded-full bg-[#C7A45A]" />
                    <span className="truncate">{d}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 mt-4 border-t border-[#303744] flex items-center justify-between text-xs">
              <button
                onClick={() => updateService({ ...srv, isActive: !srv.isActive })}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-mono transition-colors ${
                  srv.isActive
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Power size={11} />
                <span>{srv.isActive ? 'Active' : 'Disabled'}</span>
              </button>

              <button
                onClick={() => handleOpenEdit(srv)}
                className="px-3 py-1 bg-[#08090C] hover:bg-[#303744] text-slate-200 border border-[#303744] rounded text-xs flex items-center gap-1"
              >
                <Edit size={12} />
                <span>Edit</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold text-white font-heading mb-1">
              {editingService ? `Edit Service: ${editingService.name}` : 'Add Service Offering'}
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Manage service scope, delivery timeline, and multi-currency pricing models.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Service Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Scope Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Pricing Model</label>
                  <select
                    value={formData.pricingModel}
                    onChange={(e) => setFormData({ ...formData, pricingModel: e.target.value as PricingModel })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    {PRICING_MODELS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Starting Price (INR)</label>
                  <input
                    type="number"
                    value={formData.startingPriceINR}
                    onChange={(e) => setFormData({ ...formData, startingPriceINR: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Starting Price (USD)</label>
                  <input
                    type="number"
                    value={formData.startingPriceUSD}
                    onChange={(e) => setFormData({ ...formData, startingPriceUSD: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Estimated Timeline</label>
                  <input
                    type="text"
                    value={formData.estimatedTimeline}
                    onChange={(e) => setFormData({ ...formData, estimatedTimeline: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Assigned Consultant</label>
                  <input
                    type="text"
                    value={formData.assignedConsultant}
                    onChange={(e) => setFormData({ ...formData, assignedConsultant: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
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
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
