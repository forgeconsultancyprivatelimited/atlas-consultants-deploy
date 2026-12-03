import React, { useState } from 'react';
import { useCrm, formatCurrency } from '../../context/CrmContext';
import { CurrencyCode, Project, ProjectStatus } from '../../types/crm';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  Layers,
  Plus,
  User,
  Users,
  X,
} from 'lucide-react';

const PROJECT_STATUSES: ProjectStatus[] = [
  'Not Started',
  'In Progress',
  'Client Review',
  'Revision',
  'Completed',
  'On Hold',
];

export const ProjectManagementView: React.FC = () => {
  const { projects, clients, addProject, updateProject } = useCrm();

  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const [formData, setFormData] = useState({
    clientId: '',
    clientName: '',
    projectName: '',
    serviceCategory: 'Business Growth Strategy',
    contractValue: 500000,
    currency: 'INR' as CurrencyCode,
    startDate: new Date().toISOString().slice(0, 10),
    expectedCompletionDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    projectManager: 'Alistair Vance',
    teamMembers: ['Alistair Vance', 'Elena Rostova'],
    status: 'In Progress' as ProjectStatus,
    progressPercentage: 15,
    milestones: [
      {
        id: 'm1',
        title: 'Diagnostic Immersion & Stakeholder Interviews',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        amount: 200000,
        currency: 'INR' as CurrencyCode,
        isPaid: false,
        status: 'In Progress' as const,
      },
      {
        id: 'm2',
        title: 'Strategic Blueprint & Target Operating Model',
        dueDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        amount: 150000,
        currency: 'INR' as CurrencyCode,
        isPaid: false,
        status: 'Pending' as const,
      },
      {
        id: 'm3',
        title: 'Deployment & Activation Protocol',
        dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        amount: 150000,
        currency: 'INR' as CurrencyCode,
        isPaid: false,
        status: 'Pending' as const,
      },
    ],
    deliverables: ['Audit Baseline Report', 'Operating Blueprint', 'Team Playbook'],
    notes: '',
  });

  const filteredProjects = projects.filter((p) => {
    return statusFilter === 'All' || p.status === statusFilter;
  });

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.projectName.trim()) {
      alert('Project Name is required.');
      return;
    }

    const client = clients.find((c) => c.id === formData.clientId);
    const clientName = client ? client.companyName : (formData.clientName || 'Direct Engagement');

    addProject({
      ...formData,
      clientName,
    });

    setModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            CONSULTING EXECUTION & DELIVERY
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Project Engagements
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track milestones, deliverables, timelines, and progress across confirmed client contracts.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded-lg transition-colors cursor-pointer"
        >
          <Plus size={14} />
          <span>New Project</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-[#171A20] border border-[#303744] rounded-lg overflow-x-auto">
        <button
          onClick={() => setStatusFilter('All')}
          className={`px-3 py-1.5 text-xs rounded transition-colors whitespace-nowrap ${
            statusFilter === 'All' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          All Projects ({projects.length})
        </button>
        {PROJECT_STATUSES.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-xs rounded transition-colors whitespace-nowrap ${
              statusFilter === st ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            {st} ({projects.filter((p) => p.status === st).length})
          </button>
        ))}
      </div>

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            onClick={() => setSelectedProject(project)}
            className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A] rounded-xl p-6 flex flex-col justify-between transition-all cursor-pointer group shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-[#C7A45A] font-semibold">{project.projectCode}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                    project.status === 'Completed'
                      ? 'bg-emerald-950 text-emerald-300'
                      : project.status === 'In Progress'
                      ? 'bg-blue-950 text-blue-300'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {project.status}
                </span>
              </div>

              <h3 className="text-xl font-bold text-white font-heading mb-1 group-hover:text-[#C7A45A] transition-colors">
                {project.projectName}
              </h3>
              <div className="text-xs text-slate-400 mb-4">
                Client: {project.clientName}
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5 mb-5">
                <div className="flex justify-between text-xs text-slate-300">
                  <span className="text-slate-400">Execution Progress</span>
                  <span className="font-mono font-bold text-white">{project.progressPercentage}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#08090C] overflow-hidden">
                  <div
                    className="h-full bg-[#C7A45A] transition-all duration-500"
                    style={{ width: `${project.progressPercentage}%` }}
                  />
                </div>
              </div>

              {/* Value and Lead */}
              <div className="p-3 bg-[#08090C] rounded-lg border border-[#303744]/60 space-y-1 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Contract Value:</span>
                  <span className="text-emerald-400 font-mono font-bold">
                    {formatCurrency(project.contractValue, project.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Project Lead:</span>
                  <span className="text-slate-200">{project.projectManager}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Target Date:</span>
                  <span className="text-slate-200 font-mono">{project.expectedCompletionDate}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-[#303744] flex items-center justify-between text-xs text-slate-400">
              <span>{project.milestones.length} Strategic Milestones</span>
              <span className="text-[#C7A45A] font-mono group-hover:translate-x-1 transition-transform">
                Inspect &rarr;
              </span>
            </div>
          </div>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-12 text-center space-y-3">
          <FolderKanban size={36} className="text-slate-400 mx-auto" />
          <div className="text-sm font-semibold text-white">No Active Projects Found</div>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            All engagements start at zero. When proposals are accepted or new contracts signed, manage execution here.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold bg-[#C7A45A] text-[#08090C] rounded-lg mt-2 cursor-pointer"
          >
            Create First Project
          </button>
        </div>
      )}

      {/* Project Detail & Milestones Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto space-y-6">
            <button
              onClick={() => setSelectedProject(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#C7A45A] uppercase mb-1">
                <span>PROJECT DOSSIER // {selectedProject.projectCode}</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-400">{selectedProject.serviceCategory}</span>
              </div>
              <h2 className="text-2xl font-bold text-white font-heading">
                {selectedProject.projectName}
              </h2>
              <div className="text-xs text-slate-400 mt-1">
                Client: {selectedProject.clientName} · Manager: {selectedProject.projectManager}
              </div>
            </div>

            {/* Status & Progress updater */}
            <div className="p-4 bg-[#08090C] rounded-xl border border-[#303744] grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                  Change Execution Status
                </label>
                <select
                  value={selectedProject.status}
                  onChange={(e) => {
                    const updated = { ...selectedProject, status: e.target.value as ProjectStatus };
                    setSelectedProject(updated);
                    updateProject(updated);
                  }}
                  className="w-full bg-[#171A20] border border-[#303744] rounded text-xs text-white p-2"
                >
                  {PROJECT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span className="text-slate-400">Progress:</span>
                  <span className="font-mono text-white font-bold">{selectedProject.progressPercentage}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedProject.progressPercentage}
                  onChange={(e) => {
                    const updated = { ...selectedProject, progressPercentage: Number(e.target.value) };
                    setSelectedProject(updated);
                    updateProject(updated);
                  }}
                  className="w-full accent-[#C7A45A]"
                />
              </div>
            </div>

            {/* Milestone Breakdown */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
                Milestone & Payment Gates:
              </div>
              <div className="space-y-2">
                {selectedProject.milestones.map((m, idx) => (
                  <div
                    key={m.id || idx}
                    className="p-3.5 bg-[#08090C] rounded-lg border border-[#303744] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-white flex items-center gap-2">
                        <CheckCircle2
                          size={14}
                          className={m.status === 'Completed' ? 'text-emerald-400' : 'text-[#C7A45A]'}
                        />
                        <span>{m.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        Target Date: {m.dueDate} · Amount: {formatCurrency(m.amount, m.currency)}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        const newStatus = m.status === 'Completed' ? 'In Progress' : 'Completed';
                        const updatedMilestones = selectedProject.milestones.map((item, i) =>
                          i === idx ? { ...item, status: newStatus as any, isPaid: newStatus === 'Completed' } : item
                        );
                        const updated = { ...selectedProject, milestones: updatedMilestones };
                        setSelectedProject(updated);
                        updateProject(updated);
                      }}
                      className={`px-3 py-1.5 rounded text-[10px] font-semibold uppercase font-mono transition-colors ${
                        m.status === 'Completed'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-[#171A20] text-slate-300 border border-[#303744] hover:border-[#C7A45A]'
                      }`}
                    >
                      {m.status === 'Completed' ? 'Completed Gate' : 'Mark Completed'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#303744] flex justify-end">
              <button
                onClick={() => setSelectedProject(null)}
                className="px-4 py-2 bg-[#08090C] border border-[#303744] text-white rounded-lg hover:bg-[#303744] text-xs"
              >
                Close Project View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Project Modal */}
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
              Initialize New Project
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Provision a new consulting mandate under The Atlas Method.
            </p>

            <form onSubmit={handleCreateProject} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Enterprise Commercial Realignment & GTM Architecture"
                  value={formData.projectName}
                  onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Select Client *
                  </label>
                  {clients.length > 0 ? (
                    <select
                      value={formData.clientId}
                      onChange={(e) => {
                        const cl = clients.find((c) => c.id === e.target.value);
                        setFormData({
                          ...formData,
                          clientId: e.target.value,
                          clientName: cl ? cl.companyName : '',
                          currency: cl ? cl.currency : 'INR',
                        });
                      }}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                    >
                      <option value="">Select an existing client...</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.companyName} ({c.clientCode})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      placeholder="Client / Organization Name"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Service Category
                  </label>
                  <input
                    type="text"
                    value={formData.serviceCategory}
                    onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Contract Value
                  </label>
                  <input
                    type="number"
                    value={formData.contractValue}
                    onChange={(e) => setFormData({ ...formData, contractValue: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Billing Currency
                  </label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value as CurrencyCode })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Expected Completion
                  </label>
                  <input
                    type="date"
                    value={formData.expectedCompletionDate}
                    onChange={(e) => setFormData({ ...formData, expectedCompletionDate: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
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
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
