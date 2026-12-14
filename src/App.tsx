import React, { useState, useEffect } from 'react';
import { PageId } from './types';
import { useCrm } from './context/CrmContext';
import { useAuth } from './context/AuthContext';
import { navigateToPath } from './lib/api';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { BrandIntroSection } from './components/BrandIntroSection';
import { PillarsSection } from './components/PillarsSection';
import { PerspectiveSection } from './components/PerspectiveSection';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { MethodSection } from './components/MethodSection';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { PricingPreviewSection } from './components/PricingPreviewSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { CredentialsSection } from './components/CredentialsSection';

// Public views
import { PricingView } from './views/PricingView';
import { AboutView } from './views/AboutView';
import { CapabilitiesView } from './views/CapabilitiesView';
import { IndustriesView } from './views/IndustriesView';
import { ApproachView } from './views/ApproachView';
import { InsightsView } from './views/InsightsView';
import { ContactView } from './views/ContactView';
import { ServicesView } from './views/ServicesView';
import { PortfolioView } from './views/PortfolioView';
import { BookConsultationView } from './views/BookConsultationView';

// Separated Portals
import { ClientLoginView } from './views/ClientLoginView';
import { AdminLoginView } from './views/AdminLoginView';
import { ClientPortalView } from './views/client/ClientPortalView';

// Modals
import { ContactModal } from './components/ContactModal';
import { BrandGuidelinesModal } from './components/BrandGuidelinesModal';
import { TermsPrivacyModal } from './components/TermsPrivacyModal';

// Admin components
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboardOverview } from './components/admin/AdminDashboardOverview';
import { ActivityLogView } from './components/admin/ActivityLogView';
import { LeadManagementView } from './components/admin/LeadManagementView';
import { ClientManagementView } from './components/admin/ClientManagementView';
import { QuotationsAdminView } from './components/admin/QuotationsAdminView';
import { OrdersManagementView } from './components/admin/OrdersManagementView';
import { CatalogManagementView } from './components/admin/CatalogManagementView';
import { ProjectManagementView } from './components/admin/ProjectManagementView';
import { ProposalBuilderView } from './components/admin/ProposalBuilderView';
import { FinanceManagementView } from './components/admin/FinanceManagementView';
import { ServicesCatalogView } from './components/admin/ServicesCatalogView';
import { MeetingsManagerView } from './components/admin/MeetingsManagerView';
import { TeamUsersView } from './components/admin/TeamUsersView';
import { EmailCenterView } from './components/admin/EmailCenterView';
import { AdminSettingsView } from './components/admin/AdminSettingsView';
import { ShieldAlert } from 'lucide-react';

