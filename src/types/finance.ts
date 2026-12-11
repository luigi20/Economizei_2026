export type TransactionKind = 'expense' | 'income';

export type BudgetGroup = 'essentials' | 'lifestyle' | 'savings';

export type AppSection = 'overview' | 'transactions' | 'analytics' | 'tips';

export interface TransactionRecord {
  id: string;
  ownerId: string;
  kind: TransactionKind;
  description: string;
  category: string;
  amount: number;
  month: string; // YYYY-MM
  date: string;  // YYYY-MM-DD
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ExpenseCategory {
  id: string;
  ownerId?: string;
  name: string;
  group: BudgetGroup;
  idealPercent: number;
  isDefault?: boolean;
}

export const SCHEMA_LIMITS = {
  ID_MAX_LEN: 128,
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  DISPLAY_NAME_MAX_LEN: 100,
  EMAIL_MAX_LEN: 200,
  DESCRIPTION_MAX_LEN: 120,
  CATEGORY_MAX_LEN: 60,
  CATEGORY_NAME_MAX_LEN: 50,
  MAX_AMOUNT: 100_000_000,
  MONTH_REGEX: /^\d{4}-(0[1-9]|1[0-2])$/,
  DATE_REGEX: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
} as const;

export const DEFAULT_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { id: 'moradia', name: 'Moradia', group: 'essentials', idealPercent: 25, isDefault: true },
  { id: 'alimentacao', name: 'Alimentação', group: 'essentials', idealPercent: 12, isDefault: true },
  { id: 'transporte', name: 'Transporte', group: 'essentials', idealPercent: 8, isDefault: true },
  { id: 'saude', name: 'Saúde', group: 'essentials', idealPercent: 5, isDefault: true },
  { id: 'educacao', name: 'Educação', group: 'essentials', idealPercent: 5, isDefault: true },
  { id: 'lazer', name: 'Lazer', group: 'lifestyle', idealPercent: 10, isDefault: true },
  { id: 'assinaturas', name: 'Assinaturas', group: 'lifestyle', idealPercent: 5, isDefault: true },
  { id: 'compras', name: 'Compras', group: 'lifestyle', idealPercent: 10, isDefault: true },
];

export const INCOME_CATEGORIES: string[] = [
  'Salário',
  'Freelance / Extra',
  'Rendimentos',
  'Benefícios',
  'Vendas',
  'Outras Receitas',
];

export const BUDGET_GROUP_LABELS: Record<BudgetGroup, { title: string; targetPercent: number; description: string }> = {
  essentials: {
    title: 'Essenciais (50%)',
    targetPercent: 50,
    description: 'Moradia, alimentação básica, transporte, saúde e educação.',
  },
  lifestyle: {
    title: 'Estilo de Vida (30%)',
    targetPercent: 30,
    description: 'Lazer, restaurantes, assinaturas e compras não essenciais.',
  },
  savings: {
    title: 'Reserva e Economia (20%)',
    targetPercent: 20,
    description: 'Meta recomendada mensal para reserva de emergência e investimentos.',
  },
};
