"use client";

import { gql, useMutation, useQuery } from "@apollo/client";
import React from "react";

const LIST = gql`
  query Transactions($search: String, $category: String, $type: TxType) {
    transactions(search: $search, category: $category, type: $type) {
      id
      date
      description
      category
      amount
      type
    }
    summary { income expense balance }
    categories
  }
`;

const DELETE = gql`
  mutation DeleteTransaction($id: ID!) {
    deleteTransaction(id: $id)
  }
`;

export type Filters = {
  search?: string;
  category?: string;
  type?: "INCOME" | "EXPENSE" | undefined;
};

export default function TransactionTable({
  onEdit,
  filters
}: {
  onEdit: (id: string) => void;
  filters: Filters;
}) {
  const { data, loading, error, refetch } = useQuery(LIST, { variables: filters });

  const [del, { loading: deleting }] = useMutation(DELETE, {
    onCompleted: () => refetch(),
  });

  if (loading) return <div className="card">Loading...</div>;
  if (error) return <div className="card">Error: {error.message}</div>;

  const txs = data?.transactions ?? [];
  const { income, expense, balance } = data?.summary ?? { income: 0, expense: 0, balance: 0 };

  return (
    <>
      <div className="grid grid-3">
        <div className="card"><div className="summary"><b>Income</b><br />₪ {income.toFixed(2)}</div></div>
        <div className="card"><div className="summary"><b>Expense</b><br />₪ {expense.toFixed(2)}</div></div>
        <div className="card"><div className="summary"><b>Balance</b><br />₪ {balance.toFixed(2)}</div></div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Type</th>
              <th>Amount</th>
              <th style={{ width: 160 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {txs.map((t: any) => (
              <tr key={t.id}>
                <td>{t.date}</td>
                <td>{t.description}</td>
                <td><span className="badge">{t.category}</span></td>
                <td>{t.type}</td>
                <td>₪ {t.amount.toFixed(2)}</td>
                <td>
                  <button className="secondary" onClick={() => onEdit(t.id)} style={{ marginRight: 8 }}>
                    Edit
                  </button>
                  <button
                    onClick={() => del({ variables: { id: t.id } })}
                    disabled={deleting}
                    aria-busy={deleting}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {txs.length === 0 && (
              <tr><td colSpan={6}>No transactions yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
