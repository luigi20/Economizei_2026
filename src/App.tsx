import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { CategoryAnalysis } from './components/CategoryAnalysis';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { KpiStrip } from './components/KpiStrip';
import { LoginScreen } from './components/LoginScreen';
import { MonthlyTrendChart } from './components/MonthlyTrendChart';
import { SavingsTipsPanel } from './components/SavingsTipsPanel';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { TransactionModal } from './components/TransactionModal';
import { TransactionTable } from './components/TransactionTable';
import {
  calculateMonthlyAnalytics,
  formatMonthLong,
  getCurrentMonthKey,
  getSixMonthTrend,
} from './lib/analytics';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import {
  AppSection,
  BudgetGroup,
  DEFAULT_EXPENSE_CATEGORIES,
  ExpenseCategory,
  TransactionKind,
  TransactionRecord,
} from './types/finance';

const THEME_KEY = 'economizei_theme_v1';

function createSafeId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function EconomizeiWorkspace() {
  const currentMonth = useMemo(() => getCurrentMonthKey(), []);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonth);
  const [activeSection, setActiveSection] = useState<AppSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Theme state (default light, supports dark mode)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage failure
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Cloud Firestore state (starts completely empty with zero pre-registered records)
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [customCategories, setCustomCategories] = useState<ExpenseCategory[]>([]);
  const [cloudLoading, setCloudLoading] = useState(false);

  // Auth listener + ensure /users/{uid} parent document exists
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        const userRef = doc(db, 'users', nextUser.uid);
        try {
          const snap = await getDoc(userRef);
          const payload = {
            uid: nextUser.uid,
            displayName: (nextUser.displayName || 'Usuário Economizei').slice(0, 100),
            email: (nextUser.email || 'usuario@economizei.app').slice(0, 200),
            updatedAt: serverTimestamp(),
          };
          if (!snap.exists()) {
            await setDoc(userRef, {
              ...payload,
              createdAt: serverTimestamp(),
            });
          } else {
            await updateDoc(userRef, payload);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${nextUser.uid}`);
        }
      }
    });
    return unsubscribe;
  }, []);

  // Firestore listeners gated strictly on authReady && user?.uid
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) {
      setTransactions([]);
      setCustomCategories([]);
      setCloudLoading(false);
      return;
    }

    setCloudLoading(true);
    const txPath = `users/${uid}/transactions`;
    const catPath = `users/${uid}/categories`;

    const txQuery = query(
      collection(db, txPath),
      where('ownerId', '==', uid),
      limit(250)
    );

    const catQuery = query(
      collection(db, catPath),
      where('ownerId', '==', uid),
      limit(50)
    );

    const unsubTx = onSnapshot(
      txQuery,
      (snapshot) => {
        const list: TransactionRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || uid),
            kind: data.kind === 'income' ? 'income' : 'expense',
            description: String(data.description || ''),
            category: String(data.category || ''),
            amount: Number(data.amount || 0),
            month: String(data.month || ''),
            date: String(data.date || ''),
          };
        });
        setTransactions(list);
        setCloudLoading(false);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, txPath);
      }
    );

    const unsubCat = onSnapshot(
      catQuery,
      (snapshot) => {
        const list: ExpenseCategory[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || uid),
            name: String(data.name || ''),
            group:
              data.group === 'essentials' || data.group === 'lifestyle' || data.group === 'savings'
                ? data.group
                : 'lifestyle',
            idealPercent: Number(data.idealPercent || 5),
            isDefault: false,
          };
        });
        setCustomCategories(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, catPath);
      }
    );

    return () => {
      unsubTx();
      unsubCat();
    };
  }, [authReady, uid]);

  const allExpenseCategories = useMemo(
    () => [...DEFAULT_EXPENSE_CATEGORIES, ...customCategories],
    [customCategories]
  );

  const analytics = useMemo(
    () => calculateMonthlyAnalytics(transactions, allExpenseCategories, selectedMonth),
    [transactions, allExpenseCategories, selectedMonth]
  );
  const sixMonthTrend = useMemo(
    () => getSixMonthTrend(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  // Modals
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TransactionRecord | null>(null);
  const [txDefaultKind, setTxDefaultKind] = useState<TransactionKind>('expense');
  const [catModalOpen, setCatModalOpen] = useState(false);

  const openNewTxModal = useCallback((kind: TransactionKind = 'expense') => {
    setEditingTx(null);
    setTxDefaultKind(kind);
    setTxModalOpen(true);
  }, []);

  const handleSaveTransaction = async (payload: {
    id?: string;
    kind: TransactionKind;
    description: string;
    category: string;
    amount: number;
    month: string;
    date: string;
  }) => {
    if (!user) return;
    const txId = payload.id || createSafeId();
    const txPath = `users/${user.uid}/transactions/${txId}`;
    try {
      if (payload.id) {
        await updateDoc(doc(db, txPath), {
          kind: payload.kind,
          description: payload.description,
          category: payload.category,
          amount: payload.amount,
          month: payload.month,
          date: payload.date,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, txPath), {
          ownerId: user.uid,
          kind: payload.kind,
          description: payload.description,
          category: payload.category,
          amount: payload.amount,
          month: payload.month,
          date: payload.date,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(
        err,
        payload.id ? OperationType.UPDATE : OperationType.CREATE,
        txPath
      );
    }

    if (payload.month !== selectedMonth) {
      setSelectedMonth(payload.month);
    }
  };

  const handleDeleteTransaction = async (tx: TransactionRecord) => {
    if (!user) return;
    const txPath = `users/${user.uid}/transactions/${tx.id}`;
    try {
      await deleteDoc(doc(db, txPath));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, txPath);
    }
  };

  const handleAddCategory = async (payload: {
    name: string;
    group: BudgetGroup;
    idealPercent: number;
  }) => {
    if (!user) return;
    const catId = createSafeId();
    const catPath = `users/${user.uid}/categories/${catId}`;
    try {
      await setDoc(doc(db, catPath), {
        ownerId: user.uid,
        name: payload.name,
        group: payload.group,
        idealPercent: payload.idealPercent,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, catPath);
    }
  };

  const handleDeleteCategory = async (cat: ExpenseCategory) => {
    if (!user || cat.isDefault) return;
    const catPath = `users/${user.uid}/categories/${cat.id}`;
    try {
      await deleteDoc(doc(db, catPath));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, catPath);
    }
  };

  const handleSignInGoogle = async () => {
    try {
      setSigningIn(true);
      setAuthError(null);
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError('Não foi possível entrar com sua conta Google. Tente novamente.');
      console.error(err);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setActiveSection('overview');
    } catch (err) {
      console.error(err);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300">
        <p className="text-sm font-medium">Carregando Economizei...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        theme={theme}
        onToggleTheme={setTheme}
        onSignInGoogle={handleSignInGoogle}
        signingIn={signingIn}
        authError={authError}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <TopHeader
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onNewTransaction={() => openNewTxModal('expense')}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <Sidebar
          selectedMonth={selectedMonth}
          onChangeMonth={setSelectedMonth}
          theme={theme}
          onToggleTheme={setTheme}
          onOpenCategoryManager={() => setCatModalOpen(true)}
          categoryCount={allExpenseCategories.length}
          user={user}
          onSignOut={handleSignOut}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                Painel Financeiro · {formatMonthLong(selectedMonth)}
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-0.5 text-balance">
                {activeSection === 'overview' && 'Visão Geral do Mês'}
                {activeSection === 'transactions' && 'Receitas e Gastos Mensais'}
                {activeSection === 'analytics' && 'Análise de Gastos vs. Renda'}
                {activeSection === 'tips' && 'Metas e Dicas para Economizar'}
              </h2>
            </div>
          </div>

          {cloudLoading ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-28 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
                  />
                ))}
              </div>
              <div className="h-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
            </div>
          ) : (
            <>
              {(activeSection === 'overview' || activeSection === 'analytics') && (
                <KpiStrip analytics={analytics} />
              )}

              {(activeSection === 'overview' || activeSection === 'analytics') && (
                <MonthlyTrendChart
                  data={sixMonthTrend}
                  selectedMonth={selectedMonth}
                  onSelectMonth={setSelectedMonth}
                />
              )}

              {(activeSection === 'overview' || activeSection === 'analytics') && (
                <CategoryAnalysis
                  analytics={analytics}
                  onAddIncomeClick={() => openNewTxModal('income')}
                />
              )}

              {(activeSection === 'overview' || activeSection === 'tips') && (
                <SavingsTipsPanel analytics={analytics} />
              )}

              {(activeSection === 'overview' || activeSection === 'transactions') && (
                <TransactionTable
                  transactions={transactions}
                  selectedMonth={selectedMonth}
                  onEdit={(tx) => {
                    setEditingTx(tx);
                    setTxModalOpen(true);
                  }}
                  onDelete={handleDeleteTransaction}
                  onNewTransaction={(kind) => openNewTxModal(kind || 'expense')}
                />
              )}
            </>
          )}
        </main>
      </div>

      <TransactionModal
        open={txModalOpen}
        initialTransaction={editingTx}
        defaultKind={txDefaultKind}
        defaultMonth={selectedMonth}
        expenseCategories={allExpenseCategories}
        onClose={() => setTxModalOpen(false)}
        onSave={handleSaveTransaction}
      />

      <CategoryManagerModal
        open={catModalOpen}
        categories={allExpenseCategories}
        onClose={() => setCatModalOpen(false)}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <EconomizeiWorkspace />
    </ErrorBoundary>
  );
}
