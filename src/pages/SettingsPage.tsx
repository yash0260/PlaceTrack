import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Download, Moon, RotateCcw, Sun, X } from 'lucide-react';
import { Button, Card, Input, Select } from '@/components/ui/Primitives';
import { exportApplicationsToCSV } from '@/lib/csvExport';
import { track } from '@/lib/telemetry';
import { useAppStore } from '@/store/useAppStore';

export function SettingsPage() {
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);
  const applications = useAppStore((s) => s.applications);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const pushToast = useAppStore((s) => s.pushToast);
  const simulateLoading = useAppStore((s) => s.simulateLoading);
  const setSimulateLoading = useAppStore((s) => s.setSimulateLoading);
  const simulateError = useAppStore((s) => s.simulateError);
  const setSimulateError = useAppStore((s) => s.setSimulateError);

  const [newRole, setNewRole] = useState('');

  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRole.trim()) return;
    if (profile.targetRoles.includes(newRole.trim())) return;
    updateProfile({ targetRoles: [...profile.targetRoles, newRole.trim()] });
    setNewRole('');
  };

  const handleExportCSV = () => {
    exportApplicationsToCSV(applications);
    track('csv_exported', { count: applications.length });
    pushToast({
      title: 'CSV exported',
      description: `Downloaded ${applications.length} applications.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-[var(--text)]">Settings</h1>
        <p className="text-[13px] text-[var(--text-secondary)]">
          Manage your student profile, target roles, notification cadence, theme, and data exports.
        </p>
      </div>

      {/* Profile */}
      <Card className="p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text)]">Student Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="set-name" className="text-[12px] font-medium text-[var(--text-secondary)]">
              Full Name
            </label>
            <Input
              id="set-name"
              value={profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="set-email" className="text-[12px] font-medium text-[var(--text-secondary)]">
              University Email
            </label>
            <Input
              id="set-email"
              value={profile.email}
              onChange={(e) => updateProfile({ email: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="set-uni" className="text-[12px] font-medium text-[var(--text-secondary)]">
              University & Degree
            </label>
            <Input
              id="set-uni"
              value={profile.university}
              onChange={(e) => updateProfile({ university: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="set-goal" className="text-[12px] font-medium text-[var(--text-secondary)]">
              Weekly Application Goal
            </label>
            <Input
              id="set-goal"
              type="number"
              min={1}
              max={30}
              value={profile.weeklyGoal}
              onChange={(e) => updateProfile({ weeklyGoal: Math.max(1, Number(e.target.value) || 5) })}
            />
          </div>
        </div>
      </Card>

      {/* Target Roles */}
      <Card className="p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text)]">Target Roles</h2>
        <div className="flex flex-wrap gap-2">
          {profile.targetRoles.map((role) => (
            <span
              key={role}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] px-3 py-1 text-[12px] font-medium"
            >
              {role}
              <button
                type="button"
                aria-label={`Remove ${role}`}
                onClick={() =>
                  updateProfile({
                    targetRoles: profile.targetRoles.filter((r) => r !== role),
                  })
                }
                className="hover:opacity-70"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <form onSubmit={handleAddRole} className="flex gap-2 max-w-md">
          <Input
            placeholder="Add target role (e.g. Data Analyst Intern)"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
          />
          <Button type="submit" variant="outline" size="sm">
            Add
          </Button>
        </form>
      </Card>

      {/* Theme & Notifications */}
      <Card className="p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text)]">Appearance & Notifications</h2>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[13px] font-medium text-[var(--text)]">Theme</div>
            <div className="text-[12px] text-[var(--text-secondary)]">
              Uses semantic CSS variables across all charts and cards.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={theme === 'light' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTheme('light')}
            >
              <Sun className="h-3.5 w-3.5" />
              Light
            </Button>
            <Button
              variant={theme === 'dark' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTheme('dark')}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--border)]">
          <div>
            <div className="text-[13px] font-medium text-[var(--text)]">Weekly Digest Day</div>
            <div className="text-[12px] text-[var(--text-secondary)]">
              Summary of 72h deadlines and pending follow-ups.
            </div>
          </div>
          <Select
            aria-label="Digest day"
            value={profile.digestDay}
            onChange={(e) => updateProfile({ digestDay: e.target.value as 'Sunday' | 'Monday' })}
          >
            <option value="Sunday">Sunday</option>
            <option value="Monday">Monday</option>
          </Select>
        </div>
      </Card>

      {/* Data Export & Demo Controls */}
      <Card className="p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text)]">Data Export & Demo Controls</h2>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="h-3.5 w-3.5" />
            Export Applications CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/onboarding')}>
            <Compass className="h-3.5 w-3.5" />
            Replay 3-Step Onboarding
          </Button>
          <Button variant="outline" size="sm" onClick={resetDemoData}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Seeded Demo Data
          </Button>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-[var(--text-secondary)] mr-2">
            UI State QA Toggles:
          </span>
          <Button
            variant={simulateLoading ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSimulateLoading(!simulateLoading)}
          >
            {simulateLoading ? 'Loading State: ON' : 'Preview Loading Skeletons'}
          </Button>
          <Button
            variant={simulateError ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSimulateError(!simulateError)}
          >
            {simulateError ? 'Error State: ON' : 'Preview Error State'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
