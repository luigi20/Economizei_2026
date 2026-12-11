import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { formatBRL, MonthlyAnalytics } from '../lib/analytics';

interface CategoryAnalysisProps {
  analytics: MonthlyAnalytics;
  onAddIncomeClick: () => void;
}

export function CategoryAnalysis({ analytics, onAddIncomeClick }: CategoryAnalysisProps) {
  const { totalIncome, totalExpenses, categoryBreakdown, groupBreakdown } = analytics;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Left: Detailed spend vs recommended per expense type */}
      <section
        aria-label="Gastos por tipo comparados ao valor indicado"
        className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Gasto Real vs. Indicado por Tipo
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Quanto você gastou em cada categoria comparado ao teto recomendado para sua renda mensal.
            </p>
          </div>
          <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400 shrink-0">
            Total gasto: {formatBRL(totalExpenses)}
          </span>
        </div>

        {totalIncome <= 0 && (
          <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                Adicione suas receitas deste mês para calcular o valor indicado (em R$) para cada tipo de gasto.
              </p>
            </div>
            <button
              type="button"
              onClick={onAddIncomeClick}
              className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Adicionar receita
            </button>
          </div>
        )}

        {categoryBreakdown.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Nenhum gasto registrado neste mês ainda.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {categoryBreakdown.map((item) => {
              const barMax = Math.max(item.actualAmount, item.idealAmount, 1);
              const actualWidth = Math.min(100, (item.actualAmount / barMax) * 100);
              const idealMarkerLeft = Math.min(100, (item.idealAmount / barMax) * 100);

              const barColor =
                item.status === 'over'
                  ? 'bg-red-500 dark:bg-red-400'
                  : item.status === 'warning'
                  ? 'bg-amber-500 dark:bg-amber-400'
                  : 'bg-blue-600 dark:bg-blue-500';

              return (
                <div key={item.name} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.name}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {item.group === 'essentials' ? 'Essencial' : 'Estilo de vida'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-mono-num shrink-0">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatBRL(item.actualAmount)}
                      </span>
                      {totalIncome > 0 && (
                        <span className="text-slate-500 dark:text-slate-400">
                          / indicado {formatBRL(item.idealAmount)} ({item.idealPercent.toFixed(0)}%)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Progress bar with recommended limit marker */}
                  <div className="relative h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-visible">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                      style={{ width: `${actualWidth}%` }}
                    />
                    {totalIncome > 0 && item.idealAmount > 0 && (
                      <div
                        title={`Limite indicado: ${formatBRL(item.idealAmount)}`}
                        className="absolute -top-1 bottom-[-4px] w-0.5 bg-slate-700 dark:bg-slate-200"
                        style={{ left: `${idealMarkerLeft}%` }}
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-mono-num">
                      {totalIncome > 0
                        ? `${item.percentOfIncome.toFixed(1)}% da renda`
                        : `${item.percentOfExpenses.toFixed(1)}% dos gastos`}
                    </span>

                    {totalIncome > 0 && (
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          item.status === 'over'
                            ? 'text-red-600 dark:text-red-400'
                            : item.status === 'warning'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {item.status === 'ok' ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              Dentro do indicado ({formatBRL(Math.abs(item.deltaAmount))} abaixo)
                            </span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              Acima do indicado em {formatBRL(item.deltaAmount)}
                            </span>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Right: 50-30-20 Budget Rule Comparison */}
      <section
        aria-label="Distribuição recomendada pela regra 50-30-20"
        className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 flex flex-col justify-between"
      >
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Divisão Indicada da Renda (50 · 30 · 20)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Referência financeira saudável para equilibrar necessidades, qualidade de vida e economia mensal.
          </p>
        </div>

        <div className="space-y-5">
          {groupBreakdown.map((g) => {
            const isSavings = g.group === 'savings';
            const fillPercent =
              totalIncome > 0
                ? Math.min(100, (g.actualPercent / Math.max(g.targetPercent, 1)) * 100)
                : 0;

            const fillColor =
              g.status === 'over'
                ? 'bg-red-500 dark:bg-red-400'
                : g.status === 'warning'
                ? 'bg-amber-500 dark:bg-amber-400'
                : isSavings
                ? 'bg-emerald-600 dark:bg-emerald-500'
                : 'bg-blue-600 dark:bg-blue-500';

            const statusText =
              g.status === 'no-income'
                ? 'Aguardando receita'
                : isSavings
                ? g.status === 'ok'
                  ? 'Meta atingida'
                  : 'Abaixo da meta'
                : g.status === 'ok'
                ? 'Equilibrado'
                : 'Acima do ideal';

            return (
              <div
                key={g.group}
                className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {g.title}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      g.status === 'over'
                        ? 'text-red-600 dark:text-red-400'
                        : g.status === 'warning'
                        ? 'text-amber-700 dark:text-amber-400'
                        : g.status === 'ok'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {statusText}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {g.description}
                </p>

                <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${fillColor}`}
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-mono-num pt-0.5">
                  <span className="text-slate-700 dark:text-slate-200">
                    Real: <strong>{formatBRL(g.actualAmount)}</strong> ({g.actualPercent.toFixed(1)}%)
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Indicado: {formatBRL(g.targetAmount)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