function AppContent() {
  const { adminTab } = useCrm();
  const { loading: authLoading, isStaff, isClient } = useAuth();

  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/'
  );
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [contactPrefillNote, setContactPrefillNote] = useState<string>('');
  const [brandGuidelinesOpen, setBrandGuidelinesOpen] = useState(false);
  const [termsPrivacyOpen, setTermsPrivacyOpen] = useState(false);
  const [termsPrivacyTab, setTermsPrivacyTab] = useState<'privacy' | 'terms'>('privacy');

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Redirect unauthenticated visitors requesting /admin/dashboard cleanly to /admin/login
  useEffect(() => {
    if (authLoading) return;
    if (pathname.startsWith('/admin') && pathname !== '/admin/login' && !isStaff && !isClient) {
      navigateToPath('/admin/login');
    }
    if (pathname.startsWith('/client') && pathname !== '/client/login' && !isClient) {
      navigateToPath('/client/login');
    }
  }, [authLoading, pathname, isStaff, isClient]);

  // Sync hash routing on public pages
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '') as PageId;
      const validPages: PageId[] = [
        'home',
        'about',
        'services',
        'capabilities',
        'pricing',
        'industries',
        'portfolio',
        'approach',
        'insights',
        'booking',
        'contact',
      ];
      if (validPages.includes(hash)) {
        setCurrentPage(hash);
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleNavigate = (page: PageId) => {
    if (page === 'privacy' || page === 'terms') {
      setTermsPrivacyTab(page);
      setTermsPrivacyOpen(true);
      return;
    }

    if (pathname !== '/') {
      navigateToPath('/');
    }
    setCurrentPage(page);
    window.location.hash = page === 'home' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenContact = (prefillNote?: string) => {
    setContactPrefillNote(prefillNote || '');
    setContactModalOpen(true);
  };

  const handleOpenPrivacy = () => {
    setTermsPrivacyTab('privacy');
    setTermsPrivacyOpen(true);
  };

  const handleOpenTerms = () => {
    setTermsPrivacyTab('terms');
    setTermsPrivacyOpen(true);
  };

  // --- DEDICATED CLIENT AUTH & PORTAL ROUTES ---
  if (pathname === '/client/login') {
    if (!authLoading && isClient) {
      return <ClientPortalView initialPath="/client/dashboard" />;
    }
    return <ClientLoginView />;
  }

  if (
    pathname === '/client/dashboard' ||
    pathname === '/client/services' ||
    pathname === '/client/checkout' ||
    pathname.startsWith('/client/')
  ) {
    if (authLoading) {
      return (
        <div className="min-h-screen bg-[#08090C] text-slate-300 flex items-center justify-center text-xs font-mono">
          Verifying Client Session...
        </div>
      );
    }
    if (!isClient) {
      return <ClientLoginView />;
    }
    return <ClientPortalView initialPath={pathname} />;
  }

  // --- DEDICATED SUPER ADMIN AUTH & PORTAL ROUTES ---
  if (pathname === '/admin/login') {
    if (!authLoading && isStaff) {
      return (
        <AdminLayout>
          {adminTab === 'dashboard' && <AdminDashboardOverview />}
          {adminTab === 'leads' && <LeadManagementView />}
          {adminTab === 'clients' && <ClientManagementView />}
          {adminTab === 'quotations' && <QuotationsAdminView />}
          {adminTab === 'orders' && <OrdersManagementView />}
          {adminTab === 'catalog' && <CatalogManagementView />}
          {adminTab === 'projects' && <ProjectManagementView />}
          {adminTab === 'proposals' && <ProposalBuilderView />}
          {adminTab === 'finance' && <FinanceManagementView />}
          {adminTab === 'services' && <ServicesCatalogView />}
          {adminTab === 'meetings' && <MeetingsManagerView />}
          {adminTab === 'reports' && <FinanceManagementView />}
          {adminTab === 'team' && <TeamUsersView />}
          {adminTab === 'emails' && <EmailCenterView />}
          {adminTab === 'activity' && <ActivityLogView />}
          {adminTab === 'settings' && <AdminSettingsView />}
        </AdminLayout>
      );
    }
    return <AdminLoginView />;
  }

  if (pathname === '/admin/dashboard' || pathname.startsWith('/admin/')) {
    if (authLoading) {
      return (
        <div className="min-h-screen bg-[#08090C] text-slate-300 flex items-center justify-center text-xs font-mono">
          Verifying Executive Credentials...
        </div>
      );
    }
    if (isClient && !isStaff) {
      return (
        <div className="min-h-screen bg-[#08090C] text-[#F3F5F8] flex items-center justify-center p-6">
          <div className="bg-[#171A20] border border-rose-800/60 rounded-xl max-w-md w-full p-8 text-center space-y-4">
            <ShieldAlert size={36} className="text-rose-400 mx-auto" />
            <div className="font-mono text-xs uppercase text-rose-400">403 · Access Restricted</div>
            <h1 className="text-xl font-bold text-white">Client Accounts Cannot Access Admin Routes</h1>
            <p className="text-xs text-slate-400">
              Your authenticated session is scoped exclusively to your Client Portal.
            </p>
            <button
              onClick={() => navigateToPath('/client/dashboard')}
              className="px-5 py-2.5 bg-[#C7A45A] text-[#08090C] text-xs font-bold uppercase tracking-wider rounded-lg cursor-pointer"
            >
              Return to Client Portal
            </button>
          </div>
        </div>
      );
    }
    if (!isStaff) {
      return <AdminLoginView />;
    }
    return (
      <AdminLayout>
        {adminTab === 'dashboard' && <AdminDashboardOverview />}
        {adminTab === 'leads' && <LeadManagementView />}
        {adminTab === 'clients' && <ClientManagementView />}
        {adminTab === 'quotations' && <QuotationsAdminView />}
        {adminTab === 'orders' && <OrdersManagementView />}
        {adminTab === 'catalog' && <CatalogManagementView />}
        {adminTab === 'projects' && <ProjectManagementView />}
        {adminTab === 'proposals' && <ProposalBuilderView />}
        {adminTab === 'finance' && <FinanceManagementView />}
        {adminTab === 'services' && <ServicesCatalogView />}
        {adminTab === 'meetings' && <MeetingsManagerView />}
        {adminTab === 'reports' && <FinanceManagementView />}
        {adminTab === 'team' && <TeamUsersView />}
        {adminTab === 'emails' && <EmailCenterView />}
          {adminTab === 'activity' && <ActivityLogView />}
        {adminTab === 'settings' && <AdminSettingsView />}
      </AdminLayout>
    );
  }

  // --- PUBLIC CORPORATE WEBSITE ---
  return (
    <div className="min-h-screen bg-[#08090C] text-[#F3F5F8] flex flex-col font-sans selection:bg-[#C7A45A]/30 selection:text-[#C7A45A]">
      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenContact={() => handleOpenContact()}
        onOpenClientLogin={() => navigateToPath('/client/login')}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <>
            <HeroSection
              onNavigate={handleNavigate}
              onOpenContact={() => handleOpenContact()}
            />
            <BrandIntroSection onNavigate={handleNavigate} />
            <PillarsSection onNavigate={handleNavigate} />
            <PerspectiveSection onNavigate={handleNavigate} />
            <CapabilitiesSection
              onNavigate={handleNavigate}
              onOpenContact={() => handleOpenContact()}
            />
            <MethodSection onNavigate={handleNavigate} />
            <CredentialsSection />
            <CaseStudiesSection />
            <PricingPreviewSection
              onNavigate={handleNavigate}
              onOpenContact={handleOpenContact}
            />
            <FinalCtaSection onOpenContact={() => handleOpenContact()} />
          </>
        )}

        {currentPage === 'about' && (
          <AboutView
            onNavigate={handleNavigate}
            onOpenContact={() => handleOpenContact()}
          />
        )}

        {currentPage === 'services' && (
          <ServicesView
            onNavigate={handleNavigate}
            onOpenContact={handleOpenContact}
          />
        )}

        {currentPage === 'capabilities' && (
          <CapabilitiesView
            onNavigate={handleNavigate}
            onOpenContact={() => handleOpenContact()}
          />
        )}

        {currentPage === 'pricing' && (
          <PricingView
            onNavigate={handleNavigate}
            onOpenContact={handleOpenContact}
          />
        )}

        {currentPage === 'industries' && (
          <IndustriesView
            onNavigate={handleNavigate}
            onOpenContact={() => handleOpenContact()}
          />
        )}

        {currentPage === 'portfolio' && (
          <PortfolioView
            onNavigate={handleNavigate}
            onOpenContact={handleOpenContact}
          />
        )}

        {currentPage === 'booking' && (
          <BookConsultationView
            onNavigate={handleNavigate}
            onOpenContact={handleOpenContact}
          />
        )}

        {currentPage === 'approach' && (
          <ApproachView
            onNavigate={handleNavigate}
            onOpenContact={() => handleOpenContact()}
          />
        )}

        {currentPage === 'insights' && (
          <InsightsView
            onNavigate={handleNavigate}
            onOpenContact={() => handleOpenContact()}
          />
        )}

        {currentPage === 'contact' && (
          <ContactView onNavigate={handleNavigate} />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenBrandGuidelines={() => setBrandGuidelinesOpen(true)}
        onOpenContact={() => handleOpenContact()}
        onOpenPrivacy={handleOpenPrivacy}
        onOpenTerms={handleOpenTerms}
        onOpenClientLogin={() => navigateToPath('/client/login')}
      />

      <ContactModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        initialDescription={contactPrefillNote}
      />

      <BrandGuidelinesModal
        isOpen={brandGuidelinesOpen}
        onClose={() => setBrandGuidelinesOpen(false)}
      />

      <TermsPrivacyModal
        isOpen={termsPrivacyOpen}
        onClose={() => setTermsPrivacyOpen(false)}
        initialTab={termsPrivacyTab}
      />
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
