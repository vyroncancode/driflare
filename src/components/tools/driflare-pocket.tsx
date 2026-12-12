"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Field, Notice, Spinner, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { apiGet, apiSend, formatMoney, todayISO } from "@/lib/api";

type Expense = {
  id: string;
  label: string;
  amountCents: number;
  category: string;
  spentOn: string;
};

type Budget = { category: string; monthlyLimitCents: number };

const categories = [
  "Groceries","Eating out","Transport","Housing","Bills","Health","Fun","Shopping","Savings","Other",
];

function monthOf(day: string) {
  return day.slice(0, 7);
}

export function DriflarePocket() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [spentOn, setSpentOn] = useState(todayISO());
  const [limitCategory, setLimitCategory] = useState("Groceries");
  const [limitAmount, setLimitAmount] = useState("");

  const load = useCallback(async () => {
    try {
      const [expensePayload, budgetPayload] = await Promise.all([
        apiGet<{ expenses: Expense[] }>("/api/pocket"),
        apiGet<{ budgets: Budget[] }>("/api/pocket/budgets"),
      ]);
      setExpenses(expensePayload.expenses);
      setBudgets(budgetPayload.budgets);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your budget");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const month = monthOf(todayISO());

  const monthExpenses = useMemo(
    () => expenses.filter((expense) => monthOf(expense.spentOn) === month),
    [expenses, month],
  );

  const totalCents = monthExpenses.reduce((sum, expense) => sum + expense.amountCents, 0);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const expense of monthExpenses) {
      map.set(expense.category, (map.get(expense.category) ?? 0) + expense.amountCents);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [monthExpenses]);

  async function addExpense() {
    const value = Number(amount.replace(",", "."));
    if (!label.trim() || !Number.isFinite(value) || value <= 0) return;
    const payload = await apiSend<{ expense: Expense }>("/api/pocket", "POST", {
      label: label.trim(),
      amountCents: Math.round(value * 100),
      category,
      spentOn,
    });
    setExpenses((current) => [payload.expense, ...current]);
    setLabel("");
    setAmount("");
  }

  async function removeExpense(id: string) {
    setExpenses((current) => current.filter((expense) => expense.id !== id));
    await apiSend(`/api/pocket?id=${id}`, "DELETE");
  }

  async function saveLimit() {
    const value = Number(limitAmount.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) return;
    const response = await apiSend<{ budgets: Budget[] }>("/api/pocket/budgets", "POST", {
      category: limitCategory,
      monthlyLimitCents: Math.round(value * 100),
    });
    setBudgets(response.budgets);
    setLimitAmount("");
  }

  async function removeLimit(category: string) {
    setBudgets((current) => current.filter((budget) => budget.category !== category));
    await apiSend(`/api/pocket/budgets?category=${encodeURIComponent(category)}`, "DELETE");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="panel p-5">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          Add an expense
        </h2>
        <form
          className="mt-3 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void addExpense();
          }}
        >
          <Field label="What did you spend on?">
            <input
              className="input"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="Weekly shop"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Amount">
              <input
                className="input mono"
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="24.50"
              />
            </Field>
            <Field label="Category">
              <select className="select" value={category} onChange={(event) => setCategory(event.target.value)}>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Date">
              <input type="date" className="input" value={spentOn} onChange={(event) => setSpentOn(event.target.value)} />
            </Field>
          </div>
          <button type="submit" className="btn btn-primary justify-self-start" disabled={!label.trim()}>
            <Icon name="plus" size={15} />
            Add
          </button>
        </form>

        <h2 className="mt-6 text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          Monthly limits
        </h2>
        <form
          className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            void saveLimit();
          }}
        >
          <Field label="Category">
            <select
              className="select"
              value={limitCategory}
              onChange={(event) => setLimitCategory(event.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Limit per month">
            <input
              className="input mono"
              inputMode="decimal"
              value={limitAmount}
              onChange={(event) => setLimitAmount(event.target.value)}
              placeholder="250"
            />
          </Field>
          <div className="flex items-end">
            <button type="submit" className="btn btn-secondary">
              Save
            </button>
          </div>
        </form>
        {budgets.length > 0 && (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {budgets.map((budget) => {
              const spent = byCategory.find(([key]) => key === budget.category)?.[1] ?? 0;
              const percent = budget.monthlyLimitCents
                ? Math.round((spent / budget.monthlyLimitCents) * 100)
                : 0;
              return (
                <li key={budget.category} className="py-3">
                  <div className="flex items-center justify-between text-[13.5px]">
                    <span>{budget.category}</span>
                    <span className="mono text-ink-muted">
                      {formatMoney(spent)} / {formatMoney(budget.monthlyLimitCents)}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3">
                    <div
                      className={`h-full rounded-full ${percent > 100 ? "bg-red-500" : "bg-brand"}`}
                      style={{ width: `${Math.min(100, percent)}%` }}
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="mono text-[12px] text-ink-muted">{percent}% of the limit</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm !px-1.5"
                      aria-label="Remove limit"
                      onClick={() => void removeLimit(budget.category)}
                    >
                      <Icon name="trash" size={13} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="panel p-5">
        {loading ? (
          <Spinner label="Loading your spending" />
        ) : error ? (
          <Notice tone="error">{error}</Notice>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="This month" value={formatMoney(totalCents)} />
              <Stat label="Entries" value={monthExpenses.length} />
            </div>

            <h2 className="mt-6 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
              Where the money went
            </h2>
            {byCategory.length === 0 ? (
              <p className="mt-2 text-[13.5px] text-ink-muted">
                No expenses recorded this month yet.
              </p>
            ) : (
              <ul className="mt-2 grid gap-2">
                {byCategory.map(([key, value]) => {
                  const percent = totalCents ? Math.round((value / totalCents) * 100) : 0;
                  return (
                    <li key={key}>
                      <div className="flex items-center justify-between text-[13.5px]">
                        <span>{key}</span>
                        <span className="mono text-ink-muted">
                          {formatMoney(value)} · {percent}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-3">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <h2 className="mt-6 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
              Recent entries
            </h2>
            <ul className="mt-2 max-h-64 divide-y divide-line overflow-y-auto border-y border-line">
              {expenses.slice(0, 40).map((expense) => (
                <li key={expense.id} className="flex items-center gap-3 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px]">{expense.label}</span>
                    <span className="mono text-[12px] text-ink-muted">
                      {expense.category} · {expense.spentOn}
                    </span>
                  </span>
                  <span className="mono text-[13.5px]">{formatMoney(expense.amountCents)}</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm !px-1.5"
                    aria-label="Delete entry"
                    onClick={() => void removeExpense(expense.id)}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </li>
              ))}
              {expenses.length === 0 && (
                <li className="py-6 text-center text-[13.5px] text-ink-muted">
                  Nothing logged yet.
                </li>
              )}
            </ul>
            <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
              Amounts and categories are stored against an anonymous session. Driflare never asks
              for a bank connection or an account number.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
