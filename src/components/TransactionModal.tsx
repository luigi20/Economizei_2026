import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ExpenseCategory,
  INCOME_CATEGORIES,
  SCHEMA_LIMITS,
  TransactionKind,
  TransactionRecord,
} from '../types/finance';

interface TransactionModalProps {
  open: boolean;
  initialTransaction: TransactionRecord | null;
  defaultKind: TransactionKind;
  defaultMonth: string;
  expenseCategories: ExpenseCategory[];
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    kind: TransactionKind;
    description: string;
    category: string;
    amount: number;
    month: string;
    date: string;
  }) => Promise<void> | void;
}

export function TransactionModal({
  open,
  initialTransaction,
  defaultKind,
  defaultMonth,
  expenseCategories,
  onClose,
  onSave,
}: TransactionModalProps) {
  const [kind, setKind] = useState<TransactionKind>(defaultKind);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [date, setDate] = useState(`${defaultMonth}-10`);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialTransaction) {
      setKind(initialTransaction.kind);
      setDescription(initialTransaction.description);
      setCategory(initialTransaction.category);
      setAmountInput(String(initialTransaction.amount));
      setDate(initialTransaction.date);
    } else {
      setKind(defaultKind);
      setDescription('');
      setCategory(
        defaultKind === 'expense'
          ? expenseCategories[0]?.name || 'Alimentação'
          : INCOME_CATEGORIES[0]
      );
      setAmountInput('');
      setDate(`${defaultMonth}-10`);
    }
    setError(null);
    setSaving(false);
  }, [open, initialTransaction, defaultKind, defaultMonth, expenseCategories]);

  if (!open) return null;

  const categoryOptions =
    kind === 'expense'
      ? expenseCategories.map((c) => c.name)
      : INCOME_CATEGORIES;

  const handleKindChange = (newKind: TransactionKind) => {
    setKind(newKind);
    const nextList =
      newKind === 'expense'
        ? expenseCategories.map((c) => c.name)
        : INCOME_CATEGORIES;
    if (!nextList.includes(category)) {
      setCategory(nextList[0] || '');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDesc = description.trim();
    const parsedAmount = Number(amountInput.replace(',', '.'));
    const derivedMonth = date.slice(0, 7);

    if (!cleanDesc || cleanDesc.length > SCHEMA_LIMITS.DESCRIPTION_MAX_LEN) {
      setError(`Informe uma descrição com até ${SCHEMA_LIMITS.DESCRIPTION_MAX_LEN} caracteres.`);
      return;
    }
    if (!category || category.length > SCHEMA_LIMITS.CATEGORY_MAX_LEN) {
      setError('Selecione uma categoria válida.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > SCHEMA_LIMITS.MAX_AMOUNT) {
      setError('Informe um valor positivo válido em reais.');
      return;
    }
    if (!SCHEMA_LIMITS.DATE_REGEX.test(date) || !SCHEMA_LIMITS.MONTH_REGEX.test(derivedMonth)) {
      setError('Informe uma data válida.');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await onSave({
        id: initialTransaction?.id,
        kind,
        description: cleanDesc,
        category,
        amount: Math.round(parsedAmount * 100) / 100,
        month: derivedMonth,
        date,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar lançamento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2
            id="tx-modal-title"
            className="text-lg font-bold text-slate-900 dark:text-slate-100"
          >
            {initialTransaction ? 'Editar Lançamento' : 'Novo Lançamento'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => handleKindChange('expense')}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                kind === 'expense'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Gasto
            </button>
            <button
              type="button"
              onClick={() => handleKindChange('income')}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                kind === 'income'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Receita
            </button>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="tx-desc"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Descrição
            </label>
            <input
              id="tx-desc"
              type="text"
              maxLength={SCHEMA_LIMITS.DESCRIPTION_MAX_LEN}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={kind === 'expense' ? 'Ex.: Supermercado do mês' : 'Ex.: Salário líquido'}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="tx-category"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {kind === 'expense' ? 'Tipo de Gasto' : 'Tipo de Receita'}
              </label>
              <select
                id="tx-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {categoryOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="tx-amount"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Valor (R$)
              </label>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="0,00"
                className="w-full px-3 py-2 text-sm font-mono-num bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="tx-date"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Data do Lançamento
            </label>
            <input
              id="tx-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-num bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
