import { Expense } from '@/types/expense';
import {
  ExportFormat,
  ExportTemplate,
  CloudProvider,
  ExportHistory,
  ShareableLink,
} from '@/types/export';
import { formatDate, formatCurrency } from './utils';

// Generate QR Code data URL
export const generateQRCode = async (url: string): Promise<string> => {
  // Simulated QR code generation - in production, use a library like qrcode
  return `data:image/svg+xml,${encodeURIComponent(`
    <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="200" fill="white"/>
      <text x="100" y="100" text-anchor="middle" font-size="12" fill="black">
        QR Code for: ${url.substring(0, 20)}...
      </text>
    </svg>
  `)}`;
};

// Generate shareable link
export const generateShareableLink = (
  expenses: Expense[],
  expiresIn: number = 7
): ShareableLink => {
  const id = Math.random().toString(36).substring(2, 15);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresIn);

  return {
    id,
    url: `https://expense-tracker.app/share/${id}`,
    expiresAt: expiresAt.toISOString(),
    viewCount: 0,
    createdAt: new Date().toISOString(),
  };
};

// Export templates with different formatting strategies
export const getTemplateConfig = (template: ExportTemplate) => {
  const configs = {
    standard: {
      name: 'Standard Export',
      description: 'Complete expense data with all fields',
      icon: '📊',
      columns: ['Date', 'Category', 'Amount', 'Description'],
    },
    'tax-report': {
      name: 'Tax Report',
      description: 'IRS-friendly format with deductible categories',
      icon: '🧾',
      columns: ['Date', 'Category', 'Amount', 'Description', 'Tax Category'],
    },
    'monthly-summary': {
      name: 'Monthly Summary',
      description: 'Aggregated monthly spending breakdown',
      icon: '📅',
      columns: ['Month', 'Category', 'Total', 'Transaction Count'],
    },
    'category-analysis': {
      name: 'Category Analysis',
      description: 'Detailed analysis by spending category',
      icon: '🎯',
      columns: ['Category', 'Total', 'Average', 'Min', 'Max', 'Count'],
    },
    'yearly-overview': {
      name: 'Yearly Overview',
      description: 'Annual spending trends and patterns',
      icon: '📈',
      columns: ['Year', 'Quarter', 'Month', 'Total', 'Top Category'],
    },
  };

  return configs[template];
};

// Format data based on template
export const formatDataForTemplate = (
  expenses: Expense[],
  template: ExportTemplate
): string[][] => {
  switch (template) {
    case 'standard':
      return expenses.map((exp) => [
        formatDate(exp.date),
        exp.category,
        formatCurrency(exp.amount),
        exp.description,
      ]);

    case 'tax-report':
      return expenses.map((exp) => [
        formatDate(exp.date),
        exp.category,
        exp.amount.toFixed(2),
        exp.description,
        getTaxCategory(exp.category),
      ]);

    case 'monthly-summary':
      return aggregateMonthly(expenses);

    case 'category-analysis':
      return analyzeByCatefory(expenses);

    case 'yearly-overview':
      return aggregateYearly(expenses);

    default:
      return expenses.map((exp) => [
        formatDate(exp.date),
        exp.category,
        exp.amount.toFixed(2),
        exp.description,
      ]);
  }
};

// Helper: Get tax category mapping
const getTaxCategory = (category: string): string => {
  const taxMapping: Record<string, string> = {
    Food: 'Non-Deductible',
    Transportation: 'Business Mileage',
    Entertainment: 'Non-Deductible',
    Shopping: 'Non-Deductible',
    Bills: 'Utilities',
    Other: 'Miscellaneous',
  };
  return taxMapping[category] || 'Uncategorized';
};

