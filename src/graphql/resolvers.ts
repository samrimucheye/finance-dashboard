import { nanoid } from "nanoid";

type TxType = "INCOME" | "EXPENSE";
export type Transaction = {
  id: string;
  date: string;       // ISO
  description: string;
  category: string;
  amount: number;
  type: TxType;
};

let categories = ["Salary", "Food", "Transport", "Health", "Fun", "Utilities"];
let transactions: Transaction[] = [
  {
    id: nanoid(),
    date: new Date().toISOString().slice(0, 10),
    description: "Monthly salary",
    category: "Salary",
    amount: 7800,
    type: "INCOME",
  },
  {
    id: nanoid(),
    date: new Date().toISOString().slice(0, 10),
    description: "Groceries",
    category: "Food",
    amount: 220.5,
    type: "EXPENSE",
  }
];

export const resolvers = {
  Query: {
    transactions: (_: any, args: { search?: string; category?: string; type?: TxType }) => {
      const { search, category, type } = args;
      return transactions.filter(t => {
        const bySearch =
          !search ||
          t.description.toLowerCase().includes(search.toLowerCase()) ||
          t.category.toLowerCase().includes(search.toLowerCase());
        const byCategory = !category || t.category === category;
        const byType = !type || t.type === type;
        return bySearch && byCategory && byType;
      });
    },
    transaction: (_: any, { id }: { id: string }) => transactions.find(t => t.id === id),
    summary: () => {
      const income = transactions.filter(t => t.type === "INCOME").reduce((s, t) => s + t.amount, 0);
      const expense = transactions.filter(t => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0);
      return { income, expense, balance: income - expense };
    },
    categories: () => categories
  },
  Mutation: {
    createTransaction: (_: any, { input }: { input: Omit<Transaction,"id"> }) => {
      const tx: Transaction = { id: nanoid(), ...input, amount: Number(input.amount) };
      transactions.unshift(tx);
      if (!categories.includes(tx.category)) categories.push(tx.category);
      return tx;
    },
    updateTransaction: (_: any, { id, input }: { id: string; input: Omit<Transaction,"id"> }) => {
      const idx = transactions.findIndex(t => t.id === id);
      if (idx === -1) throw new Error("Transaction not found");
      const updated: Transaction = { id, ...input, amount: Number(input.amount) };
      transactions[idx] = updated;
      if (!categories.includes(updated.category)) categories.push(updated.category);
      return updated;
    },
    deleteTransaction: (_: any, { id }: { id: string }) => {
      const before = transactions.length;
      transactions = transactions.filter(t => t.id !== id);
      return transactions.length < before;
    },
    upsertCategory: (_: any, { name }: { name: string }) => {
      const n = name.trim();
      if (!n) return categories;
      if (!categories.includes(n)) categories.push(n);
      return categories;
    }
  }
};
