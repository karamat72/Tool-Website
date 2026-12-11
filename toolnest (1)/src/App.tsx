/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthRequiredModal } from './components/layout/AuthRequiredModal';
import { CookieSettingsModal } from './components/layout/CookieSettingsModal';
import { HomePage } from './pages/Home/HomePage';
import { AllToolsPage } from './pages/Tools/AllToolsPage';
import { FeaturedCollectionPage } from './pages/Tools/FeaturedCollectionPage';
import { ToolDetailPage } from './pages/Tools/ToolDetailPage';
import { SearchResultsPage } from './pages/Search/SearchResultsPage';
import { CategoriesOverviewPage } from './pages/Categories/CategoriesOverviewPage';
import { CategoryDetailPage } from './pages/Categories/CategoryDetailPage';
import { LoginPage } from './pages/Auth/LoginPage';
import { SignUpPage } from './pages/Auth/SignUpPage';
import { ForgotPasswordPage } from './pages/Auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/Auth/ResetPasswordPage';
import { VerifyEmailPage } from './pages/Auth/VerifyEmailPage';
import { AccountDashboardPage } from './pages/Account/AccountDashboardPage';
import { AccountFavoritesPage } from './pages/Account/AccountFavoritesPage';
import { AccountHistoryPage } from './pages/Account/AccountHistoryPage';
import { AccountSettingsPage } from './pages/Account/AccountSettingsPage';
import { AboutPage } from './pages/About/AboutPage';
import { ContactPage } from './pages/Contact/ContactPage';
import { LegalPage } from './pages/Legal/LegalPage';

const ScrollToTop: React.FC = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, search]);
  return null;
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AuthRequiredModal />
        <CookieSettingsModal />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tools" element={<AllToolsPage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/categories" element={<CategoriesOverviewPage />} />
          <Route path="/category/:slug" element={<CategoryDetailPage />} />
          <Route path="/tool/:toolId" element={<ToolDetailPage />} />
          <Route path="/featured" element={<FeaturedCollectionPage mode="featured" />} />
          <Route path="/new-tools" element={<FeaturedCollectionPage mode="new" />} />
          <Route path="/popular-tools" element={<FeaturedCollectionPage mode="popular" />} />

          {/* Authentication */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />

          {/* User Account Portal */}
          <Route path="/account" element={<AccountDashboardPage />} />
          <Route path="/account/favorites" element={<AccountFavoritesPage />} />
          <Route path="/account/history" element={<AccountHistoryPage />} />
          <Route path="/account/settings" element={<AccountSettingsPage />} />

          {/* Company & Legal */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<LegalPage doc="privacy" />} />
          <Route path="/terms" element={<LegalPage doc="terms" />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
