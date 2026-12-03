export type CurrencyCode = 'INR' | 'USD' | 'GBP' | 'AED' | 'EUR' | 'CAD' | 'AUD';

export type LeadStatus =
  | 'New Lead'
  | 'Contacted'
  | 'Meeting Scheduled'
  | 'Qualified'
  | 'Proposal Sent'
  | 'Negotiation'
  | 'Won'
  | 'Lost';

export type PriorityLevel = 'Low' | 'Medium' | 'High';

export type ClientType = 'Indian' | 'International';

export type ProjectStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Client Review'
  | 'Revision'
  | 'Completed'
  | 'On Hold';

export type PricingModel =
  | 'Fixed Project Fee'
  | 'Hourly Consulting'
  | 'Monthly Retainer'
  | 'Milestone-Based'
  | 'Custom Quotation';

export type InvoiceStatus =
  | 'Draft'
  | 'Sent'
  | 'Partially Paid'
  | 'Paid'
  | 'Overdue'
  | 'Cancelled';

export type ProposalStatus =
  | 'Draft'
  | 'Sent'
  | 'Viewed'
  | 'Accepted'
  | 'Rejected'
  | 'Expired';

export type ExpenseCategory =
  | 'Employee Salaries'
  | 'Software Subscriptions'
  | 'Marketing Expenses'
  | 'Advertising'
  | 'Office Rent'
  | 'Internet & Utilities'
  | 'Travel Expenses'
  | 'Client Acquisition Costs'
  | 'Professional Fees'
  | 'Equipment Purchases'
  | 'Taxes'
  | 'Miscellaneous Expenses';

export type AdminRole =
  | 'Super Admin'
  | 'Sales / Business Development'
  | 'Consultant / Project Manager'
  | 'Finance / Accounts'
  | 'Client Portal User';

export interface Lead {
  id: string;
  leadCode: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  whatsapp?: string;
  country: string;
  website?: string;
  industry: string;
  companySize?: string;
  leadSource: 'Website Contact' | 'Consultation Booking' | 'Custom Scope Request' | 'Direct Referral' | 'LinkedIn' | 'Outbound' | 'Event / Conference';
  interestedService: string;
  estimatedDealValue: number;
  currency: CurrencyCode;
  assignedSalesExecutive: string;
  status: LeadStatus;
  priority: PriorityLevel;
  followUpDate?: string;
  notes?: string;
  createdAt: string;
}

export interface Client {
  id: string;
  clientCode: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  country: string;
  address?: string;
  industry: string;
  clientType: ClientType;
  currency: CurrencyCode;
  assignedAccountManager: string;
  outstandingBalance: number;
  notes?: string;
  createdAt: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  amount: number;
  currency: CurrencyCode;
  isPaid: boolean;
  status: 'Pending' | 'In Progress' | 'Completed';
}

export interface Project {
  id: string;
  projectCode: string;
  clientId: string;
  clientName: string;
  projectName: string;
  serviceCategory: string;
  contractValue: number;
  currency: CurrencyCode;
  startDate: string;
  expectedCompletionDate: string;
  projectManager: string;
  teamMembers: string[];
  status: ProjectStatus;
  progressPercentage: number;
  milestones: ProjectMilestone[];
  deliverables: string[];
  notes?: string;
  createdAt: string;
}

export interface ConsultingServiceItem {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  deliverables: string[];
  pricingModel: PricingModel;
  startingPriceINR: number;
  startingPriceUSD: number;
  estimatedTimeline: string;
  assignedConsultant: string;
  isActive: boolean;
}

export interface Expense {
  id: string;
  expenseCode: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  vendor: string;
  amount: number;
  currency: CurrencyCode;
  paymentMethod: string;
  status: 'Paid' | 'Pending';
  createdAt: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientCountry: string;
  clientAddress?: string;
  currency: CurrencyCode;
  issueDate: string;
  dueDate: string;
  items: InvoiceLineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  paymentTerms: string;
  bankDetails: string;
  status: InvoiceStatus;
  notes?: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  paymentCode: string;
  clientId: string;
  clientName: string;
  invoiceId: string;
  invoiceNumber: string;
  paymentDate: string;
  amount: number;
  currency: CurrencyCode;
  paymentMethod: 'Bank Transfer' | 'Wire / SWIFT' | 'UPI' | 'Credit Card' | 'Stripe / PayPal';
  transactionReference: string;
  status: 'Confirmed' | 'Pending Verification';
  createdAt: string;
}

export interface Proposal {
  id: string;
  proposalNumber: string;
  leadId?: string;
  clientId?: string;
  clientName: string;
  companyName: string;
  email: string;
  country: string;
  serviceCategory: string;
  scopeOfWork: string;
  deliverables: string[];
  timeline: string;
  pricingAmount: number;
  currency: CurrencyCode;
  paymentStructure: string;
  termsAndConditions: string;
  expiryDate: string;
  status: ProposalStatus;
  createdAt: string;
}

export interface ScheduledMeeting {
  id: string;
  clientName: string;
  companyName: string;
  email: string;
  phone?: string;
  country: string;
  timezone: string;
  date: string;
  timeSlot: string;
  serviceInterested: string;
  meetingType: 'Video Call (Google Meet)' | 'Phone Call' | 'In-Person Consultation';
  notes?: string;
  status: 'Confirmed' | 'Completed' | 'Rescheduled' | 'Cancelled';
  createdAt: string;
}

export type NotificationType =
  | 'lead'
  | 'meeting'
  | 'proposal'
  | 'invoice'
  | 'payment'
  | 'project'
  | 'system';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  date: string;
  read: boolean;
  severity: 'info' | 'warning' | 'success' | 'alert';
  linkTab?: 'dashboard' | 'leads' | 'clients' | 'projects' | 'services' | 'finance' | 'proposals' | 'meetings' | 'settings';
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  module: 'Leads' | 'Clients' | 'Projects' | 'Invoices' | 'Expenses' | 'Payments' | 'Proposals' | 'Settings';
  details: string;
  amount?: number;
  currency?: CurrencyCode;
}

export interface CompanySettings {
  companyName: string;
  legalName: string;
  brandTagline: string;
  registeredAddress: string;
  city: string;
  country: string;
  contactEmail: string;
  contactPhone: string;
  websiteUrl: string;
  gstNumber: string;
  panNumber: string;
  defaultCurrency: CurrencyCode;
  financialYearStart: string;
  financialYearEnd: string;
  invoicePrefix: string;
  defaultTaxRate: number;
  defaultPaymentTerms: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfscCode: string;
  bankSwiftBic: string;
  bankBeneficiary: string;
  bankBranch: string;
  notifyOnNewLead: boolean;
  notifyOnMeetingBooked: boolean;
  notifyOnInvoiceDue: boolean;
  notifyOnPaymentReceived: boolean;
  notifyOnProposalExpiry: boolean;
  isSetupWizardCompleted: boolean;
}
