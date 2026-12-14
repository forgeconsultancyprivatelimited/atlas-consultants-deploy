import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  AdminRole,
  AuditLog,
  Client,
  CompanySettings,
  ConsultingServiceItem,
  CurrencyCode,
  Expense,
  Invoice,
  Lead,
  NotificationItem,
  PaymentRecord,
  Project,
  Proposal,
  ScheduledMeeting,
} from '../types/crm';
import { logActivity } from '../lib/activity';
import { DEFAULT_SERVICES } from '../data/defaultServices';

// Standard exchange rates relative to INR (base reporting currency)
export const EXCHANGE_RATES: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 86.50,
  GBP: 109.50,
  EUR: 91.50,
  AED: 23.55,
  CAD: 61.20,
  AUD: 55.80,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  INR: '₹',
  USD: '$',
  GBP: '£',
  EUR: '€',
  AED: 'AED ',
  CAD: 'CA$',
  AUD: 'AU$',
};

export function convertToINR(amount: number, currency: CurrencyCode): number {
  const rate = EXCHANGE_RATES[currency] || 1;
  return amount * rate;
}

export function formatCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const symbol = CURRENCY_SYMBOLS[currency] || '₹';
  if (currency === 'INR') {
    return `${symbol}${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  }
  return `${symbol}${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

export const INITIAL_COMPANY_SETTINGS: CompanySettings = {
  companyName: 'Atlas Consultants',
  legalName: 'Treton Groups and Ventures Private Limited',
  brandTagline: 'Strategy. Creativity. Transformation.',
  registeredAddress: '3rd Floor, A Wing, No. 1, Carlton Towers, HAL Old Airport Rd, HAL 2nd Stage, Kodihalli',
  city: 'Bangalore, Karnataka',
  country: 'Bengaluru (Karnataka High Court)',
  contactEmail: 'contact@atlasconsultants.com',
  contactPhone: '+91 63622 43524',
  websiteUrl: 'https://atlasconsultants.com',
  gstNumber: '29AOEPP3518E1ZY',
  panNumber: '',
  defaultCurrency: 'INR',
  financialYearStart: 'April 01',
  financialYearEnd: 'March 31',
  invoicePrefix: 'ATL-INV',
  defaultTaxRate: 18,
  defaultPaymentTerms: 'Net 15 Days from Milestone Acceptance',
  bankName: 'State Bank of India',
  bankAccountNumber: '45188297616',
  bankIfscCode: 'SBIN0020280',
  bankSwiftBic: '',
  bankBeneficiary: 'SARVESH JEEVAN',
  bankBranch: '',
  notifyOnNewLead: true,
  notifyOnMeetingBooked: true,
  notifyOnInvoiceDue: true,
  notifyOnPaymentReceived: true,
  notifyOnProposalExpiry: true,
  isSetupWizardCompleted: false,
};

interface CrmContextType {
  // Navigation & Role
  appMode: 'website' | 'admin';
  setAppMode: (mode: 'website' | 'admin') => void;
  currentRole: AdminRole;
  setCurrentRole: (role: AdminRole) => void;
  adminTab: 'dashboard' | 'leads' | 'clients' | 'quotations' | 'orders' | 'catalog' | 'projects' | 'services' | 'finance' | 'proposals' | 'meetings' | 'reports' | 'team' | 'emails' | 'activity' | 'settings';
  setAdminTab: (tab: 'dashboard' | 'leads' | 'clients' | 'quotations' | 'orders' | 'catalog' | 'projects' | 'services' | 'finance' | 'proposals' | 'meetings' | 'reports' | 'team' | 'emails' | 'activity' | 'settings') => void;

  // Data Collections (Starting strictly at ZERO)
  leads: Lead[];
  clients: Client[];
  projects: Project[];
  proposals: Proposal[];
  expenses: Expense[];
  invoices: Invoice[];
  payments: PaymentRecord[];
  meetings: ScheduledMeeting[];
  services: ConsultingServiceItem[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  settings: CompanySettings;

  // Financial Calculations
  totalRevenueINR: number;
  totalExpensesINR: number;
  netProfitINR: number;
  outstandingPaymentsINR: number;
  monthlyRevenueINR: number;
  unreadNotificationsCount: number;

  // Actions
  addLead: (lead: Omit<Lead, 'id' | 'leadCode' | 'createdAt'>) => Lead;
  updateLead: (lead: Lead) => void;
  deleteLead: (id: string) => void;
  convertLeadToClient: (leadId: string) => Client | null;

  addClient: (client: Omit<Client, 'id' | 'clientCode' | 'createdAt'>) => Client;
  updateClient: (client: Client) => void;

  addProject: (project: Omit<Project, 'id' | 'projectCode' | 'createdAt'>) => Project;
  updateProject: (project: Project) => void;

  addProposal: (proposal: Omit<Proposal, 'id' | 'proposalNumber' | 'createdAt'>) => Proposal;
  updateProposal: (proposal: Proposal) => void;
  convertProposalToProject: (proposalId: string) => { project: Project; invoice: Invoice } | null;

  addExpense: (expense: Omit<Expense, 'id' | 'expenseCode' | 'createdAt'>) => Expense;
  deleteExpense: (id: string) => void;

  addInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt'>) => Invoice;
  updateInvoice: (invoice: Invoice) => void;

  recordPayment: (payment: Omit<PaymentRecord, 'id' | 'paymentCode' | 'createdAt'>) => PaymentRecord;

  bookMeeting: (meeting: Omit<ScheduledMeeting, 'id' | 'createdAt'>) => ScheduledMeeting;
  mergeServerLeads: (rows: any[]) => void;
  updateMeetingStatus: (id: string, status: ScheduledMeeting['status']) => void;

  updateService: (service: ConsultingServiceItem) => void;
  addService: (service: Omit<ConsultingServiceItem, 'id'>) => void;

  // Notifications & Audit
  addNotification: (notif: Omit<NotificationItem, 'id' | 'date' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void;

  // Settings
  updateSettings: (newSettings: Partial<CompanySettings>) => void;

  resetAllToZero: () => void;
  exportDatabaseJSON: () => void;
  importDatabaseJSON: (jsonStr: string) => boolean;
}

const CrmContext = createContext<CrmContextType | undefined>(undefined);

const STORAGE_KEY = 'atlas_consultants_crm_v2';

// Settings saved in a browser by the earlier placeholder build still carry the old company details.
// Replace those once, and keep GST fixed at 18%.
const LEGACY_SETTINGS_MARKERS = ['Atlas Strategic Advisory', '07AAACA1234F1Z5', 'Gurugram', 'HDFC'];
const COMPANY_IDENTITY_KEYS = [
  'legalName', 'registeredAddress', 'city', 'country', 'gstNumber', 'panNumber',
  'bankName', 'bankAccountNumber', 'bankIfscCode', 'bankSwiftBic', 'bankBeneficiary', 'bankBranch',
] as const;
function mergeSavedSettings(saved: any): CompanySettings {
  const merged: any = { ...INITIAL_COMPANY_SETTINGS, ...saved };
  let raw = '';
  try {
    raw = JSON.stringify(saved);
  } catch {
    raw = '';
  }
  if (LEGACY_SETTINGS_MARKERS.some((m) => raw.includes(m))) {
    for (const key of COMPANY_IDENTITY_KEYS) merged[key] = (INITIAL_COMPANY_SETTINGS as any)[key];
  }
  merged.defaultTaxRate = 18;
  return merged as CompanySettings;
}

export const CrmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appMode, setAppMode] = useState<'website' | 'admin'>('website');
  const [currentRole, setCurrentRole] = useState<AdminRole>('Super Admin');
  const [adminTab, setAdminTab] = useState<'dashboard' | 'leads' | 'clients' | 'quotations' | 'orders' | 'catalog' | 'projects' | 'services' | 'finance' | 'proposals' | 'meetings' | 'reports' | 'team' | 'emails' | 'activity' | 'settings'>('dashboard');

  // All business operational records initialize strictly empty (starting at ZERO)
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [meetings, setMeetings] = useState<ScheduledMeeting[]>([]);
  const [services, setServices] = useState<ConsultingServiceItem[]>(DEFAULT_SERVICES);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [settings, setSettings] = useState<CompanySettings>(INITIAL_COMPANY_SETTINGS);

  // Load state from localStorage on initial mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.leads)) setLeads(parsed.leads);
        if (Array.isArray(parsed.clients)) setClients(parsed.clients);
        if (Array.isArray(parsed.projects)) setProjects(parsed.projects);
        if (Array.isArray(parsed.proposals)) setProposals(parsed.proposals);
        if (Array.isArray(parsed.expenses)) setExpenses(parsed.expenses);
        if (Array.isArray(parsed.invoices)) setInvoices(parsed.invoices);
        if (Array.isArray(parsed.payments)) setPayments(parsed.payments);
        if (Array.isArray(parsed.meetings)) setMeetings(parsed.meetings);
        // Ignore a stale cached catalog from the old placeholder build (all prices zero).
        if (
          Array.isArray(parsed.services) &&
          parsed.services.length > 0 &&
          parsed.services.some((svc: any) => Number(svc?.startingPriceINR) > 0)
        ) {
          setServices(parsed.services);
        }
        if (Array.isArray(parsed.notifications)) setNotifications(parsed.notifications);
        if (Array.isArray(parsed.auditLogs)) setAuditLogs(parsed.auditLogs);
        if (parsed.settings && typeof parsed.settings === 'object') {
          setSettings(mergeSavedSettings(parsed.settings));
        }
      }
    } catch (e) {
      console.warn('Could not parse saved CRM state:', e);
    }
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    try {
      const stateToSave = {
        leads,
        clients,
        projects,
        proposals,
        expenses,
        invoices,
        payments,
        meetings,
        services,
        notifications,
        auditLogs,
        settings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (e) {
      console.error('Failed to save CRM state to localStorage:', e);
    }
  }, [leads, clients, projects, proposals, expenses, invoices, payments, meetings, services, notifications, auditLogs, settings]);

  // Financial calculations
  const totalRevenueINR = payments
    .filter((p) => p.status === 'Confirmed')
    .reduce((sum, p) => sum + convertToINR(p.amount, p.currency), 0);

  const totalExpensesINR = expenses
    .filter((e) => e.status === 'Paid')
    .reduce((sum, e) => sum + convertToINR(e.amount, e.currency), 0);

  const netProfitINR = totalRevenueINR - totalExpensesINR;

  const outstandingPaymentsINR = invoices
    .filter((inv) => inv.status === 'Sent' || inv.status === 'Partially Paid' || inv.status === 'Overdue')
    .reduce((sum, inv) => {
      const remaining = inv.totalAmount - (inv.paidAmount || 0);
      return sum + convertToINR(remaining > 0 ? remaining : 0, inv.currency);
    }, 0);

  // Monthly revenue for the current month
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const monthlyRevenueINR = payments
    .filter((p) => p.status === 'Confirmed' && p.paymentDate.startsWith(currentMonthStr))
    .reduce((sum, p) => sum + convertToINR(p.amount, p.currency), 0);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  // --- HELPER LOGGERS ---
  const addAuditLog = (logData: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const newLog: AuditLog = {
      ...logData,
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    // Also store it on the server so the whole team's activity is visible in one place.
    const amountNote = logData.amount !== undefined ? ` (${logData.currency || 'INR'} ${logData.amount})` : '';
    logActivity(logData.action, logData.module, `${logData.details}${amountNote}`);
  };

  const addNotification = (notifData: Omit<NotificationItem, 'id' | 'date' | 'read'>) => {
    const newNotif: NotificationItem = {
      ...notifData,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      date: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updateSettings = (newSettings: Partial<CompanySettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings, defaultTaxRate: 18 }; // GST is fixed at 18%
      addAuditLog({
        actor: currentRole,
        action: 'Updated Settings',
        module: 'Settings',
        details: `Updated configuration parameters (${Object.keys(newSettings).join(', ')})`,
      });
      return updated;
    });
  };

  // --- ACTIONS ---

  const addLead = (leadData: Omit<Lead, 'id' | 'leadCode' | 'createdAt'>): Lead => {
    const id = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const leadCode = `LEAD-${String(leads.length + 1).padStart(3, '0')}`;
    const newLead: Lead = {
      ...leadData,
      id,
      leadCode,
      createdAt: new Date().toISOString(),
    };
    setLeads((prev) => [newLead, ...prev]);

    // Audit and Notification
    addAuditLog({
      actor: currentRole === 'Client Portal User' ? 'Website Visitor' : currentRole,
      action: 'Created Lead',
      module: 'Leads',
      details: `${leadCode}: ${newLead.companyName} (${newLead.contactPerson}) - ${newLead.country}`,
      amount: newLead.estimatedDealValue,
      currency: newLead.currency,
    });

    if (settings.notifyOnNewLead) {
      addNotification({
        type: 'lead',
        title: 'New Inbound Lead Received',
        message: `${newLead.companyName} (${newLead.contactPerson}, ${newLead.country}) requested consulting engagement for ${newLead.interestedService}.`,
        severity: 'info',
        linkTab: 'leads',
      });
    }

    return newLead;
  };

  const updateLead = (updated: Lead) => {
    setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    addAuditLog({
      actor: currentRole,
      action: 'Updated Lead',
      module: 'Leads',
      details: `${updated.leadCode}: Status changed to ${updated.status}`,
    });
  };

  const deleteLead = (id: string) => {
    const target = leads.find((l) => l.id === id);
    setLeads((prev) => prev.filter((l) => l.id !== id));
    if (target) {
      addAuditLog({
        actor: currentRole,
        action: 'Deleted Lead',
        module: 'Leads',
        details: `Removed lead ${target.leadCode} (${target.companyName})`,
      });
    }
  };

  const convertLeadToClient = (leadId: string): Client | null => {
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) return null;

    // Check if client already exists
    const existing = clients.find((c) => c.email.toLowerCase() === lead.email.toLowerCase());
    if (existing) {
      updateLead({ ...lead, status: 'Won' });
      return existing;
    }

    const clientId = `client_${Date.now()}`;
    const clientCode = `ATL-CL-${String(clients.length + 1).padStart(3, '0')}`;
    const isIndian = lead.country.toLowerCase().includes('india');

    const newClient: Client = {
      id: clientId,
      clientCode,
      companyName: lead.companyName,
      contactPerson: lead.contactPerson,
      email: lead.email,
      phone: lead.phone,
      country: lead.country,
      industry: lead.industry,
      clientType: isIndian ? 'Indian' : 'International',
      currency: lead.currency || (isIndian ? 'INR' : 'USD'),
      assignedAccountManager: lead.assignedSalesExecutive || 'Alistair Vance',
      outstandingBalance: 0,
      notes: `Converted from lead ${lead.leadCode}. Notes: ${lead.notes || 'None'}`,
      createdAt: new Date().toISOString(),
    };

    setClients((prev) => [newClient, ...prev]);
    updateLead({ ...lead, status: 'Won' });

    addAuditLog({
      actor: currentRole,
      action: 'Converted Lead to Client',
      module: 'Clients',
      details: `${newClient.clientCode}: Onboarded ${newClient.companyName} (${newClient.clientType})`,
    });

    addNotification({
      type: 'lead',
      title: 'Client Account Activated',
      message: `${newClient.companyName} successfully converted from prospect to active client account (${newClient.clientCode}).`,
      severity: 'success',
      linkTab: 'clients',
    });

    return newClient;
  };

  const addClient = (clientData: Omit<Client, 'id' | 'clientCode' | 'createdAt'>): Client => {
    const id = `client_${Date.now()}`;
    const clientCode = `ATL-CL-${String(clients.length + 1).padStart(3, '0')}`;
    const newClient: Client = {
      ...clientData,
      id,
      clientCode,
      createdAt: new Date().toISOString(),
    };
    setClients((prev) => [newClient, ...prev]);

    addAuditLog({
      actor: currentRole,
      action: 'Created Client',
      module: 'Clients',
      details: `${clientCode}: ${newClient.companyName} (${newClient.country})`,
    });

    return newClient;
  };

  const updateClient = (updated: Client) => {
    setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    addAuditLog({
      actor: currentRole,
      action: 'Updated Client',
      module: 'Clients',
      details: `Updated dossier for ${updated.clientCode} (${updated.companyName})`,
    });
  };

  const addProject = (projectData: Omit<Project, 'id' | 'projectCode' | 'createdAt'>): Project => {
    const id = `proj_${Date.now()}`;
    const projectCode = `ATL-PRJ-${String(projects.length + 1).padStart(3, '0')}`;
    const newProject: Project = {
      ...projectData,
      id,
      projectCode,
      createdAt: new Date().toISOString(),
    };
    setProjects((prev) => [newProject, ...prev]);

    addAuditLog({
      actor: currentRole,
      action: 'Created Project',
      module: 'Projects',
      details: `${projectCode}: ${newProject.projectName} for ${newProject.clientName}`,
      amount: newProject.contractValue,
      currency: newProject.currency,
    });

    addNotification({
      type: 'project',
      title: 'Consulting Project Mobilized',
      message: `${newProject.projectName} initiated for ${newProject.clientName} (Value: ${formatCurrency(newProject.contractValue, newProject.currency)}).`,
      severity: 'info',
      linkTab: 'projects',
    });

    return newProject;
  };

  const updateProject = (updated: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    addAuditLog({
      actor: currentRole,
      action: 'Updated Project',
      module: 'Projects',
      details: `${updated.projectCode}: Progress updated to ${updated.progressPercentage}% (${updated.status})`,
    });
  };

  const addProposal = (propData: Omit<Proposal, 'id' | 'proposalNumber' | 'createdAt'>): Proposal => {
    const id = `prop_${Date.now()}`;
    const proposalNumber = `PROP-${new Date().getFullYear()}-${String(proposals.length + 1).padStart(3, '0')}`;
    const newProp: Proposal = {
      ...propData,
      id,
      proposalNumber,
      createdAt: new Date().toISOString(),
    };
    setProposals((prev) => [newProp, ...prev]);

    addAuditLog({
      actor: currentRole,
      action: 'Created Proposal',
      module: 'Proposals',
      details: `${proposalNumber}: SOW for ${newProp.companyName} (${newProp.serviceCategory})`,
      amount: newProp.pricingAmount,
      currency: newProp.currency,
    });

    addNotification({
      type: 'proposal',
      title: 'Proposal & SOW Dispatched',
      message: `Proposal ${proposalNumber} dispatched to ${newProp.companyName} for ${formatCurrency(newProp.pricingAmount, newProp.currency)}.`,
      severity: 'info',
      linkTab: 'proposals',
    });

    return newProp;
  };

  const updateProposal = (updated: Proposal) => {
    setProposals((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    addAuditLog({
      actor: currentRole,
      action: 'Updated Proposal',
      module: 'Proposals',
      details: `${updated.proposalNumber}: Status changed to ${updated.status}`,
    });
  };

  const convertProposalToProject = (proposalId: string) => {
    const proposal = proposals.find((p) => p.id === proposalId);
    if (!proposal) return null;

    // Ensure client exists
    let client = clients.find((c) => c.companyName.toLowerCase() === proposal.companyName.toLowerCase());
    if (!client) {
      const isIndian = proposal.country.toLowerCase().includes('india');
      client = addClient({
        companyName: proposal.companyName,
        contactPerson: proposal.clientName,
        email: proposal.email,
        phone: '',
        country: proposal.country,
        industry: 'General Enterprise',
        clientType: isIndian ? 'Indian' : 'International',
        currency: proposal.currency,
        assignedAccountManager: 'Alistair Vance',
        outstandingBalance: proposal.pricingAmount,
      });
    }

    // Create project
    const project = addProject({
      clientId: client.id,
      clientName: client.companyName,
      projectName: `${proposal.serviceCategory} Engagement`,
      serviceCategory: proposal.serviceCategory,
      contractValue: proposal.pricingAmount,
      currency: proposal.currency,
      startDate: new Date().toISOString().slice(0, 10),
      expectedCompletionDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      projectManager: 'Alistair Vance',
      teamMembers: ['Alistair Vance', 'David Chen'],
      status: 'In Progress',
      progressPercentage: 10,
      milestones: [
        {
          id: 'm-1',
          title: 'Stage 01: Diagnostic Immersion',
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
          amount: Math.round(proposal.pricingAmount * 0.4),
          currency: proposal.currency,
          isPaid: false,
          status: 'In Progress',
        },
        {
          id: 'm-2',
          title: 'Stage 02: Blueprint & Solution Architecture',
          dueDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
          amount: Math.round(proposal.pricingAmount * 0.3),
          currency: proposal.currency,
          isPaid: false,
          status: 'Pending',
        },
        {
          id: 'm-3',
          title: 'Stage 03: Deployment & Activation',
          dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
          amount: Math.round(proposal.pricingAmount * 0.3),
          currency: proposal.currency,
          isPaid: false,
          status: 'Pending',
        },
      ],
      deliverables: proposal.deliverables,
      notes: `Generated from Proposal ${proposal.proposalNumber}`,
    });

    // Create initial milestone 1 invoice
    const invoice = addInvoice({
      clientId: client.id,
      clientName: client.companyName,
      clientEmail: client.email,
      clientCountry: client.country,
      currency: proposal.currency,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      items: [
        {
          id: 'item-1',
          description: `${proposal.serviceCategory} — Initial Mobilization & Stage 01 Milestone`,
          quantity: 1,
          unitPrice: Math.round(proposal.pricingAmount * 0.4),
          amount: Math.round(proposal.pricingAmount * 0.4),
        },
      ],
      subtotal: Math.round(proposal.pricingAmount * 0.4),
      taxRate: client.clientType === 'Indian' ? settings.defaultTaxRate : 0,
      taxAmount: client.clientType === 'Indian' ? Math.round(proposal.pricingAmount * 0.4 * (settings.defaultTaxRate / 100)) : 0,
      discount: 0,
      totalAmount: client.clientType === 'Indian'
        ? Math.round(proposal.pricingAmount * 0.4 * (1 + settings.defaultTaxRate / 100))
        : Math.round(proposal.pricingAmount * 0.4),
      paidAmount: 0,
      paymentTerms: settings.defaultPaymentTerms,
      bankDetails: `${settings.bankName} / SWIFT: ${settings.bankSwiftBic} / A/C: ${settings.bankAccountNumber} / IFSC: ${settings.bankIfscCode}`,
      status: 'Sent',
      notes: `Milestone 1 invoice for project ${project.projectCode}`,
    });

    // Update proposal to accepted
    updateProposal({ ...proposal, status: 'Accepted' });

    return { project, invoice };
  };

  const addExpense = (expData: Omit<Expense, 'id' | 'expenseCode' | 'createdAt'>): Expense => {
    const id = `exp_${Date.now()}`;
    const expenseCode = `EXP-${String(expenses.length + 1).padStart(3, '0')}`;
    const newExp: Expense = {
      ...expData,
      id,
      expenseCode,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [newExp, ...prev]);

    addAuditLog({
      actor: currentRole,
      action: 'Recorded Expense',
      module: 'Expenses',
      details: `${expenseCode}: ${newExp.category} - ${newExp.vendor} (${newExp.description})`,
      amount: newExp.amount,
      currency: newExp.currency,
    });

    return newExp;
  };

  const deleteExpense = (id: string) => {
    const target = expenses.find((e) => e.id === id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    if (target) {
      addAuditLog({
        actor: currentRole,
        action: 'Deleted Expense',
        module: 'Expenses',
        details: `Deleted expense record ${target.expenseCode} (${target.vendor})`,
        amount: target.amount,
        currency: target.currency,
      });
    }
  };

  const addInvoice = (invData: Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt'>): Invoice => {
    const id = `inv_${Date.now()}`;
    const invoiceNumber = `${settings.invoicePrefix}-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, '0')}`;
    const newInv: Invoice = {
      ...invData,
      id,
      invoiceNumber,
      createdAt: new Date().toISOString(),
    };
    setInvoices((prev) => [newInv, ...prev]);

    addAuditLog({
      actor: currentRole,
      action: 'Issued Invoice',
      module: 'Invoices',
      details: `${invoiceNumber}: Billed to ${newInv.clientName} (Due: ${newInv.dueDate})`,
      amount: newInv.totalAmount,
      currency: newInv.currency,
    });

    if (settings.notifyOnInvoiceDue) {
      addNotification({
        type: 'invoice',
        title: 'Invoice Issued & Dispatched',
        message: `Invoice ${invoiceNumber} issued to ${newInv.clientName} for ${formatCurrency(newInv.totalAmount, newInv.currency)}.`,
        severity: 'info',
        linkTab: 'finance',
      });
    }

    return newInv;
  };

  const updateInvoice = (updated: Invoice) => {
    setInvoices((prev) => prev.map((inv) => (inv.id === updated.id ? updated : inv)));
    addAuditLog({
      actor: currentRole,
      action: 'Updated Invoice',
      module: 'Invoices',
      details: `${updated.invoiceNumber}: Status updated to ${updated.status} (Paid: ${formatCurrency(updated.paidAmount, updated.currency)})`,
      amount: updated.totalAmount,
      currency: updated.currency,
    });
  };

  const recordPayment = (paymentData: Omit<PaymentRecord, 'id' | 'paymentCode' | 'createdAt'>): PaymentRecord => {
    const id = `pay_${Date.now()}`;
    const paymentCode = `PAY-${String(payments.length + 1).padStart(3, '0')}`;
    const newPayment: PaymentRecord = {
      ...paymentData,
      id,
      paymentCode,
      createdAt: new Date().toISOString(),
    };

    setPayments((prev) => [newPayment, ...prev]);

    // Update corresponding invoice
    const inv = invoices.find((i) => i.id === paymentData.invoiceId || i.invoiceNumber === paymentData.invoiceNumber);
    if (inv) {
      const newPaid = (inv.paidAmount || 0) + paymentData.amount;
      const newStatus = newPaid >= inv.totalAmount ? 'Paid' : 'Partially Paid';
      updateInvoice({
        ...inv,
        paidAmount: newPaid,
        status: newStatus,
      });

      // Update client outstanding balance
      const client = clients.find((c) => c.id === inv.clientId);
      if (client) {
        const remaining = client.outstandingBalance - paymentData.amount;
        updateClient({
          ...client,
          outstandingBalance: remaining > 0 ? remaining : 0,
        });
      }
    }

    addAuditLog({
      actor: currentRole,
      action: 'Recorded Payment',
      module: 'Payments',
      details: `${paymentCode}: Received from ${newPayment.clientName} for invoice ${newPayment.invoiceNumber} via ${newPayment.paymentMethod}`,
      amount: newPayment.amount,
      currency: newPayment.currency,
    });

    if (settings.notifyOnPaymentReceived) {
      addNotification({
        type: 'payment',
        title: 'Payment Credited',
        message: `Payment of ${formatCurrency(newPayment.amount, newPayment.currency)} confirmed from ${newPayment.clientName} (Ref: ${newPayment.transactionReference}).`,
        severity: 'success',
        linkTab: 'finance',
      });
    }

    return newPayment;
  };

  // Adds enquiries/bookings stored on the server (public website forms) into the admin lead list.
  const mergeServerLeads = (rows: any[]) => {
    if (!Array.isArray(rows)) return;
    setLeads((prev) => {
      const known = new Set(prev.map((l) => l.id));
      const incoming: Lead[] = rows
        .filter((r) => r && !known.has(`srv_${r.id}`))
        .map((r) => ({
          id: `srv_${r.id}`,
          leadCode: String(r.lead_code),
          companyName: String(r.company_name || r.contact_person),
          contactPerson: String(r.contact_person),
          email: String(r.email),
          phone: String(r.phone || ''),
          country: String(r.country || 'India'),
          industry: String(r.industry || ''),
          leadSource: /CONSULTATION BOOKING/.test(String(r.notes || '')) ? 'Consultation Booking' : 'Website Contact',
          interestedService: String(r.interested_service || ''),
          estimatedDealValue: Number(r.estimated_deal_value) || 0,
          currency: (r.currency || 'INR') as Lead['currency'],
          assignedSalesExecutive: 'Unassigned',
          status: (r.status || 'New Lead') as Lead['status'],
          priority: 'High' as Lead['priority'],
          notes: String(r.notes || ''),
          createdAt: String(r.created_at),
        }));
      return incoming.length ? [...incoming, ...prev] : prev;
    });
  };

  const bookMeeting = (meetingData: Omit<ScheduledMeeting, 'id' | 'createdAt'>): ScheduledMeeting => {
    const id = `meet_${Date.now()}`;
    const newMeeting: ScheduledMeeting = {
      ...meetingData,
      id,
      createdAt: new Date().toISOString(),
    };
    setMeetings((prev) => [newMeeting, ...prev]);

    // Automatically check or create a lead for this meeting
    const existingLead = leads.find((l) => l.email.toLowerCase() === meetingData.email.toLowerCase());
    if (existingLead) {
      updateLead({
        ...existingLead,
        status: 'Meeting Scheduled',
        notes: `${existingLead.notes || ''}\nConsultation scheduled for ${meetingData.date} at ${meetingData.timeSlot} (${meetingData.timezone}).`,
      });
    } else {
      addLead({
        companyName: meetingData.companyName || `${meetingData.clientName}'s Organization`,
        contactPerson: meetingData.clientName,
        email: meetingData.email,
        phone: meetingData.phone || '',
        country: meetingData.country,
        industry: 'Consultation Inbound',
        leadSource: 'Consultation Booking',
        interestedService: meetingData.serviceInterested,
        estimatedDealValue: meetingData.country.toLowerCase().includes('india') ? 350000 : 4500,
        currency: meetingData.country.toLowerCase().includes('india') ? 'INR' : 'USD',
        assignedSalesExecutive: 'Alistair Vance',
        status: 'Meeting Scheduled',
        priority: 'High',
        followUpDate: meetingData.date,
        notes: `Consultation booked on public website: ${meetingData.date} @ ${meetingData.timeSlot} (${meetingData.timezone}). Type: ${meetingData.meetingType}. Message: ${meetingData.notes || 'None'}`,
      });
    }

    addAuditLog({
      actor: currentRole === 'Client Portal User' ? 'Website Visitor' : currentRole,
      action: 'Scheduled Consultation',
      module: 'Leads',
      details: `Meeting booked with ${meetingData.clientName} (${meetingData.companyName}) on ${meetingData.date} @ ${meetingData.timeSlot} (${meetingData.timezone})`,
    });

    if (settings.notifyOnMeetingBooked) {
      addNotification({
        type: 'meeting',
        title: 'New Consultation Booked',
        message: `${meetingData.clientName} (${meetingData.companyName}) booked a ${meetingData.meetingType} for ${meetingData.date} at ${meetingData.timeSlot} (${meetingData.timezone}).`,
        severity: 'info',
        linkTab: 'meetings',
      });
    }

    return newMeeting;
  };

  const updateMeetingStatus = (id: string, status: ScheduledMeeting['status']) => {
    setMeetings((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    addAuditLog({
      actor: currentRole,
      action: 'Updated Meeting Status',
      module: 'Leads',
      details: `Meeting ${id} status set to ${status}`,
    });
  };

  const updateService = (updated: ConsultingServiceItem) => {
    setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    addAuditLog({
      actor: currentRole,
      action: 'Updated Service SKU',
      module: 'Settings',
      details: `Updated service catalog item ${updated.sku} (${updated.name})`,
    });
  };

  const addService = (newSrv: Omit<ConsultingServiceItem, 'id'>) => {
    const id = `srv_${Date.now()}`;
    setServices((prev) => [...prev, { ...newSrv, id }]);
    addAuditLog({
      actor: currentRole,
      action: 'Added Service SKU',
      module: 'Settings',
      details: `Added new service ${newSrv.sku}: ${newSrv.name}`,
    });
  };

  const resetAllToZero = () => {
    if (window.confirm('Reset all CRM, Leads, Clients, Projects, Invoices, Expenses, and Payments back to ZERO?')) {
      setLeads([]);
      setClients([]);
      setProjects([]);
      setProposals([]);
      setExpenses([]);
      setInvoices([]);
      setPayments([]);
      setMeetings([]);
      setNotifications([]);
      setAuditLogs([]);
      localStorage.removeItem(STORAGE_KEY);
      addAuditLog({
        actor: currentRole,
        action: 'System Factory Reset',
        module: 'Settings',
        details: 'All business operational records initialized to strict zero.',
      });
    }
  };

  const exportDatabaseJSON = () => {
    const data = {
      leads,
      clients,
      projects,
      proposals,
      expenses,
      invoices,
      payments,
      meetings,
      services,
      notifications,
      auditLogs,
      settings,
      exportedAt: new Date().toISOString(),
      company: settings.companyName,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlas_consultants_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importDatabaseJSON = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (Array.isArray(parsed.leads)) setLeads(parsed.leads);
      if (Array.isArray(parsed.clients)) setClients(parsed.clients);
      if (Array.isArray(parsed.projects)) setProjects(parsed.projects);
      if (Array.isArray(parsed.proposals)) setProposals(parsed.proposals);
      if (Array.isArray(parsed.expenses)) setExpenses(parsed.expenses);
      if (Array.isArray(parsed.invoices)) setInvoices(parsed.invoices);
      if (Array.isArray(parsed.payments)) setPayments(parsed.payments);
      if (Array.isArray(parsed.meetings)) setMeetings(parsed.meetings);
      if (Array.isArray(parsed.services)) setServices(parsed.services);
      if (Array.isArray(parsed.notifications)) setNotifications(parsed.notifications);
      if (Array.isArray(parsed.auditLogs)) setAuditLogs(parsed.auditLogs);
      if (parsed.settings && typeof parsed.settings === 'object') {
        setSettings(mergeSavedSettings(parsed.settings));
      }
      return true;
    } catch (e) {
      console.error('Invalid JSON import:', e);
      return false;
    }
  };

  return (
    <CrmContext.Provider
      value={{
        appMode,
        setAppMode,
        currentRole,
        setCurrentRole,
        adminTab,
        setAdminTab,

        leads,
        clients,
        projects,
        proposals,
        expenses,
        invoices,
        payments,
        meetings,
        services,
        notifications,
        auditLogs,
        settings,

        totalRevenueINR,
        totalExpensesINR,
        netProfitINR,
        outstandingPaymentsINR,
        monthlyRevenueINR,
        unreadNotificationsCount,

        addLead,
        updateLead,
        deleteLead,
        convertLeadToClient,

        addClient,
        updateClient,

        addProject,
        updateProject,

        addProposal,
        updateProposal,
        convertProposalToProject,

        addExpense,
        deleteExpense,

        addInvoice,
        updateInvoice,

        recordPayment,

        bookMeeting,
        mergeServerLeads,
        updateMeetingStatus,

        updateService,
        addService,

        addNotification,
        markNotificationRead,
        markAllNotificationsRead,
        addAuditLog,

        updateSettings,

        resetAllToZero,
        exportDatabaseJSON,
        importDatabaseJSON,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

export const useCrm = () => {
  const context = useContext(CrmContext);
  if (!context) {
    throw new Error('useCrm must be used within a CrmProvider');
  }
  return context;
};
