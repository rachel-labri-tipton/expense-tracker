'use client';

import React, { useState } from 'react';
import { Button } from './ui/Button';
import { CloudProvider, CloudConnection } from '@/types/export';
import { getCloudProviderInfo } from '@/lib/cloudExport';

export const CloudConnectionsPanel: React.FC = () => {
  const [connections, setConnections] = useState<CloudConnection[]>([
    {
      provider: 'google-drive',
      connected: true,
      email: 'user@gmail.com',
      lastSync: new Date().toISOString(),
    },
    { provider: 'dropbox', connected: false },
    { provider: 'onedrive', connected: false },
    { provider: 'google-sheets', connected: true, email: 'user@gmail.com' },
    { provider: 'email', connected: true, email: 'user@gmail.com' },
  ]);

  const [syncing, setSyncing] = useState<CloudProvider | null>(null);

  const handleConnect = async (provider: CloudProvider) => {
    setSyncing(provider);
    // Simulate connection process
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setConnections((prev) =>
      prev.map((conn) =>
        conn.provider === provider
          ? {
              ...conn,
              connected: true,
              email: 'user@example.com',
              lastSync: new Date().toISOString(),
            }
          : conn
      )
    );
    setSyncing(null);
  };

  const handleDisconnect = (provider: CloudProvider) => {
    setConnections((prev) =>
      prev.map((conn) =>
        conn.provider === provider
          ? { ...conn, connected: false, email: undefined, lastSync: undefined }
          : conn
      )
    );
  };

  const handleSync = async (provider: CloudProvider) => {
    setSyncing(provider);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setConnections((prev) =>
      prev.map((conn) =>
        conn.provider === provider
          ? { ...conn, lastSync: new Date().toISOString() }
          : conn
      )
    );
    setSyncing(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <span className="text-3xl">🔌</span>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Cloud Connections</h3>
            <p className="text-sm text-gray-700">
              Connect your favorite cloud services to seamlessly export and sync your
              expense data across all your platforms.
            </p>
          </div>
        </div>
      </div>

      {/* Connection Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs font-medium text-gray-600 uppercase mb-1">
            Connected Services
          </p>
          <p className="text-2xl font-bold text-green-600">
            {connections.filter((c) => c.connected).length}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs font-medium text-gray-600 uppercase mb-1">
            Available Services
          </p>
          <p className="text-2xl font-bold text-gray-900">{connections.length}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs font-medium text-gray-600 uppercase mb-1">Last Synced</p>
          <p className="text-2xl font-bold text-blue-600">Just now</p>
        </div>
      </div>

      {/* Connections List */}
      <div className="space-y-3">
        {connections.map((connection) => {
          const info = getCloudProviderInfo(connection.provider);
          const isSyncing = syncing === connection.provider;

          return (
            <div
              key={connection.provider}
              className="bg-white border-2 border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  {/* Provider Icon */}
                  <div
                    className={`w-14 h-14 ${info.color} rounded-xl flex items-center justify-center text-2xl`}
                  >
                    {info.icon}
                  </div>

                  {/* Provider Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-900">{info.name}</h4>
                      {connection.connected && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                          Connected
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{info.description}</p>
                    {connection.connected && connection.email && (
                      <p className="text-xs text-gray-500 mt-1">
                        {connection.email}
                        {connection.lastSync && (
                          <span className="ml-2">
                            • Last synced:{' '}
                            {new Date(connection.lastSync).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {connection.connected ? (
                    <>
                      <Button
                        onClick={() => handleSync(connection.provider)}
                        disabled={isSyncing}
                        variant="secondary"
                        size="sm"
                      >
                        {isSyncing ? (
                          <span className="flex items-center gap-2">
                            <span className="animate-spin">⟳</span>
                            Syncing...
                          </span>
                        ) : (
                          'Sync Now'
                        )}
                      </Button>
                      <Button
                        onClick={() => handleDisconnect(connection.provider)}
                        variant="secondary"
                        size="sm"
                      >
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={() => handleConnect(connection.provider)}
                      disabled={isSyncing}
                      size="sm"
                    >
                      {isSyncing ? (
                        <span className="flex items-center gap-2">
                          <span className="animate-spin">⟳</span>
                          Connecting...
                        </span>
                      ) : (
                        'Connect'
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Help Section */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h5 className="text-sm font-semibold text-gray-900 mb-2">
          Why Connect Cloud Services?
        </h5>
        <ul className="space-y-1 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">✓</span>
            <span>Automatic backups to prevent data loss</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">✓</span>
            <span>Access your expenses from any device</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">✓</span>
            <span>Share reports with accountants and team members</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">✓</span>
            <span>Live spreadsheet integration for advanced analysis</span>
          </li>
        </ul>
      </div>

      {/* Security Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900">
          <span className="font-semibold">🔒 Security:</span> All connections use OAuth 2.0
          authentication. We never store your passwords and you can revoke access at any
          time.
        </p>
      </div>
    </div>
  );
};
