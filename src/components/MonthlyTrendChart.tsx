import { useState } from 'react';
import { formatBRL, MonthlyTrendPoint } from '../lib/analytics';

interface MonthlyTrendChartProps {
  data: MonthlyTrendPoint[];
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
}

export function MonthlyTrendChart({
  data,
  selectedMonth,
  onSelectMonth,
}: MonthlyTrendChartProps) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const maxVal = Math.max(
    1000,
    ...data.flatMap((d) => [d.income, d.expenses, d.idealMaxExpense])
  );

  const niceMax = Math.ceil(maxVal / 1000) * 1000;
  const chartHeight = 220;
  const chartWidth = 640;
  const padLeft = 72;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 34;
  const plotW = chartWidth - padLeft - padRight;
  const plotH = chartHeight - padTop - padBottom;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    value: niceMax * t,
    y: padTop + plotH - plotH * t,
  }));

  const groupWidth = plotW / data.length;
  const barWidth = Math.min(24, Math.max(14, groupWidth * 0.24));

  const activePoint =
    data.find((d) => d.month === (hoveredMonth || selectedMonth)) || data[data.length - 1];

  return (
    <section
      aria-label="Evolução mensal de receitas e gastos"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Evolução Mês a Mês
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Compare receitas, gastos reais e o limite indicado de 80% nos últimos 6 meses. Clique em um mês para detalhar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-blue-600 dark:bg-blue-500 inline-block" />
            <span>Receitas</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-slate-400 dark:bg-slate-500 inline-block" />
            <span>Gastos</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-amber-500 inline-block" />
            <span>Limite indicado (80%)</span>
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full min-w-[500px] h-auto select-none"
          role="img"
          aria-label="Gráfico de barras comparando receitas e gastos dos últimos 6 meses"
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                x2={chartWidth - padRight}
                y1={tick.y}
                y2={tick.y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth={1}
              />
              <text
                x={padLeft - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono-num"
              >
                {tick.value === 0
                  ? 'R$ 0'
                  : `R$ ${(tick.value / 1000).toFixed(tick.value % 1000 === 0 ? 0 : 1)}k`}
              </text>
            </g>
          ))}

          {/* Month groups */}
          {data.map((point, i) => {
            const centerX = padLeft + i * groupWidth + groupWidth / 2;
            const incH = (point.income / niceMax) * plotH;
            const expH = (point.expenses / niceMax) * plotH;
            const idealY = padTop + plotH - (point.idealMaxExpense / niceMax) * plotH;

            const isSelected = point.month === selectedMonth;
            const isOverIdeal = point.income > 0 && point.expenses > point.idealMaxExpense;

            return (
              <g
                key={point.month}
                onMouseEnter={() => setHoveredMonth(point.month)}
                onMouseLeave={() => setHoveredMonth(null)}
                onClick={() => onSelectMonth(point.month)}
                className="cursor-pointer"
              >
                {/* Highlight background for selected or hovered month */}
                <rect
                  x={padLeft + i * groupWidth + 4}
                  y={padTop}
                  width={groupWidth - 8}
                  height={plotH}
                  rx={6}
                  className={
                    isSelected
                      ? 'fill-blue-50/70 dark:fill-blue-950/35'
                      : 'fill-transparent hover:fill-slate-100/60 dark:hover:fill-slate-800/40'
                  }
                />

                {/* Income bar */}
                <rect
                  x={centerX - barWidth - 3}
                  y={padTop + plotH - incH}
                  width={barWidth}
                  height={Math.max(0, incH)}
                  rx={3}
                  className="fill-blue-600 dark:fill-blue-500 transition-opacity duration-150"
                />

                {/* Expense bar */}
                <rect
                  x={centerX + 3}
                  y={padTop + plotH - expH}
                  width={barWidth}
                  height={Math.max(0, expH)}
                  rx={3}
                  className={
                    isOverIdeal
                      ? 'fill-red-500 dark:fill-red-400 transition-opacity duration-150'
                      : 'fill-slate-400 dark:fill-slate-500 transition-opacity duration-150'
                  }
                />

                {/* Ideal 80% threshold marker */}
                {point.income > 0 && (
                  <line
                    x1={centerX - barWidth - 6}
                    x2={centerX + barWidth + 6}
                    y1={idealY}
                    y2={idealY}
                    className="stroke-amber-500 dark:stroke-amber-400"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                )}

                {/* Month label */}
                <text
                  x={centerX}
                  y={chartHeight - 10}
                  textAnchor="middle"
                  className={`text-[11px] font-medium ${
                    isSelected
                      ? 'fill-blue-600 dark:fill-blue-400 font-semibold'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected / Hovered month numeric readout */}
      {activePoint && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {activePoint.label}
            </span>
            <span className="text-slate-600 dark:text-slate-300 font-mono-num">
              Receitas: <strong className="text-blue-600 dark:text-blue-400">{formatBRL(activePoint.income)}</strong>
            </span>
            <span className="text-slate-600 dark:text-slate-300 font-mono-num">
              Gastos: <strong className="text-slate-900 dark:text-slate-100">{formatBRL(activePoint.expenses)}</strong>
            </span>
            <span className="text-slate-600 dark:text-slate-300 font-mono-num">
              Indicado (até 80%): <strong>{formatBRL(activePoint.idealMaxExpense)}</strong>
            </span>
          </div>
          <span
            className={`font-mono-num font-semibold ${
              activePoint.savings >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            Saldo: {formatBRL(activePoint.savings)}
            {activePoint.income > 0 ? ` (${activePoint.savingsRate.toFixed(1)}%)` : ''}
          </span>
        </div>
      )}
    </section>
  );
}
