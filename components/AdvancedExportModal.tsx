'use client';

import React, { useState, useMemo } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Expense, ExpenseCategory } from '@/types/expense';
import { exportExpenses, filterExpenses, ExportFormat } from '@/lib/advancedExport';
import { formatCurrency } from '@/lib/utils';

interface AdvancedExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

const EXPORT_FORMATS: { value: ExportFormat; label: string }[] = [
  { value: 'csv', label: 'CSV - Comma Separated Values' },
  { value: 'json', label: 'JSON - JavaScript Object Notation' },
  { value: 'pdf', label: 'PDF - Printable Report (HTML)' }
];

const CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other'
];

export const AdvancedExportModal = ({
  isOpen,
  onClose,
  expenses
}: AdvancedExportModalProps) => {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [filename, setFilename] = useState('expenses');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Filter expenses based on current criteria
  const filteredExpenses = useMemo(() => {
    return filterExpenses(
      expenses,
      startDate || undefined,
      endDate || undefined,
      selectedCategories.length > 0 ? selectedCategories : undefined
    );
  }, [expenses, startDate, endDate, selectedCategories]);

  // Calculate summary statistics
  const summary = useMemo(() => {
    const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const categoryBreakdown = filteredExpenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {} as Record<string, number>);

    return { total, categoryBreakdown, count: filteredExpenses.length };
  }, [filteredExpenses]);

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleSelectAllCategories = () => {
    setSelectedCategories(CATEGORIES);
  };

  const handleClearAllCategories = () => {
    setSelectedCategories([]);
  };

  const handleExport = async () => {
    if (filteredExpenses.length === 0) {
      alert('No expenses to export with the current filters.');
      return;
    }

    setIsExporting(true);

    try {
      const fileExtension = format === 'pdf' ? 'html' : format;
      await exportExpenses(filteredExpenses, {
        format,
        filename: `${filename}.${fileExtension}`,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        categories: selectedCategories.length > 0 ? selectedCategories : undefined
      });

      // Close modal after successful export
      setTimeout(() => {
        onClose();
        resetForm();
      }, 600);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const resetForm = () => {
    setFormat('csv');
    setFilename('expenses');
    setStartDate('');
    setEndDate('');
    setSelectedCategories([]);
    setShowPreview(false);
  };

  const handleClose = () => {
    if (!isExporting) {
      resetForm();
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Advanced Export Options"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose} disabled={isExporting}>
            Cancel
          </Button>
          <Button
            variant="secondary"
            onClick={() => setShowPreview(!showPreview)}
            disabled={isExporting}
          >
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </Button>
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting ? 'Exporting...' : 'Export'}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Export Format Selection */}
        <div>
          <Select
            label="Export Format"
            value={format}
            onChange={e => setFormat(e.target.value as ExportFormat)}
            options={EXPORT_FORMATS}
          />
        </div>

        {/* Filename Input */}
        <div>
          <Input
            label="Filename"
            type="text"
            value={filename}
            onChange={e => setFilename(e.target.value)}
            placeholder="Enter filename"
          />
          <p className="text-xs text-gray-500 mt-1">
            File will be saved as: {filename}.{format === 'pdf' ? 'html' : format}
          </p>
        </div>

        {/* Date Range Filters */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
          />
          <Input
            label="End Date"
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
          />
        </div>

        {/* Category Filter */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Categories
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSelectAllCategories}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={handleClearAllCategories}
                className="text-xs text-gray-600 hover:text-gray-700"
              >
                Clear All
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map(category => (
              <label
                key={category}
                className="flex items-center space-x-2 p-2 border border-gray-200 rounded hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() => handleCategoryToggle(category)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{category}</span>
              </label>
            ))}
          </div>
          {selectedCategories.length === 0 && (
            <p className="text-xs text-gray-500 mt-2">
              No categories selected - all categories will be included
            </p>
          )}
        </div>

        {/* Export Summary */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-900 mb-3">
            Export Summary
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-700">Records to export:</span>
              <span className="font-semibold text-blue-900">
                {summary.count}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700">Total amount:</span>
              <span className="font-semibold text-blue-900">
                {formatCurrency(summary.total)}
              </span>
            </div>
            {Object.keys(summary.categoryBreakdown).length > 0 && (
              <div className="pt-2 border-t border-blue-200">
                <span className="text-gray-700 font-medium">By category:</span>
                <div className="mt-1 space-y-1">
                  {Object.entries(summary.categoryBreakdown).map(
                    ([category, amount]) => (
                      <div key={category} className="flex justify-between pl-2">
                        <span className="text-gray-600 text-xs">{category}:</span>
                        <span className="text-gray-900 text-xs">
                          {formatCurrency(amount)}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Preview Section */}
        {showPreview && (
          <div className="border border-gray-200 rounded-lg p-4 max-h-64 overflow-y-auto">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Data Preview ({filteredExpenses.length} records)
            </h3>
            {filteredExpenses.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No expenses match the current filters
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 px-2 font-semibold text-gray-700">
                        Date
                      </th>
                      <th className="text-left py-2 px-2 font-semibold text-gray-700">
                        Category
                      </th>
                      <th className="text-left py-2 px-2 font-semibold text-gray-700">
                        Description
                      </th>
                      <th className="text-right py-2 px-2 font-semibold text-gray-700">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.slice(0, 10).map(expense => (
                      <tr key={expense.id} className="border-b border-gray-100">
                        <td className="py-2 px-2 text-gray-600">
                          {expense.date}
                        </td>
                        <td className="py-2 px-2 text-gray-600">
                          {expense.category}
                        </td>
                        <td className="py-2 px-2 text-gray-900">
                          {expense.description}
                        </td>
                        <td className="py-2 px-2 text-right text-gray-900">
                          {formatCurrency(expense.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredExpenses.length > 10 && (
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    Showing first 10 of {filteredExpenses.length} records
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
