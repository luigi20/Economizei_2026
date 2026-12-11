import {
  BUDGET_GROUP_LABELS,
  BudgetGroup,
  ExpenseCategory,
  TransactionRecord,
} from '../types/finance';

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const MONTH_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format((Number.isFinite(value) ? value : 0) / 100);
}

export function formatMonthLong(yyyyMm: string): string {
  const [y, m] = yyyyMm.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return yyyyMm;
  return `${MONTH_NAMES_PT[m - 1]} de ${y}`;
}

export function formatMonthShort(yyyyMm: string): string {
  const [y, m] = yyyyMm.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return yyyyMm;
  return `${MONTH_SHORT_PT[m - 1]}/${String(y).slice(-2)}`;
}

export function shiftMonth(yyyyMm: string, delta: number): string {
  const [y, m] = yyyyMm.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export type BudgetStatus = 'ok' | 'warning' | 'over' | 'no-income';

export interface CategoryBreakdownItem {
  name: string;
  group: BudgetGroup;
  actualAmount: number;
  idealPercent: number;
  idealAmount: number;
  percentOfIncome: number;
  percentOfExpenses: number;
  deltaAmount: number; // positive means spent MORE than ideal
  status: BudgetStatus;
}

export interface GroupBreakdownItem {
  group: BudgetGroup;
  title: string;
  description: string;
  targetPercent: number;
  targetAmount: number;
  actualAmount: number;
  actualPercent: number;
  status: BudgetStatus;
}

export interface MonthlyTrendPoint {
  month: string;
  label: string;
  income: number;
  expenses: number;
  savings: number;
  idealMaxExpense: number;
  savingsRate: number;
}

export interface SavingsTip {
  id: string;
  category: string;
  severity: 'high' | 'medium' | 'positive';
  title: string;
  reason: string;
  action: string;
  estimatedMonthlySaving: number;
}

export interface MonthlyAnalytics {
  month: string;
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  savingsRate: number;
  idealMaxExpense: number; // 80% of income
  idealSavingsTarget: number; // 20% of income
  expenseToIncomeRatio: number;
  overallStatus: BudgetStatus;
  categoryBreakdown: CategoryBreakdownItem[];
  groupBreakdown: GroupBreakdownItem[];
  tips: SavingsTip[];
  potentialMonthlySavings: number;
}

const CATEGORY_ADVICE_BANK: Record<string, { title: string; action: string }> = {
  Moradia: {
    title: 'Revise custos fixos de habitação e energia',
    action:
      'Avalie renegociar o aluguel ou condomínio, troque lâmpadas por LED, desligue aparelhos em stand-by e revise planos de internet/TV para reduzir a conta fixa.',
  },
  Alimentação: {
    title: 'Planeje cardápio semanal e reduza pedidos por aplicativo',
    action:
      'Monte uma lista de compras fechada antes de ir ao mercado, priorize itens da estação e limite delivery a ocasiões específicas da semana.',
  },
  Transporte: {
    title: 'Otimize deslocamentos e gastos com combustível/aplicativos',
    action:
      'Agrupe tarefas em uma única saída, compare transporte público em horários de pico e acompanhe o gasto semanal com corridas por aplicativo.',
  },
  Saúde: {
    title: 'Pesquise genéricos e use benefícios do plano',
    action:
      'Consulte medicamentos genéricos em farmácias com programa de desconto e verifique reembolsos ou atendimentos preventivos cobertos pelo seu plano.',
  },
  Educação: {
    title: 'Concentre investimentos educacionais no objetivo atual',
    action:
      'Evite acumular cursos simultâneos pagos; conclua uma formação por vez e aproveite acervos gratuitos ou bolsas parciais.',
  },
  Lazer: {
    title: 'Defina um teto semanal para saídas e entretenimento',
    action:
      'Separe um valor fixo para lazer no início do mês, explore programas gratuitos na cidade e alterne jantares fora com encontros em casa.',
  },
  Assinaturas: {
    title: 'Faça uma auditoria imediata de assinaturas recorrentes',
    action:
      'Cancele serviços de streaming, aplicativos ou clubes pouco usados nos últimos 30 dias e avalie planos anuais ou compartilhados apenas para o essencial.',
  },
  Compras: {
    title: 'Aplique a regra das 48 horas antes de comprar',
    action:
      'Espere 2 dias antes de finalizar compras não essenciais e evite parcelamentos longos que comprometem a renda dos próximos meses.',
  },
};

export function calculateMonthlyAnalytics(
  transactions: TransactionRecord[],
  categories: ExpenseCategory[],
  selectedMonth: string
): MonthlyAnalytics {
  const monthTx = transactions.filter((t) => t.month === selectedMonth);
  const totalIncome = monthTx
    .filter((t) => t.kind === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = monthTx
    .filter((t) => t.kind === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;
  const idealMaxExpense = totalIncome * 0.8;
  const idealSavingsTarget = totalIncome * 0.2;
  const expenseToIncomeRatio = totalIncome > 0 ? (totalExpenses / totalIncome) * 100 : 0;

  let overallStatus: BudgetStatus = 'no-income';
  if (totalIncome > 0) {
    if (totalExpenses <= idealMaxExpense) {
      overallStatus = 'ok';
    } else if (totalExpenses <= totalIncome) {
      overallStatus = 'warning';
    } else {
      overallStatus = 'over';
    }
  }

  // Build map of categories including any ad-hoc categories present in transactions
  const categoryMap = new Map<string, ExpenseCategory>();
  for (const cat of categories) {
    categoryMap.set(cat.name, cat);
  }
  for (const tx of monthTx) {
    if (tx.kind === 'expense' && !categoryMap.has(tx.category)) {
      categoryMap.set(tx.category, {
        id: tx.category.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        name: tx.category,
        group: 'lifestyle',
        idealPercent: 5,
      });
    }
  }

  // Normalize ideal percents if custom categories push total ideal expenses above 80%
  const allExpenseCats = Array.from(categoryMap.values()).filter((c) => c.group !== 'savings');
  const rawIdealSum = allExpenseCats.reduce((acc, c) => acc + c.idealPercent, 0);
  const scaleFactor = rawIdealSum > 80 && rawIdealSum > 0 ? 80 / rawIdealSum : 1;

  const spendByCategory = new Map<string, number>();
  for (const tx of monthTx) {
    if (tx.kind === 'expense') {
      spendByCategory.set(tx.category, (spendByCategory.get(tx.category) || 0) + tx.amount);
    }
  }

  const categoryBreakdown: CategoryBreakdownItem[] = allExpenseCats
    .map((cat) => {
      const actualAmount = spendByCategory.get(cat.name) || 0;
      const effectiveIdealPct = cat.idealPercent * scaleFactor;
      const idealAmount = totalIncome * (effectiveIdealPct / 100);
      const percentOfIncome = totalIncome > 0 ? (actualAmount / totalIncome) * 100 : 0;
      const percentOfExpenses = totalExpenses > 0 ? (actualAmount / totalExpenses) * 100 : 0;
      const deltaAmount = actualAmount - idealAmount;

      let status: BudgetStatus = 'no-income';
      if (totalIncome > 0) {
        if (actualAmount <= idealAmount) {
          status = 'ok';
        } else if (actualAmount <= idealAmount * 1.15) {
          status = 'warning';
        } else {
          status = 'over';
        }
      }

      return {
        name: cat.name,
        group: cat.group,
        actualAmount,
        idealPercent: effectiveIdealPct,
        idealAmount,
        percentOfIncome,
        percentOfExpenses,
        deltaAmount,
        status,
      };
    })
    .filter((item) => item.actualAmount > 0 || item.idealPercent > 0)
    .sort((a, b) => b.actualAmount - a.actualAmount);

  // 50-30-20 Group Breakdown
  const groupTotals: Record<BudgetGroup, number> = {
    essentials: 0,
    lifestyle: 0,
    savings: Math.max(0, netBalance),
  };

  for (const item of categoryBreakdown) {
    if (item.group === 'essentials') groupTotals.essentials += item.actualAmount;
    if (item.group === 'lifestyle') groupTotals.lifestyle += item.actualAmount;
  }

  const groupBreakdown: GroupBreakdownItem[] = (['essentials', 'lifestyle', 'savings'] as BudgetGroup[]).map(
    (group) => {
      const meta = BUDGET_GROUP_LABELS[group];
      const targetAmount = totalIncome * (meta.targetPercent / 100);
      const actualAmount = groupTotals[group];
      const actualPercent = totalIncome > 0 ? (actualAmount / totalIncome) * 100 : 0;

      let status: BudgetStatus = 'no-income';
      if (totalIncome > 0) {
        if (group === 'savings') {
          if (actualAmount >= targetAmount) status = 'ok';
          else if (actualAmount >= targetAmount * 0.5) status = 'warning';
          else status = 'over';
        } else {
          if (actualAmount <= targetAmount) status = 'ok';
          else if (actualAmount <= targetAmount * 1.1) status = 'warning';
          else status = 'over';
        }
      }

      return {
        group,
        title: meta.title,
        description: meta.description,
        targetPercent: meta.targetPercent,
        targetAmount,
        actualAmount,
        actualPercent,
        status,
      };
    }
  );

  // Smart Personalized Savings Tips
  const tips: SavingsTip[] = [];

  if (totalIncome <= 0) {
    tips.push({
      id: 'add-income',
      category: 'Receitas',
      severity: 'medium',
      title: 'Cadastre suas receitas do mês para liberar o limite ideal',
      reason: 'Ainda não há receitas registradas neste mês para calcular o quanto é indicado gastar por categoria.',
      action: 'Clique em "Novo Lançamento" e informe seu salário ou ganhos do mês para ativar o orçamento 50-30-20.',
      estimatedMonthlySaving: 0,
    });
  } else {
    const overspentCategories = categoryBreakdown
      .filter((c) => c.actualAmount > 0 && c.deltaAmount > 0)
      .sort((a, b) => b.deltaAmount - a.deltaAmount);

    for (const item of overspentCategories.slice(0, 4)) {
      const preset = CATEGORY_ADVICE_BANK[item.name];
      const severity: 'high' | 'medium' = item.deltaAmount > item.idealAmount * 0.25 ? 'high' : 'medium';
      const suggestedCut = Math.round(item.deltaAmount * 100) / 100;

      tips.push({
        id: `tip-${item.name}`,
        category: item.name,
        severity,
        title: preset ? preset.title : `Reduza gastos excedentes em ${item.name}`,
        reason: `Você gastou ${formatBRL(item.actualAmount)} (${item.percentOfIncome.toFixed(1)}% da renda), enquanto o indicado para sua renda é até ${formatBRL(item.idealAmount)} (${item.idealPercent.toFixed(0)}%).`,
        action: preset
          ? preset.action
          : `Estabeleça um teto semanal para ${item.name} e corte compras por impulso para voltar ao limite indicado.`,
        estimatedMonthlySaving: suggestedCut,
      });
    }

    if (netBalance < idealSavingsTarget) {
      const gap = idealSavingsTarget - Math.max(0, netBalance);
      tips.push({
        id: 'tip-pay-yourself-first',
        category: 'Reserva (20%)',
        severity: netBalance < 0 ? 'high' : 'medium',
        title: 'Automatize sua reserva logo ao receber a renda',
        reason:
          netBalance < 0
            ? `Seus gastos superaram suas receitas em ${formatBRL(Math.abs(netBalance))} este mês.`
            : `Você economizou ${formatBRL(netBalance)} (${savingsRate.toFixed(1)}%), faltando ${formatBRL(gap)} para atingir a meta recomendada de 20%.`,
        action:
          'No dia do pagamento, transfira ao menos 10% a 20% para uma conta separada ou reserva com liquidez diária antes de iniciar os gastos do mês.',
        estimatedMonthlySaving: Math.max(0, Math.round(gap * 100) / 100),
      });
    }

    if (tips.length === 0 && totalExpenses > 0) {
      tips.push({
        id: 'tip-healthy-budget',
        category: 'Parabéns',
        severity: 'positive',
        title: 'Seus gastos estão equilibrados dentro do recomendado',
        reason: `Você utilizou ${expenseToIncomeRatio.toFixed(1)}% da sua renda e poupou ${formatBRL(netBalance)} neste mês.`,
        action:
          'Mantenha a consistência direcionando o excedente economizado para reserva de emergência ou metas de médio e longo prazo.',
        estimatedMonthlySaving: 0,
      });
    }
  }

  const potentialMonthlySavings = categoryBreakdown
    .filter((c) => c.deltaAmount > 0)
    .reduce((sum, c) => sum + c.deltaAmount, 0);

  return {
    month: selectedMonth,
    totalIncome,
    totalExpenses,
    netBalance,
    savingsRate,
    idealMaxExpense,
    idealSavingsTarget,
    expenseToIncomeRatio,
    overallStatus,
    categoryBreakdown,
    groupBreakdown,
    tips,
    potentialMonthlySavings,
  };
}

export function getSixMonthTrend(
  transactions: TransactionRecord[],
  anchorMonth: string
): MonthlyTrendPoint[] {
  const points: MonthlyTrendPoint[] = [];
  for (let i = -5; i <= 0; i++) {
    const month = shiftMonth(anchorMonth, i);
    const monthTx = transactions.filter((t) => t.month === month);
    const income = monthTx
      .filter((t) => t.kind === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = monthTx
      .filter((t) => t.kind === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const savings = income - expenses;
    const idealMaxExpense = income * 0.8;
    const savingsRate = income > 0 ? (savings / income) * 100 : 0;

    points.push({
      month,
      label: formatMonthShort(month),
      income,
      expenses,
      savings,
      idealMaxExpense,
      savingsRate,
    });
  }
  return points;
}
