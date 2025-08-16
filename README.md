# Cost Tracker

A personal expense tracker web app built with Next.js. Easily manage your budget, track expenses, and reset your data for new trips or budgeting periods.

## Features
- Set and update your total budget
- Add expenses with category and amount
- View total expenses and remaining balance
- See all past expenses in a modal
- Reset all data (expenses and budget) with confirmation dialog
- Responsive, modern UI

## Installation & Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/Sain-orshikh/cost-tracker.git
   cd cost-tracker
   ```
2. Install dependencies:
   ```bash
   npm install
   # or
   pnpm install
   ```
3. Set up your MongoDB connection in `src/lib/mongodb.ts`.
4. Start the development server:
   ```bash
   npm run dev
   # or
   pnpm dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage
- Set your total budget and currency.
- Add expenses as you spend, choosing the appropriate category.
- View your total expenses and remaining balance at a glance.
- Click "Total Expenses" to see a detailed list of all expenses.
- Use the "Reset All Data" button at the bottom to clear all expenses and budget for a fresh start (confirmation required).

## License

MIT
