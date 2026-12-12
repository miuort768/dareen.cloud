import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { financeService } from '../services/financeService'
import type { Session, TeacherInvoice, Transaction, FixedExpense } from '../../../types'
import { CHART_COLORS } from '../types'
import { INVOICE_STATUS, normalizeInvoiceStatus } from '../../../types/invoice'
import { confirm } from '../../../lib/confirmDialog'
import { formatLocalDate } from '../../../lib/utils'
import { sessionOutcome } from '../../../shared/utils/enrollments'

// A session only reaches the finance ledger when it is concluded or still pending.
// The raw `status === 'completed' || status === 'scheduled'` test silently dropped
// every session stored with an Arabic status.
const isSessionDoneOrScheduled = (status?: string | null) => {
  const s = (status || '').toLowerCase()
  return sessionOutcome(status) === 'done' || s === 'scheduled' || s === 'مجدولة'
}

interface FinanceStats {
  reportCurrency?: string
  monthlyData?: unknown
  pieData?: unknown
  [key: string]: unknown
}

type ChartMonthlyPoint = { month: string; income: number; expense: number }
type ChartPiePoint = { name: string; value: number; fill?: string }

export const useFinance = () => {
  const [sessions, setSessions] = useState<Session[]>([])
  const [invoices, setInvoices] = useState<TeacherInvoice[]>([])
  const [manualTransactions, setManualTransactions] = useState<Transaction[]>([])
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')
  const [filterMonth, setFilterMonth] = useState<string>('all')
  const [serverStats, setServerStats] = useState<FinanceStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [data, stats] = await Promise.all([
        financeService.getFinanceData(),
        financeService.getFinanceStats().catch(() => null),
      ])
      if (mountedRef.current) {
        setSessions(data.sessions)
        setInvoices(data.invoices)
        setManualTransactions(data.transactions)
        setFixedExpenses(data.fixedExpenses)
        setServerStats(stats as FinanceStats | null)
      }
    } catch (error) {
      console.error('Error fetching finance data', error)
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleUpdateFixedExpense = async (id: number, amount: string) => {
    try {
      const updatedItem = await financeService.updateFixedExpense(id, Number(amount))
      setFixedExpenses((prev) => prev.map((item) => (item.id === id ? updatedItem : item)))
    } catch (error) {
      console.error('Error updating fixed expense', error)
    }
  }

  const handleAddTransaction = async (data: Omit<Transaction, 'id' | 'status'>) => {
    try {
      const newTransaction = await financeService.addTransaction(data)
      setManualTransactions((prev) => [newTransaction, ...prev])
      setShowAddModal(false)
      // Refresh to ensure everything is in sync if needed, but locally update is usually enough
    } catch (error) {
      console.error('Error adding transaction', error)
    }
  }

  const handleConvertAllFixedExpenses = async () => {
    const transactionsToAdd = fixedExpenses.filter((exp) => exp.amount > 0)
    if (transactionsToAdd.length === 0) return

    try {
      await Promise.all(
        transactionsToAdd.map((exp) =>
          financeService.addTransaction({
            type: 'expense',
            category: exp.name,
            amount: exp.amount,
            currency: exp.currency || 'EGP',
            date: formatLocalDate(new Date())!,
            description: `تحويل تلقائي من المصاريف الثابتة: ${exp.name}`,
          }),
        ),
      )
      fetchData()
    } catch (error) {
      console.error('Error converting fixed expenses', error)
    }
  }

  const handleClearAllFixedExpenses = async () => {
    if (
      !(await confirm({
        title: 'تصفير جميع المبالغ',
        description: 'هل أنت متأكد من تصفير جميع المبالغ؟',
        confirmText: 'تصفير',
        cancelText: 'إلغاء',
      }))
    )
      return
    try {
      const resetData = await financeService.resetFixedExpenses()
      setFixedExpenses(resetData)
    } catch (error) {
      console.error('Error resetting fixed expenses', error)
    }
  }

  const handleDeleteAllTransactions = async () => {
    if (
      !(await confirm({
        title: 'حذف جميع المعاملات',
        description: 'هل أنت متأكد من حذف جميع المعاملات اليدوية؟ لا يمكن التراجع عن هذا الإجراء.',
        confirmText: 'حذف',
        cancelText: 'إلغاء',
      }))
    )
      return
    try {
      await financeService.deleteAllTransactions()
      setManualTransactions([])
    } catch (error) {
      console.error('Error deleting all transactions', error)
    }
  }

  // Derived Data
  const reportCurrency = useMemo(() => {
    if (serverStats?.reportCurrency) return serverStats.reportCurrency as string
    return 'EGP' // match server default (currencyService.js)
  }, [serverStats])

  const stats = useMemo(() => {
    const now = new Date()
    const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    const isSameMonth = (dateStr: string) => {
      if (!dateStr) return false
      try {
        const d = new Date(dateStr)
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
      } catch (e) {
        console.warn(e)
        return dateStr.startsWith(currentMonthStr)
      }
    }
    if (serverStats && filterMonth === 'all') {
      const fixedExpensesTotal = fixedExpenses.reduce(
        (sum, item) => sum + (Number(item.amount) || 0),
        0,
      )
      const laborCost = sessions
        .filter((s) => sessionOutcome(s.status) === 'done')
        .reduce((sum, s) => sum + (Number(s.teacherPrice) || 0), 0)
      return {
        ...serverStats,
        totalFixedExpenses: fixedExpensesTotal,
        automatedLaborCost: laborCost,
      }
    }

    // Client-side fallback: filter ALL items by reportCurrency to avoid mixing currencies.
    // The client has no access to exchange rates, so amounts in other currencies are excluded for income.
    const curFilter = (cur?: string) => (cur || 'EGP') === reportCurrency
    const allCompletedSessions = sessions.filter((s) => sessionOutcome(s.status) === 'done')
    const completedSessions = allCompletedSessions.filter((s) => curFilter(s.studentCurrency))
    const monthSessions = completedSessions.filter((s) => isSameMonth(s.date))
    const allMonthSessions = allCompletedSessions.filter((s) => isSameMonth(s.date))

    const filteredInvoices = invoices.filter((i) => curFilter(i.currency))
    const filteredManualTx = manualTransactions.filter((t) => curFilter(t.currency))

    // Income: Sessions Revenue + Manual Income (same currency only)
    const automatedIncome = completedSessions.reduce((sum, s) => sum + (Number(s.price) || 0), 0)
    const manualIncome = filteredManualTx
      .filter((t) => t.type === 'income' && t.status === 'completed')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
    const totalIncome = automatedIncome + manualIncome

    const monthIncome =
      monthSessions.reduce((sum, s) => sum + (Number(s.price) || 0), 0) +
      filteredManualTx
        .filter((t) => t.type === 'income' && t.status === 'completed' && isSameMonth(t.date))
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)

    // Labor cost must include ALL sessions, regardless of student currency, because the teacher expense is still owed.
    const automatedLaborCost = allCompletedSessions.reduce(
      (sum, s) => sum + (Number(s.teacherPrice) || 0),
      0,
    )

    const monthAutomatedLaborCost = allMonthSessions.reduce(
      (sum, s) => sum + (Number(s.teacherPrice) || 0),
      0,
    )

    const totalFixedExpenses = fixedExpenses
      .filter((item) => (item.currency || 'EGP') === reportCurrency)
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0)

    const manualExpenses = filteredManualTx
      .filter((t) => t.type === 'expense' && t.status === 'completed')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)

    const monthManualExpenses = filteredManualTx
      .filter((t) => t.type === 'expense' && t.status === 'completed' && isSameMonth(t.date))
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)

    const invoiceExpenses = filteredInvoices
      .filter((i) => normalizeInvoiceStatus(i.status) === INVOICE_STATUS.PAID)
      .reduce(
        (sum, i) => sum + Math.max((Number(i.amount) || 0) - (Number(i.personalExpenses) || 0), 0),
        0,
      )

    const monthInvoiceExpenses = filteredInvoices
      .filter(
        (i) => normalizeInvoiceStatus(i.status) === INVOICE_STATUS.PAID && isSameMonth(i.date),
      )
      .reduce(
        (sum, i) => sum + Math.max((Number(i.amount) || 0) - (Number(i.personalExpenses) || 0), 0),
        0,
      )

    // Effective Labor/Invoice expenses (taking whichever is higher so labor cost is never missed)
    const effectiveTotalLabor = Math.max(invoiceExpenses, automatedLaborCost)
    const effectiveMonthLabor = Math.max(monthInvoiceExpenses, monthAutomatedLaborCost)

    const totalExpenses =
      Math.round((effectiveTotalLabor + manualExpenses + totalFixedExpenses) * 100) / 100
    const monthExpensesValue =
      Math.round((effectiveMonthLabor + monthManualExpenses + totalFixedExpenses) * 100) / 100

    const netProfit = Math.round((totalIncome - totalExpenses) * 100) / 100
    const monthProfit = Math.round((monthIncome - monthExpensesValue) * 100) / 100
    const profitMargin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : '0'

    return {
      totalIncome,
      monthIncome,
      totalExpenses,
      monthExpenses: monthExpensesValue,
      totalFixedExpenses,
      automatedLaborCost,
      netProfit,
      monthProfit,
      profitMargin,
      reportCurrency,
    }
  }, [
    sessions,
    invoices,
    manualTransactions,
    fixedExpenses,
    serverStats,
    filterMonth,
    reportCurrency,
  ])

  const allTransactions = useMemo(() => {
    const combined: Transaction[] = [
      ...manualTransactions,
      ...sessions
        .filter((s) => isSessionDoneOrScheduled(s.status))
        .map((s) => ({
          id: `session-rev-${s.id}`,
          type: 'income' as const,
          category: 'حصة دراسية',
          amount: Number(s.price) || 0,
          currency: s.studentCurrency || 'EGP',
          date: s.date || '',
          description: `(دفق مالي) ${s.studentName} - ${s.subject}`,
          status: sessionOutcome(s.status) === 'done' ? 'completed' : ('pending' as const),
        })),
      ...invoices.map((inv) => ({
        id: `invoice-${inv.id}`,
        type: 'expense' as const,
        category: 'راتب معلمة',
        amount: Math.max((Number(inv.amount) || 0) - (Number(inv.personalExpenses) || 0), 0),
        currency: inv.currency || 'EGP',
        date: inv.date || '',
        description: `فاتورة مدفوعة: ${inv.teacher}${inv.personalExpenses ? ` (بعد خصم ${inv.personalExpenses} نثريات)` : ''}`,
        status:
          normalizeInvoiceStatus(inv.status) === INVOICE_STATUS.PAID
            ? 'completed'
            : normalizeInvoiceStatus(inv.status) === INVOICE_STATUS.PROCESSING ||
                normalizeInvoiceStatus(inv.status) === 'pending'
              ? 'pending'
              : ('cancelled' as const),
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    return combined
  }, [manualTransactions, sessions, invoices])

  const filteredTransactions = useMemo(() => {
    return allTransactions.filter((t) => {
      const matchesSearch =
        (t.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.category || '').toLowerCase().includes(searchTerm.toLowerCase())
      const matchesType = filterType === 'all' || t.type === filterType

      const isMatchingMonth = (dateStr: string) => {
        if (filterMonth === 'all') return true
        const [y, m] = filterMonth.split('-').map(Number)
        const d = new Date(dateStr)
        return d.getFullYear() === y && d.getMonth() + 1 === m
      }

      return matchesSearch && matchesType && isMatchingMonth(t.date)
    })
  }, [allTransactions, searchTerm, filterType, filterMonth])

  const uniqueMonths = useMemo(() => {
    return Array.from(new Set(allTransactions.map((t) => t.date.slice(0, 7))))
      .sort()
      .reverse()
  }, [allTransactions])

  const chartData = useMemo<{ monthlyData: ChartMonthlyPoint[]; pieData: ChartPiePoint[] }>(() => {
    if (serverStats && filterMonth === 'all') {
      return {
        monthlyData: serverStats.monthlyData as ChartMonthlyPoint[],
        pieData: serverStats.pieData as ChartPiePoint[],
      }
    }

    const months = uniqueMonths.slice(0, 6).reverse()
    const monthlyData = months.map((month: string) => {
      const [y, m] = month.split('-').map(Number)
      const isMonth = (dateStr: string) => {
        const d = new Date(dateStr)
        return d.getFullYear() === y && d.getMonth() + 1 === m
      }

      const inc = allTransactions
        .filter(
          (t) =>
            t.type === 'income' &&
            t.status === 'completed' &&
            isMonth(t.date) &&
            (t.currency || 'EGP') === reportCurrency,
        )
        .reduce((sum: number, t: { amount: number }) => sum + (Number(t.amount) || 0), 0)
      const exp = allTransactions
        .filter(
          (t) =>
            t.type === 'expense' &&
            t.status === 'completed' &&
            isMonth(t.date) &&
            (t.currency || 'EGP') === reportCurrency,
        )
        .reduce((sum: number, t: { amount: number }) => sum + (Number(t.amount) || 0), 0)
      return {
        month: new Date(y!, m! - 1).toLocaleDateString('ar-EG', { month: 'short' }),
        income: inc,
        expense: exp,
      }
    })

    const expenseByCategory = allTransactions
      .filter(
        (t) =>
          t.type === 'expense' &&
          t.status === 'completed' &&
          (t.currency || 'EGP') === reportCurrency,
      )
      .reduce(
        (acc: Record<string, number>, t) => {
          const cat = t.category || 'أخرى'
          acc[cat] = (acc[cat] || 0) + (Number(t.amount) || 0)
          return acc
        },
        {} as Record<string, number>,
      )

    const pieData = Object.entries(expenseByCategory).map(([name, value], index: number) => ({
      name,
      value,
      fill: CHART_COLORS[index % CHART_COLORS.length],
    }))

    return { monthlyData, pieData }
  }, [allTransactions, uniqueMonths, serverStats, filterMonth, reportCurrency])

  return {
    state: {
      loading,
      sessions,
      invoices,
      manualTransactions,
      fixedExpenses,
      searchTerm,
      filterType,
      filterMonth,
      showAddModal,
      ...stats,
      filteredTransactions,
      uniqueMonths,
      ...chartData,
    },
    actions: {
      setSearchTerm,
      setFilterType,
      setFilterMonth,
      setShowAddModal,
      handleUpdateFixedExpense,
      handleAddTransaction,
      handleConvertAllFixedExpenses,
      handleClearAllFixedExpenses,
      handleDeleteAllTransactions,
      refresh: fetchData,
    },
  }
}
