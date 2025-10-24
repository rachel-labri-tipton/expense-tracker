'use client';

import React, { useState } from 'react';
import {
  ExportSchedule,
  ExportFormat,
  ExportTemplate,
  CloudProvider,
} from '@/types/export';
import { getTemplateConfig, getCloudProviderInfo } from '@/lib/cloudExport';

export const AutoBackupPanel: React.FC = () => {
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(false);
  const [schedule, setSchedule] = useState<ExportSchedule>('weekly');
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [template, setTemplate] = useState<ExportTemplate>('standard');
  const [provider, setProvider] = useState<CloudProvider>('google-drive');
  const [lastBackup, setLastBackup] = useState<Date | null>(null);
  const [nextBackup, setNextBackup] = useState<Date | null>(null);

  const handleEnableAutoBackup = () => {
    setAutoBackupEnabled(true);
    setLastBackup(new Date());
    const next = new Date();
    if (schedule === 'daily') next.setDate(next.getDate() + 1);
    else if (schedule === 'weekly') next.setDate(next.getDate() + 7);
    else if (schedule === 'monthly') next.setMonth(next.getMonth() + 1);
    setNextBackup(next);
  };

  const scheduleOptions = [
    { value: 'daily', label: 'Daily', icon: '☀️' },
    { value: 'weekly', label: 'Weekly', icon: '📅' },
    { value: 'monthly', label: 'Monthly', icon: '🗓️' },
  ];

  const providerInfo = getCloudProviderInfo(provider);
  const templateConfig = getTemplateConfig(template);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <span className="text-3xl">⏰</span>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Automatic Backups</h3>
            <p className="text-sm text-gray-700">
              Never lose your data! Set up automatic backups to sync your expenses to the
              cloud on a regular schedule.
            </p>
          </div>
        </div>
      </div>

      {/* Enable/Disable Toggle */}
      <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">Auto Backup Status</h4>
            <p className="text-sm text-gray-600">
              {autoBackupEnabled
                ? 'Your expenses are being automatically backed up'
                : 'Enable automatic backups to protect your data'}
            </p>
          </div>
          <button
            onClick={() => {
              if (autoBackupEnabled) {
                setAutoBackupEnabled(false);
                setLastBackup(null);
                setNextBackup(null);
              } else {
                handleEnableAutoBackup();
              }
            }}
            className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
              autoBackupEnabled ? 'bg-green-600' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                autoBackupEnabled ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {autoBackupEnabled && (
        <>
          {/* Backup Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">✅</span>
                <p className="text-xs font-medium text-green-600 uppercase">Last Backup</p>
              </div>
              <p className="text-lg font-semibold text-green-900">
                {lastBackup?.toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">⏰</span>
                <p className="text-xs font-medium text-blue-600 uppercase">Next Backup</p>
              </div>
              <p className="text-lg font-semibold text-blue-900">
                {nextBackup?.toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        </>
      )}

      {/* Backup Configuration */}
      <div className="space-y-4">
        <h4 className="font-semibold text-gray-900">Backup Configuration</h4>

        {/* Schedule Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Backup Frequency
          </label>
          <div className="grid grid-cols-3 gap-2">
            {scheduleOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSchedule(option.value as ExportSchedule)}
                disabled={!autoBackupEnabled}
                className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                  schedule === option.value
                    ? 'border-blue-600 bg-blue-50 text-blue-600'
                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                } ${!autoBackupEnabled && 'opacity-50 cursor-not-allowed'}`}
              >
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xl">{option.icon}</span>
                  <span>{option.label}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Format Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Export Format
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as ExportFormat)}
            disabled={!autoBackupEnabled}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50"
          >
            <option value="csv">CSV</option>
            <option value="json">JSON</option>
            <option value="pdf">PDF</option>
            <option value="excel">Excel</option>
          </select>
        </div>

        {/* Template Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Export Template
          </label>
          <select
            value={template}
            onChange={(e) => setTemplate(e.target.value as ExportTemplate)}
            disabled={!autoBackupEnabled}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50"
          >
            <option value="standard">Standard Export</option>
            <option value="tax-report">Tax Report</option>
            <option value="monthly-summary">Monthly Summary</option>
            <option value="category-analysis">Category Analysis</option>
            <option value="yearly-overview">Yearly Overview</option>
          </select>
        </div>

        {/* Provider Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Backup Destination
          </label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as CloudProvider)}
            disabled={!autoBackupEnabled}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50"
          >
            <option value="google-drive">📁 Google Drive</option>
            <option value="dropbox">📦 Dropbox</option>
            <option value="onedrive">☁️ OneDrive</option>
            <option value="google-sheets">📊 Google Sheets</option>
            <option value="email">✉️ Email</option>
          </select>
        </div>
      </div>

      {/* Current Config Summary */}
      {autoBackupEnabled && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h5 className="text-sm font-semibold text-gray-900 mb-3">
            Active Backup Configuration
          </h5>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Frequency:</span>
              <span className="font-medium text-gray-900 capitalize">{schedule}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Format:</span>
              <span className="font-medium text-gray-900">{format.toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Template:</span>
              <span className="font-medium text-gray-900">{templateConfig.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Destination:</span>
              <span className="font-medium text-gray-900">{providerInfo.name}</span>
            </div>
          </div>
        </div>
      )}

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900">
          <span className="font-semibold">💡 Pro Tip:</span> Automatic backups run in the
          background and won&apos;t interrupt your work. You&apos;ll receive a notification when each
          backup completes.
        </p>
      </div>
    </div>
  );
};
