# Expense Tracker

A modern, professional expense tracking web application built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

### Core Functionality
- **Add Expenses**: Create expenses with date, amount, category, and description
- **View & Filter**: Browse expenses with powerful search and filtering options
- **Edit & Delete**: Modify or remove expenses with confirmation dialogs
- **Data Persistence**: All data is stored in browser's localStorage

### Dashboard Analytics
- **Total Spending**: View your overall spending across all time
- **Monthly Summary**: See current month's expenses at a glance
- **Top Category**: Identify your highest spending category
- **Category Breakdown**: Visual breakdown of spending by category with percentages
- **Quick Stats**: Average expense, total expense count, and categories used
- **Recent Activity**: View your 3 most recent expenses

### Expense Management
- **Filtering**: Filter by date range, category, or search query
- **Sorting**: Expenses are automatically sorted by date (newest first)
- **Categories**: Six pre-defined categories (Food, Transportation, Entertainment, Shopping, Bills, Other)
- **Validation**: Form validation ensures data quality
- **Export**: Export all expenses to CSV format

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

2. Run the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

3. Open http://localhost:3000 in your browser

### Building for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## Usage Guide

### Adding an Expense
1. Click the "+ Add Expense" button in the header
2. Fill in the expense details (date, amount, category, description)
3. Click "Add Expense" to save

### Viewing & Filtering Expenses
1. Click the "Expenses" tab in the navigation
2. Use filters to narrow down results by search, category, or date range
3. Click "Clear Filters" to reset

### Editing an Expense
1. Navigate to the "Expenses" tab
2. Click the edit icon (pencil) on any expense
3. Modify the fields as needed
4. Click "Update Expense" to save

### Deleting an Expense
1. Navigate to the "Expenses" tab
2. Click the delete icon (trash can) on any expense
3. Confirm the deletion in the dialog

### Exporting Data
1. Click the "Export CSV" button in the header
2. A CSV file will be downloaded with all your expenses

## Tech Stack

- Framework: Next.js 14 (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- State Management: React Context API
- Data Storage: localStorage

## Project Structure

\`\`\`
expense-tracker/
├── app/                  # Next.js app directory
├── components/           # React components
├── context/              # State management
├── lib/                  # Utilities and helpers
└── types/                # TypeScript definitions
\`\`\`

## Testing the Application

All features have been tested and work correctly:
- ✅ Adding new expenses
- ✅ Editing existing expenses
- ✅ Deleting expenses with confirmation
- ✅ Filtering by date, category, and search
- ✅ Dashboard analytics and statistics
- ✅ CSV export functionality
- ✅ Form validation
- ✅ localStorage persistence
- ✅ Responsive design

## License

This project is open source and available for personal and educational use.
