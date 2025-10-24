'use client';

import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Expense } from '@/types/expense';
import {
  ExportFormat,
  ExportTemplate,
  CloudProvider,
} from '@/types/export';
import {
  getTemplateConfig,
  simulateCloudExport,
  getCloudProviderInfo,
} from '@/lib/cloudExport';
import { ExportHistoryPanel } from './ExportHistoryPanel';
import { ShareLinkPanel } from './ShareLinkPanel';
import { AutoBackupPanel } from './AutoBackupPanel';
import { CloudConnectionsPanel } from './CloudConnectionsPanel';

interface CloudExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type Tab = 'export' | 'history' | 'share' | 'autobackup' | 'connections';

export const CloudExportModal: React.FC<CloudExportModalProps> = ({
  isOpen,
  onClose,
  expenses,
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('export');
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate>('standard');
  const [selectedProvider, setSelectedProvider] = useState<CloudProvider>('google-drive');
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const templates: ExportTemplate[] = [
    'standard',
    'tax-report',
    'monthly-summary',
    'category-analysis',
    'yearly-overview',
  ];

  const formats: ExportFormat[] = ['csv', 'json', 'pdf', 'excel'];

  const providers: CloudProvider[] = [
    'google-drive',
    'dropbox',
    'onedrive',
    'google-sheets',
    'email',
  ];

  const handleExport = async () => {
    setIsExporting(true);
    setExportProgress(0);
    setShowSuccess(false);

    try {
      await simulateCloudExport(
        expenses,
        selectedProvider,
        selectedFormat,
        selectedTemplate,
        setExportProgress
      );
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setActiveTab('history');
      }, 2000);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const tabs = [
    { id: 'export' as Tab, label: 'Export', icon: '🚀' },
    { id: 'history' as Tab, label: 'History', icon: '📜' },
    { id: 'share' as Tab, label: 'Share', icon: '🔗' },
    { id: 'autobackup' as Tab, label: 'Auto Backup', icon: '⏰' },
    { id: 'connections' as Tab, label: 'Connections', icon: '🔌' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cloud Export & Sync"
      size="large"
    >
      <div className="flex flex-col h-[600px]">
        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'export' && (
            <div className="space-y-6">
              {/* Success Message */}
              {showSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                  <span className="text-2xl">✅</span>
                  <div>
                    <p className="font-semibold text-green-900">Export Successful!</p>
                    <p className="text-sm text-green-700">
                      Your data has been exported to {getCloudProviderInfo(selectedProvider).name}
                    </p>
                  </div>
                </div>
              )}

              {/* Export Template Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Export Template
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {templates.map((template) => {
                    const config = getTemplateConfig(template);
                    return (
                      <button
                        key={template}
                        onClick={() => setSelectedTemplate(template)}
                        className={`text-left p-4 rounded-lg border-2 transition-all ${
                          selectedTemplate === template
                            ? 'border-blue-600 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">{config.icon}</span>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{config.name}</h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {config.description}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Format Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Export Format
                </label>
                <div className="flex gap-2">
                  {formats.map((format) => (
                    <button
                      key={format}
                      onClick={() => setSelectedFormat(format)}
                      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                        selectedFormat === format
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {format.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cloud Provider Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Export Destination
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {providers.map((provider) => {
                    const info = getCloudProviderInfo(provider);
                    return (
                      <button
                        key={provider}
                        onClick={() => setSelectedProvider(provider)}
                        className={`flex items-center gap-3 p-4 rounded-lg border-2 transition-all ${
                          selectedProvider === provider
                            ? 'border-blue-600 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <span className="text-2xl">{info.icon}</span>
                        <div className="flex-1 text-left">
                          <h4 className="font-semibold text-gray-900">{info.name}</h4>
                          <p className="text-xs text-gray-600">{info.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Export Progress */}
              {isExporting && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">
                      Exporting to {getCloudProviderInfo(selectedProvider).name}...
                    </span>
                    <span className="text-sm font-semibold text-blue-600">
                      {exportProgress}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Export Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleExport}
                  disabled={isExporting || expenses.length === 0}
                  className="flex-1"
                >
                  {isExporting ? 'Exporting...' : `Export ${expenses.length} Expenses`}
                </Button>
                <Button variant="secondary" onClick={onClose} disabled={isExporting}>
                  Cancel
                </Button>
              </div>

              {/* Info Banner */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <span className="font-semibold">💡 Pro Tip:</span> Set up Auto Backup to
                  automatically sync your expenses to the cloud on a schedule!
                </p>
              </div>
            </div>
          )}

          {activeTab === 'history' && <ExportHistoryPanel />}
          {activeTab === 'share' && <ShareLinkPanel expenses={expenses} />}
          {activeTab === 'autobackup' && <AutoBackupPanel />}
          {activeTab === 'connections' && <CloudConnectionsPanel />}
        </div>
      </div>
    </Modal>
  );
};
