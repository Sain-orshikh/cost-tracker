export interface Expense {
  _id?: string
  amount: number
  currency: "USD" | "MNT" | "Yuan"
  accountType: "cash" | "digital"
  type:
    | "Food"
    | "Drink"
    | "Clothing"
    | "Technology"
    | "Shopping"
    | "Transportation"
    | "Tours/Activities"
    | "Entertainment"
    | "Souvenirs"
    | "Health"
    | "Internet/Phone"
    | "Events"
    | "Others"
  createdAt: Date
}

export interface Settings {
  _id?: string
  totalAmount: number
  currency: "USD" | "MNT" | "Yuan"
  accountType: "cash" | "digital"
  updatedAt: Date
}
