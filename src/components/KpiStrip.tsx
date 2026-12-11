import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { formatBRL, MonthlyAnalytics } from '../lib/analytics';

interface KpiStripProps {
  analytics: MonthlyAnalytics;
}

export function KpiStrip({ analytics }: KpiStripProps) {
  const {
    totalIncome,
    totalExpenses,
    netBalance,
    savingsRate,
    idealMaxExpense,
    idealSavingsTarget,
    expenseToIncomeRatio,
    overallStatus,
  } = analytics;

  const statusMeta = {
    ok: {
      label: 'Dentro do ideal',
      textClass: 'text-emerald-700 dark:text-emerald-400',
      Icon: CheckCircle2,
    },
    warning: {
      label: 'Atenção ao limite',
      textClass: 'text-amber-700 dark:text-amber-400',
      Icon: AlertTriangle,
    },
    over: {
      label: 'Acima da renda',
      textClass: 'text-red-700 dark:text-red-400',
      Icon: AlertTriangle,
    },
    'no-income': {
      label: 'Informe suas receitas',
      textClass: 'text-slate-600 dark:text-slate-400',
      Icon: Info,
    },
  }[overallStatus];

  const StatusIcon = statusMeta.Icon;

  return (
    <section
      aria-label="Resumo financeiro do mês"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Receitas do Mês
        </span>
        <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
          {formatBRL(totalIncome)}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Base para cálculo do gasto indicado
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Gastos do Mês
          </span>
          <span className={`inline-flex items-center gap-1 text-xs font-medium ${statusMeta.textClass}`}>
            <StatusIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{statusMeta.label}</span>
          </span>
        </div>
        <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
          {formatBRL(totalExpenses)}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
          {totalIncome > 0
            ? `${expenseToIncomeRatio.toFixed(1)}% da renda utilizada`
            : 'Sem receitas registradas'}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Saldo e Economia Real
        </span>
        <p
          className={`text-2xl font-bold font-mono-num ${
            netBalance >= 0
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-red-600 dark:text-red-400'
          }`}
        >
          {formatBRL(netBalance)}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
          {totalIncome > 0
            ? `Taxa de poupança: ${savingsRate.toFixed(1)}% (meta 20%)`
            : 'Registre entradas para acompanhar'}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Gasto Máximo Indicado (80%)
        </span>
        <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
          {formatBRL(idealMaxExpense)}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
          Reserva recomendada: {formatBRL(idealSavingsTarget)}
        </p>
      </div>
    </section>
  );
}
