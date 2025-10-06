"use client";

import React, { useMemo, useState } from "react";
import TransactionTable, { type Filters } from "./components/TransactionTable";
import TransactionForm from "./components/TransactionForm";

export default function Page() {
  const [filters, setFilters] = useState<Filters>({});
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const isEditing = useMemo(() => Boolean(editId), [editId]);

  function openCreate() {
    setEditId(null);
    setShowModal(true);
  }
  function openEdit(id: string) {
    setEditId(id);
    setShowModal(true);
  }

  return (
    <div className="container">
      <div className="header">
        <h1>💰 Finance Dashboard</h1>
        <button onClick={openCreate}>+ New Transaction</button>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="grid grid-3">
          <input
            placeholder="Search description/category…"
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
          <select onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value as any || undefined }))}>
            <option value="">All Types</option>
            <option value="INCOME">INCOME</option>
            <option value="EXPENSE">EXPENSE</option>
          </select>
          <input
            placeholder="Filter by category (exact)"
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value || undefined }))}
          />
        </div>
      </div>

      <TransactionTable
        filters={filters}
        onEdit={(id) => openEdit(id)}
      />

      {showModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="header">
              <h3>{isEditing ? "Edit Transaction" : "New Transaction"}</h3>
              <button className="secondary" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <TransactionForm
              id={editId}
              onClose={() => setShowModal(false)}
              onSaved={() => { setShowModal(false); }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
