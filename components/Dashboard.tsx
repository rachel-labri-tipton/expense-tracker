'use client';

import React, { useMemo } from 'react';
import { useExpenses } from '@/context/ExpenseContext';
import { calculateSummary, formatCurrency, getCategoryColor, getCategoryIcon } from '@/lib/utils';
import { StatCard } from './ui/Card';
import { ExpenseCategory } from '@/types/expense';
import { Button } from './ui/Button';
import { exportExpensesToCSV } from '@/lib/csvExport';

export const Dashboard = () => {
  const { expenses, loading } = useExpenses();

  const summary = useMemo(() => calculateSummary(expenses), [expenses]);

  const handleExport = () => {
    exportExpensesToCSV(expenses);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const categoryData = Object.entries(summary.categoryBreakdown)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: summary.totalSpending > 0 ? (amount / summary.totalSpending) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
    .filter(item => item.amount > 0);

  return (
    <div className="space-y-6">
      {/* Export Button */}
      <div className="flex justify-end">
        <Button onClick={handleExport} variant="secondary">
          Export Data
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Spending"
          value={formatCurrency(summary.totalSpending)}
          icon="💰"
          color="blue"
        />

        <StatCard
          title="This Month"
          value={formatCurrency(summary.monthlySpending)}
          icon="📅"
          color="green"
        />

        <StatCard
          title="Top Category"
          value={summary.topCategory || 'None'}
          icon={summary.topCategory ? getCategoryIcon(summary.topCategory) : '📊'}
          color="purple"
        />
      </div>

      {/* Category Breakdown */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Spending by Category</h3>

        {categoryData.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No expenses yet</p>
            <p className="text-gray-400 text-sm mt-1">Add expenses to see your breakdown</p>
          </div>
        ) : (
          <div className="space-y-4">
            {categoryData.map(({ category, amount, percentage }) => (
              <div key={category}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{getCategoryIcon(category as ExpenseCategory)}</span>
                    <span className="font-medium text-gray-900">{category}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-gray-900">{formatCurrency(amount)}</span>
                    <span className="text-sm text-gray-500 ml-2">({percentage.toFixed(1)}%)</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${getCategoryColor(category as ExpenseCategory)}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Expenses</span>
              <span className="font-semibold text-gray-900">{expenses.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Average Expense</span>
              <span className="font-semibold text-gray-900">
                {expenses.length > 0
                  ? formatCurrency(summary.totalSpending / expenses.length)
                  : formatCurrency(0)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Categories Used</span>
              <span className="font-semibold text-gray-900">
                {categoryData.length}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {expenses.length === 0 ? (
              <p className="text-gray-500 text-sm">No recent activity</p>
            ) : (
              expenses
                .slice()
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .slice(0, 3)
                .map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getCategoryIcon(expense.category)}</span>
                      <span className="text-sm text-gray-700 truncate max-w-[150px]">
                        {expense.description}
                      </span>
                    </div>
                    <span className="font-medium text-gray-900">{formatCurrency(expense.amount)}</span>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
