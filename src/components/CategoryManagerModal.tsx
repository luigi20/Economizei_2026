import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { BudgetGroup, ExpenseCategory, SCHEMA_LIMITS } from '../types/finance';

interface CategoryManagerModalProps {
  open: boolean;
  categories: ExpenseCategory[];
  onClose: () => void;
  onAddCategory: (payload: {
    name: string;
    group: BudgetGroup;
    idealPercent: number;
  }) => Promise<void> | void;
  onDeleteCategory: (cat: ExpenseCategory) => Promise<void> | void;
}

export function CategoryManagerModal({
  open,
  categories,
  onClose,
  onAddCategory,
  onDeleteCategory,
}: CategoryManagerModalProps) {
  const [name, setName] = useState('');
  const [group, setGroup] = useState<BudgetGroup>('lifestyle');
  const [idealPercent, setIdealPercent] = useState('5');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const pct = Number(idealPercent);

    if (!cleanName || cleanName.length > SCHEMA_LIMITS.CATEGORY_NAME_MAX_LEN) {
      setError(`Informe um nome com até ${SCHEMA_LIMITS.CATEGORY_NAME_MAX_LEN} caracteres.`);
      return;
    }
    if (categories.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
      setError('Já existe um tipo de gasto com esse nome.');
      return;
    }
    if (!Number.isFinite(pct) || pct < 1 || pct > 80) {
      setError('Informe um percentual indicado entre 1% e 80%.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await onAddCategory({ name: cleanName, group, idealPercent: pct });
      setName('');
      setIdealPercent('5');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar categoria.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cat-modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="cat-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              Tipos de Gasto
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personalize as categorias e o percentual indicado de cada uma sobre sua renda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-3"
        >
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Adicionar novo tipo de gasto
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.CATEGORY_NAME_MAX_LEN}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Pets, Academia..."
              aria-label="Nome do novo tipo de gasto"
              className="sm:col-span-5 px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value as BudgetGroup)}
              aria-label="Grupo orçamentário"
              className="sm:col-span-4 px-2.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="essentials">Essencial</option>
              <option value="lifestyle">Estilo de Vida</option>
            </select>
            <div className="sm:col-span-3 flex items-center gap-1">
              <input
                type="number"
                min={1}
                max={80}
                value={idealPercent}
                onChange={(e) => setIdealPercent(e.target.value)}
                aria-label="Percentual indicado da renda"
                className="w-full px-2.5 py-2 text-sm font-mono-num bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">%</span>
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{submitting ? 'Adicionando...' : 'Adicionar tipo'}</span>
          </button>
        </form>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="py-2.5 flex items-center justify-between gap-3 text-sm"
            >
              <div className="min-w-0">
                <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                  {cat.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {cat.group === 'essentials' ? 'Essencial' : 'Estilo de vida'} · Indicado: até{' '}
                  <span className="font-mono-num">{cat.idealPercent}%</span> da renda
                </p>
              </div>
              {!cat.isDefault ? (
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat)}
                  aria-label={`Remover ${cat.name}`}
                  className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              ) : (
                <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0">
                  Padrão
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
