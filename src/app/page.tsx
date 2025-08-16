"use client"

import type React from "react"
import toast from "react-hot-toast"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Expense, Settings } from "@/lib/types"

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [settings, setSettings] = useState<Settings>({
    totalAmount: 0,
    accountType: "cash",
    currency: "Yuan",
    updatedAt: new Date(),
  })
  const [loading, setLoading] = useState(true)
  const [showExpensesModal, setShowExpensesModal] = useState(false)
  const [showResetDialog, setShowResetDialog] = useState(false);

  // Form states
  const [expenseAmount, setExpenseAmount] = useState("")
  // Expense currency is always the same as total budget currency
  const expenseTypeOptions = [
    "Food",
    "Drink",
    "Clothing",
    "Technology",
    "Shopping",
    "Transportation",
    "Tours/Activities",
    "Entertainment",
    "Souvenirs",
    "Health",
    "Internet/Phone",
    "Events",
    "Others"
  ];
  const [expenseType, setExpenseType] = useState<string>(expenseTypeOptions[0])
  const [totalAmount, setTotalAmount] = useState("")
  const [totalCurrency, setTotalCurrency] = useState<"USD" | "MNT" | "Yuan">("Yuan")
  const [showBudgetSection, setShowBudgetSection] = useState(true);
  const [accountType, setAccountType] = useState<'cash' | 'digital'>('cash');
  const [budgets, setBudgets] = useState<{ [key: string]: { totalAmount: number, currency: string, updatedAt: Date } }>({ cash: { totalAmount: 0, currency: 'USD', updatedAt: new Date() }, digital: { totalAmount: 0, currency: 'USD', updatedAt: new Date() } });

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [expensesRes, totalRes] = await Promise.all([
        fetch(`/api/expenses`),
        fetch(`/api/total`)
      ]);
      const expensesArr = await expensesRes.json();
      const totalArr = await totalRes.json();
      console.log('Fetched expenses:', expensesArr);
      console.log('Fetched totals:', totalArr);
      // Update budgets state from fetched totals
      if (Array.isArray(totalArr)) {
        const newBudgets: { [key: string]: { totalAmount: number, currency: string, updatedAt: Date } } = {};
        totalArr.forEach((item: Settings) => {
          newBudgets[item.accountType] = {
            totalAmount: item.totalAmount,
            currency: item.currency,
            updatedAt: new Date(item.updatedAt)
          };
        });
        setBudgets((prev) => ({ ...prev, ...newBudgets }));
        const totalData = totalArr.find((s) => s.accountType === accountType) || { totalAmount: 0, currency: "USD" };
        setSettings(totalData);
        setTotalAmount(totalData.totalAmount.toString());
        setTotalCurrency(totalData.currency);
      } else {
        setSettings(totalArr);
        setTotalAmount(totalArr.totalAmount.toString());
        setTotalCurrency(totalArr.currency);
      }
      setExpenses(expensesArr);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }

  const addExpense = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!expenseAmount) return

    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: expenseAmount,
          currency: totalCurrency,
          type: expenseType,
          accountType,
        }),
      })

      if (response.ok) {
        const newExpense = await response.json()
        setExpenses([newExpense, ...expenses])
        setExpenseAmount("")
      }
    } catch (error) {
      console.error("Error adding expense:", error)
    }
  }

  const updateTotal = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!totalAmount) return

    try {
      const response = await fetch(`/api/total?accountType=${accountType}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          totalAmount: totalAmount,
          currency: totalCurrency,
          accountType,
        }),
      })

      if (response.ok) {
        const updatedSettings = await response.json()
        setSettings(updatedSettings)
      }
    } catch (error) {
      console.error("Error updating total:", error)
    }
  }

  // Calculate remaining balance
  const filteredExpenses = expenses.filter(
    (expense) => (expense.accountType ?? accountType) === accountType
  );
  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const remainingBalance = budgets[accountType].totalAmount - totalExpenses;

  // For Recent Expenses pagination
  const [visibleExpensesCount, setVisibleExpensesCount] = useState(5);
  const visibleExpenses = filteredExpenses.slice(0, visibleExpensesCount);

  useEffect(() => {
    setShowBudgetSection(!settings.totalAmount);
  }, [settings.totalAmount]);

  // Click handlers for cards
  const handleTotalBudgetClick = () => {
    setShowBudgetSection(!showBudgetSection);
  };

  const handleTotalExpensesClick = () => {
    setShowExpensesModal(true);
  };

  const handleRemainingBalanceClick = () => {
    toast.error("This feature is coming soon!", {
      duration: 3000,
      position: "top-center",
    });
  };

  const handleResetAll = async () => {
    setShowResetDialog(true);
  };

  const confirmResetAll = async () => {
    try {
      const res = await fetch("/api/reset", { method: "DELETE" });
      if (res.ok) {
        setExpenses([]);
        setSettings({ totalAmount: 0, currency: "Yuan", accountType: 'cash', updatedAt: new Date() });
        setTotalAmount("");
        setTotalCurrency("Yuan");
        toast.success("All data has been reset.");
      } else {
        toast.error("Failed to reset data.");
      }
    } catch {
      toast.error("Failed to reset data.");
    }
    setShowResetDialog(false);
  };

  const cancelResetAll = () => {
    setShowResetDialog(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">Personal Expense Tracker</h1>
          <p className="text-muted-foreground">Track your expenses and manage your budget</p>
        </div>

        {/* Account Type Selection */}
        <div className="flex gap-4 mb-6 justify-center">
          <Button
            variant={accountType === 'cash' ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setAccountType('cash')}
          >
            Cash
          </Button>
          <Button
            variant={accountType === 'digital' ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setAccountType('digital')}
          >
            Digital
          </Button>
        </div>

        {/* Balance Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={handleTotalBudgetClick}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {budgets[accountType].totalAmount.toFixed(2)} {budgets[accountType].currency}
              </div>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={handleTotalExpensesClick}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">
                {filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0).toFixed(2)} {budgets[accountType].currency}
              </div>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={handleRemainingBalanceClick}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Remaining Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${remainingBalance >= 0 ? "text-green-600" : "text-destructive"}`}>
                {remainingBalance.toFixed(2)} {settings.currency}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Set Total Budget Section */}
        {showBudgetSection && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Set Total Budget</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={updateTotal} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="totalAmount">Total Amount</Label>
                    <Input
                      id="totalAmount"
                      type="number"
                      step="0.01"
                      value={totalAmount}
                      onChange={(e) => setTotalAmount(e.target.value)}
                      placeholder="Enter total budget"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="totalCurrency">Currency</Label>
                    <Select
                      value={totalCurrency}
                      onValueChange={(value: "USD" | "MNT" | "Yuan") => setTotalCurrency(value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="MNT">MNT</SelectItem>
                        <SelectItem value="Yuan">Yuan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full">
                    Update Budget
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Add Expense */}
            <Card>
              <CardHeader>
                <CardTitle>Add Expense</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={addExpense} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="expenseAmount">Expense Amount</Label>
                    <Input
                      id="expenseAmount"
                      type="number"
                      step="0.01"
                      value={expenseAmount}
                      onChange={(e) => setExpenseAmount(e.target.value)}
                      placeholder="Enter expense amount"
                    />
                  </div>
                  <div className="flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor="expenseType">Expense Type</Label>
                      <Select
                        value={expenseType}
                        onValueChange={(value: string) => setExpenseType(value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {expenseTypeOptions.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="ml-auto space-y-2">
                      <Label>Currency</Label>
                      <div className="px-3 py-2 rounded bg-muted text-sm font-medium inline-block">
                        {budgets[accountType].currency}
                      </div>
                    </div>
                  </div>
                  <Button type="submit" className="w-full">
                    Add Expense
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Add Expense (when budget section is hidden) */}
        {!showBudgetSection && (
          <div className="flex justify-center">
            <div className="w-full max-w-full">
              <Card>
                <CardHeader>
                  <CardTitle>Add Expense</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={addExpense} className="space-y-4">
                    <div className="space-y-2 w-full sm:max-w-md">
                      <Label htmlFor="expenseAmount">Expense Amount</Label>
                      <Input
                        id="expenseAmount"
                        type="number"
                        step="0.01"
                        value={expenseAmount}
                        onChange={(e) => setExpenseAmount(e.target.value)}
                        placeholder="Enter expense amount"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Currency</Label>
                      <div className="px-3 py-2 rounded bg-muted text-sm font-medium inline-block">
                        {totalCurrency}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expenseType">Expense Type</Label>
                      <Select
                        value={expenseType}
                        onValueChange={(value: string) => setExpenseType(value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {expenseTypeOptions.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full">
                      Add Expense
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Expenses List */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredExpenses.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No expenses recorded yet</p>
            ) : (
              <div className="space-y-2">
                {visibleExpenses.map((expense) => (
                  <div key={expense._id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <div>
                        <p className="font-medium">{expense.type}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(expense.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {expense.amount.toFixed(2)} {expense.currency}
                      </p>
                    </div>
                  </div>
                ))}
                {visibleExpensesCount < filteredExpenses.length && (
                  <div className="flex justify-center mt-4">
                    <Button variant="outline" className="cursor-pointer" onClick={() => setVisibleExpensesCount(visibleExpensesCount + 10)}>
                      Show More
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expenses Modal */}
        {showExpensesModal && (
          <div className="fixed inset-0 bg-black/20 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">All Expenses</h2>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowExpensesModal(false)}
                  >
                    ✕
                  </Button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                {expenses.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No expenses recorded yet</p>
                ) : (
                  <div className="space-y-3">
                    {expenses.map((expense) => (
                      <div key={expense._id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <div className="w-3 h-3 rounded-full bg-primary"></div>
                          <div>
                            <p className="font-medium text-lg">{expense.type}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(expense.createdAt).toLocaleDateString()} at {new Date(expense.createdAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">
                            {expense.amount.toFixed(2)} {expense.currency}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Reset All Data Button */}
        <div className="flex justify-end mt-8">
          <Button variant="destructive" className="cursor-pointer" onClick={handleResetAll}>
            Reset All Data
          </Button>
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      {showResetDialog && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
            <h2 className="text-lg font-bold mb-4">Confirm Reset</h2>
            <p className="mb-6">Are you sure you want to delete all expenses and budget? This cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={cancelResetAll}>Cancel</Button>
              <Button variant="destructive" onClick={confirmResetAll}>Confirm</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
