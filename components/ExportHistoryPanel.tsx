'use client';

import React, { useState, useEffect } from 'react';
import { ExportHistory } from '@/types/export';
import { getExportHistory, getCloudProviderInfo } from '@/lib/cloudExport';
import { formatDate } from '@/lib/utils';

export const ExportHistoryPanel: React.FC = () => {
  const [history, setHistory] = useState<ExportHistory[]>([]);

  useEffect(() => {
    setHistory(getExportHistory());
  }, []);

  if (history.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📭</div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Export History</h3>
        <p className="text-gray-600">
          Your export history will appear here once you start exporting data.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Recent Exports</h3>
        <span className="text-sm text-gray-600">{history.length} total</span>
      </div>

      <div className="space-y-3">
        {history.map((item) => {
          const providerInfo =
            item.destination !== 'local'
              ? getCloudProviderInfo(item.destination)
              : { name: 'Local Download', icon: '💾', color: 'bg-gray-500' };

          return (
            <div
              key={item.id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div
                    className={`w-10 h-10 ${providerInfo.color} rounded-lg flex items-center justify-center text-xl`}
                  >
                    {providerInfo.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-gray-900">
                        {providerInfo.name}
                      </h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          item.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : item.status === 'failed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                      <span>{formatDate(item.timestamp)}</span>
                      <span>•</span>
                      <span>{item.format.toUpperCase()}</span>
                      <span>•</span>
                      <span>{item.recordCount} records</span>
                      {item.fileSize && (
                        <>
                          <span>•</span>
                          <span>{item.fileSize}</span>
                        </>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      Template: <span className="font-medium">{item.template}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.shareLink && (
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                        />
                      </svg>
                    </button>
                  )}
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
