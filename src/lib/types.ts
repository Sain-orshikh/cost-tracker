export interface Expense {
  _id?: string
  amount: number
  currency: "USD" | "MNT" | "Yuan"
  type: "Food" | "Transport" | "Entertainment" | "Other"
  createdAt: Date
}

export interface Settings {
  _id?: string
  totalAmount: number
  currency: "USD" | "MNT" | "Yuan"
  updatedAt: Date
}
