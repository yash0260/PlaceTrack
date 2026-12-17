import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from '@/components/layout/AppShell';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { MatchPage } from '@/pages/MatchPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { PrepPage } from '@/pages/PrepPage';
import { ProductMetricsPage } from '@/pages/ProductMetricsPage';
import { ProductPage } from '@/pages/ProductPage';
import { RemindersPage } from '@/pages/RemindersPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { TrackerPage } from '@/pages/TrackerPage';

export function App() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/tracker" element={<TrackerPage searchQuery={searchQuery} />} />
            <Route path="/match" element={<MatchPage />} />
            <Route path="/prep" element={<PrepPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/reminders" element={<RemindersPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/product" element={<ProductPage />} />
            <Route path="/product/metrics" element={<ProductMetricsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
