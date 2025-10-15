import { Expense } from '@/types/expense';
import { formatCurrency } from './utils';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  startDate?: string;
  endDate?: string;
  categories?: string[];
}

/**
 * Filters expenses based on the provided criteria
 */
export function filterExpenses(
  expenses: Expense[],
  startDate?: string,
  endDate?: string,
  categories?: string[]
): Expense[] {
  return expenses.filter(expense => {
    // Date filtering
    if (startDate && expense.date < startDate) return false;
    if (endDate && expense.date > endDate) return false;

    // Category filtering
    if (categories && categories.length > 0 && !categories.includes(expense.category)) {
      return false;
    }

    return true;
  });
}

/**
 * Export expenses to CSV format
 */
function exportToCSV(expenses: Expense[], filename: string): void {
  const headers = ['Date', 'Category', 'Amount', 'Description', 'Created At'];

  const rows = expenses.map(expense => [
    expense.date,
    expense.category,
    expense.amount.toString(),
    expense.description,
    new Date(expense.createdAt).toLocaleDateString()
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  downloadFile(csvContent, filename, 'text/csv');
}

/**
 * Export expenses to JSON format
 */
function exportToJSON(expenses: Expense[], filename: string): void {
  const jsonContent = JSON.stringify(expenses, null, 2);
  downloadFile(jsonContent, filename, 'application/json');
}

/**
 * Export expenses to PDF format (simple text-based PDF)
 */
function exportToPDF(expenses: Expense[], filename: string): void {
  // Calculate summary
  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  // Create a simple HTML template for PDF-like formatting
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Expense Report</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 800px;
      margin: 0 auto;
      padding: 40px;
      color: #333;
    }
    h1 {
      color: #2563eb;
      border-bottom: 3px solid #2563eb;
      padding-bottom: 10px;
      margin-bottom: 30px;
    }
    .summary {
      background: #f3f4f6;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 30px;
    }
    .summary-item {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      padding: 8px 0;
    }
    .summary-item strong {
      font-weight: 600;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    th {
      background: #2563eb;
      color: white;
      text-align: left;
      padding: 12px;
      font-weight: 600;
    }
    td {
      padding: 12px;
      border-bottom: 1px solid #e5e7eb;
    }
    tr:hover {
      background: #f9fafb;
    }
    .total-row {
      font-weight: 600;
      background: #f3f4f6;
      font-size: 1.1em;
    }
    .date {
      color: #6b7280;
      font-size: 0.9em;
    }
    @media print {
      body {
        padding: 20px;
      }
    }
  </style>
</head>
<body>
  <h1>Expense Report</h1>

  <div class="summary">
    <h2 style="margin-top: 0;">Summary</h2>
    <div class="summary-item">
      <span>Total Expenses:</span>
      <strong>${expenses.length}</strong>
    </div>
    <div class="summary-item">
      <span>Total Amount:</span>
      <strong>${formatCurrency(total)}</strong>
    </div>
    <div class="summary-item">
      <span>Date Range:</span>
      <strong>${expenses.length > 0 ? `${expenses[0].date} to ${expenses[expenses.length - 1].date}` : 'N/A'}</strong>
    </div>
  </div>

  <h2>Category Breakdown</h2>
  <table>
    <thead>
      <tr>
        <th>Category</th>
        <th>Amount</th>
        <th>Percentage</th>
      </tr>
    </thead>
    <tbody>
      ${Object.entries(categoryTotals)
        .map(([category, amount]) => `
          <tr>
            <td>${category}</td>
            <td>${formatCurrency(amount)}</td>
            <td>${((amount / total) * 100).toFixed(1)}%</td>
          </tr>
        `)
        .join('')}
    </tbody>
  </table>

  <h2>Detailed Expenses</h2>
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Category</th>
        <th>Description</th>
        <th>Amount</th>
      </tr>
    </thead>
    <tbody>
      ${expenses
        .map(exp => `
          <tr>
            <td class="date">${exp.date}</td>
            <td>${exp.category}</td>
            <td>${exp.description}</td>
            <td>${formatCurrency(exp.amount)}</td>
          </tr>
        `)
        .join('')}
      <tr class="total-row">
        <td colspan="3">Total</td>
        <td>${formatCurrency(total)}</td>
      </tr>
    </tbody>
  </table>

  <p class="date" style="margin-top: 40px; text-align: center;">
    Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
  </p>
</body>
</html>
  `;

  // Create a blob and download as HTML (can be opened and printed as PDF)
  downloadFile(html, filename.replace('.pdf', '.html'), 'text/html');
}

/**
 * Helper function to trigger file download
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up the URL object
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * Main export function that handles all formats
 */
export async function exportExpenses(
  expenses: Expense[],
  options: ExportOptions
): Promise<void> {
  // Filter expenses based on criteria
  const filteredExpenses = filterExpenses(
    expenses,
    options.startDate,
    options.endDate,
    options.categories
  );

  // Sort by date
  const sortedExpenses = [...filteredExpenses].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  // Simulate a small delay for loading state
  await new Promise(resolve => setTimeout(resolve, 500));

  // Export based on format
  switch (options.format) {
    case 'csv':
      exportToCSV(sortedExpenses, options.filename);
      break;
    case 'json':
      exportToJSON(sortedExpenses, options.filename);
      break;
    case 'pdf':
      exportToPDF(sortedExpenses, options.filename);
      break;
    default:
      throw new Error(`Unsupported export format: ${options.format}`);
  }
}
