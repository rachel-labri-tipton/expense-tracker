'use client';

import React, { useState } from 'react';
import { Button } from './ui/Button';
import { Expense } from '@/types/expense';
import { generateShareableLink, generateQRCode } from '@/lib/cloudExport';
import { ShareableLink } from '@/types/export';

interface ShareLinkPanelProps {
  expenses: Expense[];
}

export const ShareLinkPanel: React.FC<ShareLinkPanelProps> = ({ expenses }) => {
  const [shareLink, setShareLink] = useState<ShareableLink | null>(null);
  const [qrCode, setQrCode] = useState<string>('');
  const [expiryDays, setExpiryDays] = useState(7);
  const [requirePassword, setRequirePassword] = useState(false);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerateLink = async () => {
    const link = generateShareableLink(expenses, expiryDays);
    if (requirePassword && password) {
      link.password = password;
    }
    setShareLink(link);

    const qr = await generateQRCode(link.url);
    setQrCode(qr);
  };

  const handleCopyLink = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadQR = () => {
    if (!qrCode) return;

    const link = document.createElement('a');
    link.href = qrCode;
    link.download = 'expense-report-qr.svg';
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <span className="text-3xl">🔗</span>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Share Your Expense Report</h3>
            <p className="text-sm text-gray-700">
              Generate a secure, time-limited link to share your expense data with others.
              Perfect for accountants, tax advisors, or team collaboration.
            </p>
          </div>
        </div>
      </div>

      {!shareLink ? (
        <div className="space-y-4">
          {/* Expiry Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Link Expiry
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 7, 30, 90].map((days) => (
                <button
                  key={days}
                  onClick={() => setExpiryDays(days)}
                  className={`py-2 px-4 rounded-lg border-2 text-sm font-medium transition-all ${
                    expiryDays === days
                      ? 'border-blue-600 bg-blue-50 text-blue-600'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {days} {days === 1 ? 'day' : 'days'}
                </button>
              ))}
            </div>
          </div>

          {/* Password Protection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-gray-900">
                Password Protection
              </label>
              <button
                onClick={() => setRequirePassword(!requirePassword)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  requirePassword ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    requirePassword ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            {requirePassword && (
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
            )}
          </div>

          {/* Generate Button */}
          <Button onClick={handleGenerateLink} disabled={expenses.length === 0}>
            Generate Shareable Link
          </Button>

          {/* Info */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-900">
              <span className="font-semibold">🔒 Security Note:</span> Shared links are
              read-only and will automatically expire after the selected time period.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Link Generated Success */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">✅</span>
              <h4 className="font-semibold text-green-900">Link Generated Successfully!</h4>
            </div>
            <p className="text-sm text-green-700">
              Share this link with anyone who needs access to your expense report.
            </p>
          </div>

          {/* Link Display */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Shareable Link
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={shareLink.url}
                readOnly
                className="flex-1 px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm"
              />
              <Button onClick={handleCopyLink} variant="secondary">
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
          </div>

          {/* QR Code */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                QR Code
              </label>
              <div className="bg-white border-2 border-gray-200 rounded-lg p-4 flex flex-col items-center">
                {qrCode && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qrCode} alt="QR Code" className="w-48 h-48 mb-3" />
                )}
                <Button onClick={handleDownloadQR} variant="secondary" size="sm">
                  Download QR Code
                </Button>
              </div>
            </div>

            {/* Link Info */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Link Details
              </label>
              <div className="space-y-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-600 mb-1">Expires</p>
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(shareLink.expiresAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-600 mb-1">View Count</p>
                  <p className="text-sm font-medium text-gray-900">
                    {shareLink.viewCount} views
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-600 mb-1">Records Included</p>
                  <p className="text-sm font-medium text-gray-900">{expenses.length}</p>
                </div>
                {shareLink.password && (
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-xs text-blue-600 mb-1">Password Protected</p>
                    <p className="text-sm font-medium text-blue-900">
                      🔒 Password required
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={() => {
                setShareLink(null);
                setQrCode('');
                setPassword('');
              }}
              variant="secondary"
            >
              Generate New Link
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
