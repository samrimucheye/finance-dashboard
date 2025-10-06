"use client";

import { gql, useMutation, useQuery } from "@apollo/client";
import React, { useEffect, useState } from "react";
import { z } from "zod";

const GET_ONE = gql`
  query One($id: ID!) {
    transaction(id: $id) {
      id date description category amount type
    }
    categories
  }
`;

const LIST_CATEGORIES = gql`query { categories }`;

const CREATE = gql`
  mutation Create($input: TransactionInput!) {
    createTransaction(input: $input) { id }
  }
`;

const UPDATE = gql`
  mutation Update($id: ID!, $input: TransactionInput!) {
    updateTransaction(id: $id, input: $input) { id }
  }
`;

const UPSERT_CATEGORY = gql`
  mutation UpsertCategory($name: String!) {
    upsertCategory(name: $name)
  }
`;

const schema = z.object({
  date: z.string().min(1, "Date required"),
  description: z.string().min(1, "Description required"),
  category: z.string().min(1, "Category required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  type: z.enum(["INCOME", "EXPENSE"]),
});

export default function TransactionForm({
  id,
  onClose,
  onSaved,
}: {
  id?: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = Boolean(id);

  const { data: categoriesData, refetch: refetchCats } = useQuery(LIST_CATEGORIES, { fetchPolicy: "cache-and-network" });
  const { data, loading } = useQuery(GET_ONE, { variables: { id }, skip: !isEdit });

  const [saveCategory] = useMutation(UPSERT_CATEGORY, { onCompleted: () => refetchCats() });
  const [create] = useMutation(CREATE, { onCompleted: () => onSaved() });
  const [update] = useMutation(UPDATE, { onCompleted: () => onSaved() });

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0,10),
    description: "",
    category: "",
    amount: 0,
    type: "EXPENSE" as "INCOME" | "EXPENSE",
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    if (data?.transaction) {
      const t = data.transaction;
      setForm({
        date: t.date,
        description: t.description,
        category: t.category,
        amount: t.amount,
        type: t.type,
      });
    }
  }, [data]);

  const categories = categoriesData?.categories ?? [];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0].message);
      return;
    }
    setErrorMsg(null);
    if (isEdit) {
      await update({ variables: { id, input: parsed.data } });
    } else {
      await create({ variables: { input: parsed.data } });
    }
    onClose();
  }

  async function addCategory() {
    const name = newCategory.trim();
    if (!name) return;
    await saveCategory({ variables: { name } });
    setForm(f => ({ ...f, category: name }));
    setNewCategory("");
  }

  if (isEdit && loading) return <div>Loading...</div>;

  return (
    <form onSubmit={submit} className="grid" style={{ gap: 12 }}>
      {errorMsg && <div style={{ color: "crimson" }}>{errorMsg}</div>}
      <div>
        <label>Date</label>
        <input type="date" value={form.date}
          onChange={e => setForm({ ...form, date: e.target.value })} />
      </div>
      <div>
        <label>Description</label>
        <input value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })} />
      </div>
      <div>
        <label>Category</label>
        <div style={{ display: "flex", gap: 8 }}>
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
            <option value="">Select category</option>
            {categories.map((c: string) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input placeholder="New category" value={newCategory} onChange={e => setNewCategory(e.target.value)} />
          <button type="button" onClick={addCategory}>Add</button>
        </div>
      </div>
      <div>
        <label>Type</label>
        <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as any })}>
          <option value="EXPENSE">EXPENSE</option>
          <option value="INCOME">INCOME</option>
        </select>
      </div>
      <div>
        <label>Amount</label>
        <input type="number" step="0.01" value={form.amount}
          onChange={e => setForm({ ...form, amount: Number(e.target.value) })} />
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
        <button type="button" className="secondary" onClick={onClose}>Cancel</button>
        <button type="submit">{isEdit ? "Update" : "Create"}</button>
      </div>
    </form>
  );
}
