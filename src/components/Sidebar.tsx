import { User } from 'firebase/auth';
import {
  ChevronLeft,
  ChevronRight,
  Cloud,
  LogOut,
  Moon,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { formatMonthLong, shiftMonth } from '../lib/analytics';

interface SidebarProps {
  selectedMonth: string;
  onChangeMonth: (month: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: (theme: 'light' | 'dark') => void;
  onOpenCategoryManager: () => void;
  categoryCount: number;
  user: User;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  selectedMonth,
  onChangeMonth,
  theme,
  onToggleTheme,
  onOpenCategoryManager,
  categoryCount,
  user,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const sidebarBody = (
    <div className="flex flex-col h-full gap-6 p-5">
      <section aria-label="Seleção de mês" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Mês de Referência
          </h2>
        </div>

        <div className="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 rounded-lg p-1.5">
          <button
            type="button"
            onClick={() => onChangeMonth(shiftMonth(selectedMonth, -1))}
            aria-label="Mês anterior"
            className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-white dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 text-center truncate">
            {formatMonthLong(selectedMonth)}
          </span>
          <button
            type="button"
            onClick={() => onChangeMonth(shiftMonth(selectedMonth, 1))}
            aria-label="Próximo mês"
            className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-white dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <label className="block">
          <span className="sr-only">Escolher mês e ano</span>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) onChangeMonth(e.target.value);
            }}
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </label>
      </section>

      <div className="border-t border-slate-200 dark:border-slate-800" />

      <section aria-label="Tipos de gasto" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Tipos de Gasto
          </h2>
          <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
            {categoryCount} ativos
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            onOpenCategoryManager();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-lg transition-colors cursor-pointer"
        >
          <span>Gerenciar categorias</span>
          <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        </button>
      </section>

      <div className="border-t border-slate-200 dark:border-slate-800" />

      <section aria-label="Aparência" className="space-y-2.5">
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Aparência
        </h2>
        <div
          role="group"
          aria-label="Selecionar tema"
          className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
        >
          <button
            type="button"
            onClick={() => onToggleTheme('light')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              theme === 'light'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Claro</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleTheme('dark')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              theme === 'dark'
                ? 'bg-slate-900 text-blue-400 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Escuro</span>
          </button>
        </div>
      </section>

      <div className="border-t border-slate-200 dark:border-slate-800" />

      <section aria-label="Conta conectada" className="mt-auto space-y-3">
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Conta
        </h2>

        <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-3">
          <div className="flex items-start gap-2.5">
            <Cloud className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                {user.displayName || 'Usuário conectado'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user.email}
              </p>
              <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-0.5">
                Sincronizado na nuvem
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair da conta</span>
          </button>
        </div>
      </section>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {sidebarBody}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full overflow-y-auto">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
