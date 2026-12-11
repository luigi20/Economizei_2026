import { useState } from 'react';
import { CheckCircle2, Lightbulb, PiggyBank, TrendingDown } from 'lucide-react';
import { formatBRL, MonthlyAnalytics } from '../lib/analytics';

interface SavingsTipsPanelProps {
  analytics: MonthlyAnalytics;
}

export function SavingsTipsPanel({ analytics }: SavingsTipsPanelProps) {
  const [cutPercent, setCutPercent] = useState<number>(15);

  const { tips, potentialMonthlySavings, totalExpenses, netBalance, idealSavingsTarget } =
    analytics;

  // Variable / controllable expenses (lifestyle + Alimentação/Transporte) for simulation
  const controllableSpend = analytics.categoryBreakdown
    .filter((c) => c.group === 'lifestyle' || c.name === 'Alimentação' || c.name === 'Transporte')
    .reduce((sum, c) => sum + c.actualAmount, 0);

  const simulatedMonthlyExtra = controllableSpend * (cutPercent / 100);
  const simulatedAnnualTotal = (Math.max(0, netBalance) + simulatedMonthlyExtra) * 12;

  return (
    <section
      aria-label="Dicas personalizadas para economizar"
      className="grid grid-cols-1 xl:grid-cols-12 gap-6"
    >
      {/* Left: Personalized Actionable Tips */}
      <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Dicas para Diminuir Gastos e Economizar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Recomendações geradas a partir dos seus maiores desvios em relação à sua renda mensal.
            </p>
          </div>
          {potentialMonthlySavings > 0 && (
            <div className="text-right shrink-0">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                Potencial de ajuste mensal
              </span>
              <span className="text-sm font-bold font-mono-num text-blue-600 dark:text-blue-400">
                {formatBRL(potentialMonthlySavings)} / mês
              </span>
            </div>
          )}
        </div>

        <div className="space-y-3.5">
          {tips.map((tip) => {
            const isPositive = tip.severity === 'positive';
            const isHigh = tip.severity === 'high';

            return (
              <article
                key={tip.id}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {isPositive ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Lightbulb
                        className={`w-4 h-4 shrink-0 ${
                          isHigh
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-blue-600 dark:text-blue-400'
                        }`}
                      />
                    )}
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {tip.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{tip.category}</span>
                    {tip.estimatedMonthlySaving > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num font-semibold text-blue-600 dark:text-blue-400">
                          Economia até {formatBRL(tip.estimatedMonthlySaving)}/mês
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {tip.reason}
                </p>
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  Como agir: <span className="font-normal text-slate-600 dark:text-slate-300">{tip.action}</span>
                </p>
              </article>
            );
          })}
        </div>
      </div>

      {/* Right: Interactive Savings Simulator */}
      <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 flex flex-col justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <PiggyBank className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Simulador de Economia
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Veja quanto você acumula em 1 ano reduzindo seus gastos variáveis (lazer, assinaturas, compras, alimentação fora e transporte).
          </p>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="savings-cut-range"
                className="font-medium text-slate-700 dark:text-slate-200"
              >
                Meta de redução em gastos variáveis
              </label>
              <span className="font-mono-num font-bold text-blue-600 dark:text-blue-400">
                -{cutPercent}%
              </span>
            </div>
            <input
              id="savings-cut-range"
              type="range"
              min={5}
              max={40}
              step={5}
              value={cutPercent}
              onChange={(e) => setCutPercent(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
              <span>5% (leve)</span>
              <span>20% (moderado)</span>
              <span>40% (intenso)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Economia extra mensal
              </span>
              <p className="text-lg font-bold font-mono-num text-blue-600 dark:text-blue-400">
                +{formatBRL(simulatedMonthlyExtra)}
              </p>
            </div>
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Acumulado em 12 meses
              </span>
              <p className="text-lg font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
                {formatBRL(simulatedAnnualTotal)}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
          <TrendingDown className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {totalExpenses > 0 ? (
              <>
                Seus gastos variáveis somam{' '}
                <strong className="font-mono-num">{formatBRL(controllableSpend)}</strong> este mês.
                {idealSavingsTarget > 0 && (
                  <>
                    {' '}
                    Sua meta de reserva ideal é{' '}
                    <strong className="font-mono-num">{formatBRL(idealSavingsTarget)}/mês</strong>.
                  </>
                )}
              </>
            ) : (
              'Adicione seus gastos do mês para simular o impacto real das reduções.'
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