// Helper: Aggregate expenses by month
const aggregateMonthly = (expenses: Expense[]): string[][] => {
  const monthlyData = new Map<string, Map<string, { total: number; count: number }>>();

  expenses.forEach((exp) => {
    const date = new Date(exp.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    if (!monthlyData.has(monthKey)) {
      monthlyData.set(monthKey, new Map());
    }

    const categoryMap = monthlyData.get(monthKey)!;
    const current = categoryMap.get(exp.category) || { total: 0, count: 0 };
    categoryMap.set(exp.category, {
      total: current.total + exp.amount,
      count: current.count + 1,
    });
  });

  const rows: string[][] = [];
  monthlyData.forEach((categories, month) => {
    categories.forEach((data, category) => {
      rows.push([month, category, data.total.toFixed(2), data.count.toString()]);
    });
  });

  return rows;
};

// Helper: Analyze by category
const analyzeByCatefory = (expenses: Expense[]): string[][] => {
  const categoryStats = new Map<
    string,
    { total: number; amounts: number[]; count: number }
  >();

  expenses.forEach((exp) => {
    const current = categoryStats.get(exp.category) || {
      total: 0,
      amounts: [],
      count: 0,
    };
    current.total += exp.amount;
    current.amounts.push(exp.amount);
    current.count += 1;
    categoryStats.set(exp.category, current);
  });

  return Array.from(categoryStats.entries()).map(([category, stats]) => {
    const avg = stats.total / stats.count;
    const min = Math.min(...stats.amounts);
    const max = Math.max(...stats.amounts);

    return [
      category,
      stats.total.toFixed(2),
      avg.toFixed(2),
      min.toFixed(2),
      max.toFixed(2),
      stats.count.toString(),
    ];
  });
};

// Helper: Aggregate by year
const aggregateYearly = (expenses: Expense[]): string[][] => {
  const yearlyData = new Map<string, Map<string, number>>();

  expenses.forEach((exp) => {
    const date = new Date(exp.date);
    const year = date.getFullYear().toString();
    const quarter = `Q${Math.floor(date.getMonth() / 3) + 1}`;
    const month = date.toLocaleString('en-US', { month: 'short' });

    const key = `${year}-${quarter}-${month}`;

    if (!yearlyData.has(key)) {
      yearlyData.set(key, new Map());
    }

    const categoryMap = yearlyData.get(key)!;
    categoryMap.set(exp.category, (categoryMap.get(exp.category) || 0) + exp.amount);
  });

  return Array.from(yearlyData.entries()).map(([key, categories]) => {
    const [year, quarter, month] = key.split('-');
    const total = Array.from(categories.values()).reduce((sum, val) => sum + val, 0);
    const topCategory = Array.from(categories.entries()).reduce((a, b) =>
      b[1] > a[1] ? b : a
    )[0];

    return [year, quarter, month, total.toFixed(2), topCategory];
  });
};

// Simulate cloud export with progress
export const simulateCloudExport = async (
  expenses: Expense[],
  provider: CloudProvider,
  format: ExportFormat,
  template: ExportTemplate,
  onProgress?: (progress: number) => void
): Promise<ExportHistory> => {
  // Simulate upload progress
  for (let i = 0; i <= 100; i += 10) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    onProgress?.(i);
  }

  const history: ExportHistory = {
    id: Math.random().toString(36).substring(2, 15),
    timestamp: new Date().toISOString(),
    format,
    template,
    destination: provider,
    status: 'completed',
    recordCount: expenses.length,
    fileSize: `${Math.round(expenses.length * 0.5)}KB`,
  };

  // Add to history
  const existingHistory = JSON.parse(
    localStorage.getItem('exportHistory') || '[]'
  ) as ExportHistory[];
  existingHistory.unshift(history);
  localStorage.setItem('exportHistory', JSON.stringify(existingHistory.slice(0, 20)));

  return history;
};

// Get export history
export const getExportHistory = (): ExportHistory[] => {
  return JSON.parse(localStorage.getItem('exportHistory') || '[]') as ExportHistory[];
};

// Cloud provider metadata
export const getCloudProviderInfo = (provider: CloudProvider) => {
  const providers = {
    'google-drive': {
      name: 'Google Drive',
      icon: '📁',
      color: 'bg-blue-500',
      description: 'Save directly to your Google Drive',
    },
    dropbox: {
      name: 'Dropbox',
      icon: '📦',
      color: 'bg-blue-600',
      description: 'Sync with your Dropbox account',
    },
    onedrive: {
      name: 'OneDrive',
      icon: '☁️',
      color: 'bg-blue-400',
      description: 'Store in Microsoft OneDrive',
    },
    'google-sheets': {
      name: 'Google Sheets',
      icon: '📊',
      color: 'bg-green-500',
      description: 'Export to a live spreadsheet',
    },
    email: {
      name: 'Email',
      icon: '✉️',
      color: 'bg-purple-500',
      description: 'Send report to your email',
    },
  };

  return providers[provider];
};
