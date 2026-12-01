'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart2,
  BookOpen,
  Calendar,
  Check,
  CheckCircle,
  CheckCircle2,
  Clock,
  Copy,
  DollarSign,
  Edit3,
  Trash2,
  ExternalLink,
  Eye,
  FileText,
  KeyRound,
  Layers,
  Lock,
  Mail,
  MessageCircle,
  Palette,
  PieChart,
  PlusCircle,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sliders,
  Smartphone,
  Sparkles,
  Store,
  TrendingUp,
  Wallet,
  Wrench,
  X,
  Zap
} from 'lucide-react';

export default function WebDashboard() {
  const [storeId, setStoreId] = useState<string>('');
  const [storeInfo, setStoreInfo] = useState<any>(null);
  const [isDesktopOnline, setIsDesktopOnline] = useState<boolean>(false);
  const [loadingStore, setLoadingStore] = useState<boolean>(true);
  const [hasStoreParam, setHasStoreParam] = useState<boolean>(false);

  // Store Selector Modal on Landing Page
  const [showStoreModal, setShowStoreModal] = useState<boolean>(false);
  const [storeCodeInput, setStoreCodeInput] = useState<string>('');
  const [storeModalError, setStoreModalError] = useState<string>('');

  // Auth State
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [authView, setAuthView] = useState<'PIN' | 'EMAIL'>('PIN');
  const [pinInput, setPinInput] = useState<string>('');
  const [emailInput, setEmailInput] = useState<string>('');
  const [passInput, setPassInput] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [rememberMe, setRememberMe] = useState<boolean>(true);

  // Tab & Finance State
  const [activeTab, setActiveTab] = useState<'overview' | 'finance' | 'products' | 'shifts' | 'orders'>('overview');
  const [loading, setLoading] = useState(true);
  const [financePeriod, setFinancePeriod] = useState<'today' | '7days' | 'month' | 'custom' | 'all'>('month');
  const [customStartDate, setCustomStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [customEndDate, setCustomEndDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Stats & Summaries
  const [stats, setStats] = useState({
    omzetToday: 0,
    trxCount: 0,
    profitEstimate: 0,
    activeShiftDrawer: 0,
    activeShiftNonCash: 0,
    activeShiftStatus: 'CLOSED',
    activeCashier: '-',
  });

  const [financeSummary, setFinanceSummary] = useState({
    revenue: 0,
    cogs: 0,
    grossProfit: 0,
    operationalExpenses: 0,
    netProfit: 0,
  });

  // 7 Days Trend Data
  const [weeklyTrend, setWeeklyTrend] = useState<{ label: string; date: string; amount: number }[]>([]);

  // Tables Data
  const [products, setProducts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [shifts, setShifts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyLowStock, setShowOnlyLowStock] = useState(false);

  // Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [editUnitType, setEditUnitType] = useState<string>('PCS');
  const [editCost, setEditCost] = useState<number>(0);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editDiscount, setEditDiscount] = useState<number>(0);
  const [editStock, setEditStock] = useState<number>(0);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Add Product Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBarcode, setNewBarcode] = useState('');
  const [newName, setNewName] = useState('');
  const [newUnitType, setNewUnitType] = useState('PCS');
  const [newCost, setNewCost] = useState<number>(0);
  const [newPrice, setNewPrice] = useState<number>(0);
  const [newStock, setNewStock] = useState<number>(0);
  const [newDiscount, setNewDiscount] = useState<number>(0);

  // Receipt Details Modal
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);
  const [receiptItems, setReceiptItems] = useState<any[]>([]);
  const [loadingReceiptItems, setLoadingReceiptItems] = useState(false);

  // 1. Resolve Store Info & Detect Landing Page Mode
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const storeParam = params.get('store');
    const idParam = params.get('id') || params.get('store_id');

    if (storeParam || idParam) {
      setHasStoreParam(true);
      const resolveStore = async () => {
        setLoadingStore(true);
        try {
          let storeData: any = null;
          if (storeParam) {
            const { data } = await supabase
              .from('stores')
              .select('id, store_name, store_code, auth_mode, phone, address, is_active, updated_at')
              .eq('store_code', storeParam.toUpperCase())
              .single();
            storeData = data;
          }
          if (!storeData && idParam) {
            const { data } = await supabase
              .from('stores')
              .select('id, store_name, store_code, auth_mode, phone, address, is_active, updated_at')
              .eq('id', idParam)
              .single();
            storeData = data;
          }
          if (storeData) {
            setStoreId(storeData.id);
            setStoreInfo(storeData);
            setAuthView(storeData.auth_mode === 'EMAIL' ? 'EMAIL' : 'PIN');
            const savedSession = localStorage.getItem(`natapos_unlocked_${storeData.id}`);
            if (savedSession === 'true') setIsUnlocked(true);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setLoadingStore(false);
        }
      };
      resolveStore();
    } else {
      setHasStoreParam(false);
      setLoadingStore(false);
    }
  }, []);

  // 2. Fetch Data Paralel (Dashboard Mode)
  const fetchData = async () => {
    if (!storeId || !isUnlocked) return;
    try {
      const today = new Date().toISOString().split('T')[0];
      const now = new Date();
      const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01 00:00:00`;

      const d7 = new Date();
      d7.setDate(d7.getDate() - 6);
      const sevenDaysAgo = `${d7.toISOString().split('T')[0]} 00:00:00`;

      const [
        storeRes,
        trxTodayRes,
        shiftRes,
        prodRes,
        orderRes,
        expRes,
        trx7DaysRes,
        monthTrxRes,
        monthExpRes
      ] = await Promise.all([
        supabase.from('stores').select('id, store_name, store_code, auth_mode, phone, address, is_active, updated_at').eq('id', storeId).single(),
        supabase.from('cloud_transactions').select('*').eq('store_id', storeId).gte('created_at', `${today} 00:00:00`).order('created_at', { ascending: false }),
        supabase.from('cloud_shift_logs').select('*').eq('store_id', storeId).order('start_time', { ascending: false }).limit(15),
        supabase.from('cloud_products').select('*').eq('store_id', storeId).eq('is_deleted', 0).order('name', { ascending: true }),
        supabase.from('cloud_orders_jasa').select('*').eq('store_id', storeId).order('tgl_order', { ascending: false }),
        supabase.from('cloud_expenses').select('*').eq('store_id', storeId).order('created_at', { ascending: false }).limit(30),
        supabase.from('cloud_transactions').select('total_amount, created_at').eq('store_id', storeId).neq('payment_method', 'VOID').gte('created_at', sevenDaysAgo),
        supabase.from('cloud_transactions').select('total_amount, total_cost').eq('store_id', storeId).neq('payment_method', 'VOID').gte('created_at', monthStart),
        supabase.from('cloud_expenses').select('amount').eq('store_id', storeId).not('category', 'in', '("RESTOCK","KAS_MASUK","TAMBAH_MODAL","PELUNASAN_PIUTANG","VOID_TRANSAKSI")').gte('created_at', monthStart)
      ]);

      if (storeRes.data) {
        setStoreInfo(storeRes.data);
        if (storeRes.data.updated_at) {
          const lastPing = new Date(storeRes.data.updated_at).getTime();
          setIsDesktopOnline((Date.now() - lastPing) / 1000 < 90);
        }
      }

      const allTrxToday = trxTodayRes.data || [];
      const omzet = allTrxToday.reduce((acc: number, curr: any) => acc + Number(curr.total_amount || 0), 0);
      const cost = allTrxToday.reduce((acc: number, curr: any) => acc + Number(curr.total_cost || 0), 0);

      const shiftList = shiftRes.data || [];
      const latestShift = shiftList[0];

      // Hitung Kas Laci Live & Non-Tunai
      let expectedDrawer = 0;
      let nonCashShiftTotal = 0;

      if (latestShift?.status === 'OPEN') {
        const shiftStart = latestShift.start_time || '';
        const modalAwal = Number(latestShift.initial_cash || 0);

        let cashSales = 0;
        let nonCashSales = 0;

        allTrxToday.forEach((t: any) => {
          if (!shiftStart || String(t.created_at) >= shiftStart) {
            const pm = String(t.payment_method || 'TUNAI').toUpperCase();
            const total = Number(t.total_amount || 0);

            if (pm.includes('SPLIT')) {
              const matchTunai = pm.match(/TUNAI\s*(?:RP)?\s*([\d\.\,]+)/i);
              const matchQRIS = pm.match(/QRIS\s*(?:RP)?\s*([\d\.\,]+)/i);
              const cVal = matchTunai ? parseInt(matchTunai[1].replace(/[\.,]/g, ''), 10) : 0;
              const qVal = matchQRIS ? parseInt(matchQRIS[1].replace(/[\.,]/g, ''), 10) : Math.max(0, total - cVal);
              cashSales += cVal;
              nonCashSales += qVal;
            } else if (pm.includes('QRIS') || pm.includes('TRANS') || pm.includes('ONLINE') || pm.includes('DEBIT')) {
              nonCashSales += total;
            } else {
              cashSales += total;
            }
          }
        });

        nonCashShiftTotal = nonCashSales;

        const expList = expRes.data || [];
        const cashIn = expList
          .filter((e: any) => Number(e.is_cash) === 1 && ['KAS_MASUK', 'TAMBAH_MODAL'].includes(e.category) && (!shiftStart || String(e.created_at) >= shiftStart))
          .reduce((sum: number, e: any) => sum + Number(e.amount || 0), 0);

        const cashOut = expList
          .filter((e: any) => Number(e.is_cash) === 1 && !['RESTOCK', 'KAS_MASUK', 'TAMBAH_MODAL'].includes(e.category) && (!shiftStart || String(e.created_at) >= shiftStart))
          .reduce((sum: number, e: any) => sum + Number(e.amount || 0), 0);

        expectedDrawer = modalAwal + cashSales + cashIn - cashOut;
      } else {
        expectedDrawer = 0;
        nonCashShiftTotal = 0;
      }

      // Hitung Tren 7 Hari Terakhir
      const dayMap: { [key: string]: number } = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateKey = d.toISOString().split('T')[0];
        dayMap[dateKey] = 0;
      }

      (trx7DaysRes.data || []).forEach((t: any) => {
        const dKey = String(t.created_at || '').substring(0, 10);
        if (dayMap[dKey] !== undefined) {
          dayMap[dKey] += Number(t.total_amount || 0);
        }
      });

      const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      const trendList = Object.keys(dayMap).map((dStr) => {
        const dt = new Date(dStr);
        const label = `${dayNames[dt.getDay()]} (${dStr.substring(8, 10)}/${dStr.substring(5, 7)})`;
        return { label, date: dStr, amount: dayMap[dStr] };
      });
      setWeeklyTrend(trendList);

      setTransactions(allTrxToday);
      setShifts(shiftList);
      setProducts(prodRes.data || []);
      setOrders(orderRes.data || []);
      setExpenses(expRes.data || []);

      setStats({
        omzetToday: omzet,
        trxCount: allTrxToday.length,
        profitEstimate: omzet - cost,
        activeShiftDrawer: expectedDrawer,
        activeShiftNonCash: nonCashShiftTotal,
        activeShiftStatus: latestShift?.status === 'OPEN' ? 'OPEN' : 'CLOSED',
        activeCashier: latestShift?.cashier_name || 'Kasir',
      });

      if (financePeriod === 'month') {
        const rev = (monthTrxRes.data || []).reduce((acc: number, curr: any) => acc + Number(curr.total_amount || 0), 0);
        const cogs = (monthTrxRes.data || []).reduce((acc: number, curr: any) => acc + Number(curr.total_cost || 0), 0);
        const ops = (monthExpRes.data || []).reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0);
        setFinanceSummary({
          revenue: rev,
          cogs: cogs,
          grossProfit: rev - cogs,
          operationalExpenses: ops,
          netProfit: (rev - cogs) - ops,
        });
      }
    } catch (error) {
      console.error('Fetch parallel error:', error);
    } finally {
      setLoading(false);
    }
  };

  // 3. Fetch Laporan Keuangan
  const fetchFinanceData = async (period: string, customStart = customStartDate, customEnd = customEndDate) => {
    if (!storeId) return;
    try {
      let trxQuery = supabase.from('cloud_transactions').select('total_amount, total_cost, created_at').eq('store_id', storeId).neq('payment_method', 'VOID');
      let expQuery = supabase.from('cloud_expenses').select('amount, category, created_at').eq('store_id', storeId).not('category', 'in', '("RESTOCK","KAS_MASUK","TAMBAH_MODAL","PELUNASAN_PIUTANG","VOID_TRANSAKSI")');

      const now = new Date();
      let startFilter = '';
      let endFilter = '';

      if (period === 'today') {
        startFilter = `${now.toISOString().split('T')[0]} 00:00:00`;
      } else if (period === '7days') {
        const d = new Date();
        d.setDate(d.getDate() - 6);
        startFilter = `${d.toISOString().split('T')[0]} 00:00:00`;
      } else if (period === 'month') {
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        startFilter = `${y}-${m}-01 00:00:00`;
      } else if (period === 'custom') {
        startFilter = `${customStart} 00:00:00`;
        endFilter = `${customEnd} 23:59:59`;
      }

      if (startFilter) {
        trxQuery = trxQuery.gte('created_at', startFilter);
        expQuery = expQuery.gte('created_at', startFilter);
      }
      if (endFilter) {
        trxQuery = trxQuery.lte('created_at', endFilter);
        expQuery = expQuery.lte('created_at', endFilter);
      }

      const [{ data: trxList }, { data: expList }] = await Promise.all([trxQuery, expQuery]);

      const rev = (trxList || []).reduce((acc: number, curr: any) => acc + Number(curr.total_amount || 0), 0);
      const cogs = (trxList || []).reduce((acc: number, curr: any) => acc + Number(curr.total_cost || 0), 0);
      const ops = (expList || []).reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0);

      setFinanceSummary({
        revenue: rev,
        cogs: cogs,
        grossProfit: rev - cogs,
        operationalExpenses: ops,
        netProfit: (rev - cogs) - ops,
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenReceiptDetail = async (trx: any) => {
    setSelectedReceipt(trx);
    setLoadingReceiptItems(true);
    try {
      const { data } = await supabase
        .from('cloud_transaction_items')
        .select('*')
        .eq('store_id', storeId)
        .eq('receipt_no', trx.receipt_no);
      setReceiptItems(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingReceiptItems(false);
    }
  };

  useEffect(() => {
    if (storeId && isUnlocked) {
      fetchData();
      const channel = supabase
        .channel('pos_realtime_feed')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'cloud_transactions', filter: `store_id=eq.${storeId}` }, () => {
          clearTimeout((window as any).__refreshTimer);
          (window as any).__refreshTimer = setTimeout(() => fetchData(), 250);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'cloud_shift_logs', filter: `store_id=eq.${storeId}` }, () => {
          clearTimeout((window as any).__refreshTimer);
          (window as any).__refreshTimer = setTimeout(() => fetchData(), 250);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'cloud_expenses', filter: `store_id=eq.${storeId}` }, () => {
          clearTimeout((window as any).__refreshTimer);
          (window as any).__refreshTimer = setTimeout(() => fetchData(), 250);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'cloud_products', filter: `store_id=eq.${storeId}` }, () => {
          clearTimeout((window as any).__refreshTimer);
          (window as any).__refreshTimer = setTimeout(() => fetchData(), 400);
        })
        .subscribe();

      const interval = setInterval(() => fetchData(), 20000);
      return () => {
        supabase.removeChannel(channel);
        clearInterval(interval);
      };
    }
  }, [storeId, isUnlocked]);

  useEffect(() => {
    if (storeId && isUnlocked && financePeriod !== 'month') {
      fetchFinanceData(financePeriod, customStartDate, customEndDate);
    }
  }, [financePeriod, customStartDate, customEndDate, storeId, isUnlocked]);

  // Auth Handlers
  const handleVerifyPIN = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const { data: isValid, error } = await supabase.rpc('verify_store_pin', {
        p_store_id: storeId,
        p_pin: pinInput.trim()
      });

      if (error || isValid !== true) {
        setAuthError('PIN Toko salah! Silakan coba lagi.');
        setPinInput('');
      } else {
        setIsUnlocked(true);
        setAuthError('');
        if (rememberMe) localStorage.setItem(`natapos_unlocked_${storeId}`, 'true');
      }
    } catch (err) {
      setAuthError('Gagal memverifikasi PIN.');
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: emailInput, password: passInput });
      if (error) setAuthError(error.message);
      else {
        setIsUnlocked(true);
        if (rememberMe) localStorage.setItem(`natapos_unlocked_${storeId}`, 'true');
      }
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleLockDashboard = () => {
    localStorage.removeItem(`natapos_unlocked_${storeId}`);
    setIsUnlocked(false);
    setPinInput('');
  };

  const handleOpenSpecificStore = (e: React.FormEvent) => {
    e.preventDefault();
    const code = storeCodeInput.trim().toUpperCase();
    if (!code) {
      setStoreModalError('Ketik kode toko Anda!');
      return;
    }
    window.location.href = `/?store=${encodeURIComponent(code)}`;
  };

  const formatTimeDisplay = (dateStr: string) => {
    if (!dateStr) return '-';
    const str = String(dateStr).trim();
    if (str.length >= 16 && str.includes(' ')) return str.substring(11, 16);
    if (str.includes('T')) return str.split('T')[1].substring(0, 5);
    return str;
  };

  const formatFullDateDisplay = (dateStr: string) => {
    if (!dateStr) return '-';
    const str = String(dateStr).trim();
    if (str.length >= 10) return `${str.substring(0, 10)}${str.length >= 16 ? ` ${str.substring(11, 16)}` : ''}`;
    return dateStr;
  };

  const handleSavePrice = async (productId: string) => {
    if (!editName.trim()) {
      alert('Nama produk tidak boleh kosong!');
      return;
    }
    if (editPrice < 0 || editCost < 0 || editStock < 0) {
      alert('Harga, modal, dan stok tidak boleh bernilai negatif!');
      return;
    }
    try {
      const { error } = await supabase
        .from('cloud_products')
        .update({
          name: editName.trim(),
          unit_type: editUnitType.toUpperCase(),
          cost_price: Math.round(editCost),
          price: Math.round(editPrice),
          discount: Math.max(0, Math.min(100, Math.round(editDiscount))),
          stock: Number(editStock),
          updated_at: new Date().toISOString()
        })
        .eq('id', productId)
        .eq('store_id', storeId);

      if (!error) {
        setSaveSuccessMsg('Data produk & stok berhasil diperbarui! Kasir otomatis tersinkron.');
        setEditingId(null);
        fetchData();
        setTimeout(() => setSaveSuccessMsg(''), 4000);
      } else {
        alert('Gagal menyimpan perubahan: ' + error.message);
      }
    } catch (err: any) {
      alert('Gagal: ' + err.message);
    }
  };

  // Delete Product Handler (Soft Delete)
  const handleDeleteProduct = async (productId: string, productName: string) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus produk '${productName}' dari katalog?`)) {
      return;
    }
    try {
      const { error } = await supabase
        .from('cloud_products')
        .update({ is_deleted: 1, updated_at: new Date().toISOString() })
        .eq('id', productId)
        .eq('store_id', storeId);

      if (!error) {
        setSaveSuccessMsg(`Produk '${productName}' berhasil dihapus dari katalog!`);
        fetchData();
        setTimeout(() => setSaveSuccessMsg(''), 4000);
      } else {
        alert('Gagal menghapus produk: ' + error.message);
      }
    } catch (err: any) {
      alert('Error: ' + err.message);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanBarcode = newBarcode.trim();
    const cleanName = newName.trim();
    if (!storeId) {
      alert('Store ID belum termuat. Silakan muat ulang halaman.');
      return;
    }
    if (!cleanBarcode || !cleanName || Number(newPrice) <= 0) {
      alert('Isi barcode, nama produk, dan harga jual dengan benar!');
      return;
    }
    try {
      // Cek apakah barcode sudah digunakan oleh produk AKTIF (is_deleted = 0)
      const { data: existingRows, error: checkErr } = await supabase
        .from('cloud_products')
        .select('id, name, is_deleted')
        .eq('store_id', storeId)
        .eq('barcode', cleanBarcode)
        .limit(1);

      if (checkErr) {
        alert('Gagal mengecek barcode: ' + checkErr.message);
        return;
      }

      if (existingRows && existingRows.length > 0 && Number(existingRows[0].is_deleted || 0) === 0) {
        alert(`Barcode '${cleanBarcode}' sudah digunakan oleh produk aktif '${existingRows[0].name}'!`);
        return;
      }

      const payload = {
        store_id: storeId,
        sync_id: `PROD-WEB-${Date.now()}`,
        barcode: cleanBarcode,
        name: cleanName,
        unit_type: newUnitType.toUpperCase(),
        cost_price: Math.round(Number(newCost) || 0),
        price: Math.round(Number(newPrice) || 0),
        stock: Number(newStock) || 0,
        discount: Math.max(0, Math.min(100, Math.round(Number(newDiscount) || 0))),
        is_deleted: 0,
        updated_at: new Date().toISOString(),
      };

      // Upsert agar barcode yang pernah dihapus (soft-delete) otomatis aktif kembali
      const { error } = await supabase
        .from('cloud_products')
        .upsert([payload], { onConflict: 'store_id,barcode' });

      if (!error) {
        setSaveSuccessMsg(`Produk '${cleanName}' berhasil ditambahkan ke Cloud!`);
        setShowAddModal(false);
        setNewBarcode(''); setNewName(''); setNewCost(0); setNewPrice(0); setNewStock(0); setNewDiscount(0);
        fetchData();
        setTimeout(() => setSaveSuccessMsg(''), 4000);
      } else {
        alert('Gagal menyimpan produk ke Cloud: ' + error.message);
      }
    } catch (err: any) {
      alert('Error: ' + err.message);
    }
  };

  const isProductLowStock = (p: any) => {
    const st = Number(p.stock || 0);
    return p.unit_type === 'KG' ? st <= 2 : st <= 5;
  };

  const lowStockCount = products.filter(isProductLowStock).length;

  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) || p.barcode?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchLowStock = showOnlyLowStock ? isProductLowStock(p) : true;
    return matchSearch && matchLowStock;
  });

  const maxTrendAmount = Math.max(...weeklyTrend.map((t: any) => t.amount), 1000);

  // =========================================================================
  // VIEW 1: LANDING PAGE RESMI (JIKA TANPA PARAMETER TOKO)
  // =========================================================================
  if (!hasStoreParam) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
        {/* Top Navbar */}
        <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="NATA POS" className="h-9 w-auto object-contain rounded" onError={(e: any) => { e.target.style.display = 'none'; }} />
              <div>
                <div className="font-black text-lg text-white flex items-center gap-2 tracking-tight">
                  NATA POS <span className="bg-indigo-600 text-white text-[10px] font-black px-2 py-0.5 rounded">PRO</span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">Smart Hybrid POS & Cloud Services</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <a href="/docs" className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-800 transition">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                Panduan
              </a>

              <button
                onClick={() => { setStoreModalError(''); setShowStoreModal(true); }}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow-lg shadow-indigo-600/30"
              >
                <KeyRound className="w-4 h-4" />
                Masuk Dashboard Toko
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative overflow-hidden pt-16 pb-20 px-4 sm:px-8 border-b border-slate-800/80">
          <div className="absolute inset-0 bg-radial-gradient from-indigo-900/20 via-transparent to-transparent pointer-events-none"></div>
          <div className="max-w-5xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 px-3.5 py-1.5 rounded-full text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Software Kasir Hybrid: Solusi Terpadu Penjualan Ritel & Layanan Jasa
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
              Satu Aplikasi POS untuk <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-emerald-400 bg-clip-text text-transparent">
                Penjualan Barang & Order Jasa
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Software kasir <i>offline-first</i> yang dirancang tangguh dan andal untuk operasional harian: scan barcode instan, hitung otomatis order jasa & fotokopi, QRIS dinamis otomatis, serta pantau omzet toko secara real-time dari rumah melalui laptop maupun smartphone tanpa perlu menyentuh komputer kasir.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={() => { setStoreModalError(''); setShowStoreModal(true); }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold px-6 py-3.5 rounded-2xl text-sm transition shadow-xl shadow-indigo-600/30"
              >
                Buka Dashboard Toko Saya <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="https://wa.me/6285163193387?text=Halo%20NataPOS,%20saya%20tertarik%20dengan%20software%20kasir%20NATA%20POS%20PRO."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold px-6 py-3.5 rounded-2xl text-sm transition"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                Konsultasi & Pasang di Toko
              </a>
            </div>

            {/* 3 Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-12 text-left">
              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-white">100% Tetap Berjalan saat Offline</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Transaksi kasir, cetak printer, dan scan barcode tetap berjalan lancar meski internet toko sedang terputus.</p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-2">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-white">QRIS Dinamis Otomatis</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Nominal tagihan langsung ter-generate otomatis pada QR Code. Pelanggan tinggal scan dan bayar tanpa perlu mengetikkan nominal secara manual, bebas risiko salah transfer.</p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-2">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-white">Pantau Live dari Rumah (&lt; 0.2 Detik)</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Pantau grafik omzet, histori penjualan, dan saldo kas laci secara live dari rumah melalui laptop atau smartphone tanpa mengganggu kasir yang bertugas.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Business Segment Section */}
        <section className="py-16 px-4 sm:px-8 border-b border-slate-800/80">
          <div className="max-w-6xl mx-auto space-y-10">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Fleksibel & Teruji</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Cocok untuk Berbagai Jenis Usaha</h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">Satu sistem yang mampu beradaptasi dengan karakter bisnis ritel maupun layanan jasa kustom.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-slate-700 transition group">
                <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center group-hover:scale-105 transition">
                  <Copy className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-white">Fotokopi & Toko ATK</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Hitung cetak per lembar (A4, F4, A3, jilid, laminating), kelola stok alat tulis, dan cetak struk penjualan dalam satu transaksi.</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-slate-700 transition group">
                <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center group-hover:scale-105 transition">
                  <Palette className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-white">Digital Printing & Sablon</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Hitung meteran spanduk/banner, sablon, cetak stiker, catat DP, estimasi waktu selesai, dan kelola Surat Perintah Kerja (SPK).</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-slate-700 transition group">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-105 transition">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-white">Minimarket & Toko Ritel</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Scan barcode perkalian cepat (10*barang), multi-satuan bertingkat (Dus/Renceng/Pcs/KG), dan pengawasan stok fisik menipis.</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-slate-700 transition group">
                <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center group-hover:scale-105 transition">
                  <Wrench className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-white">Jasa & Custom Order</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Bengkel & servis, laundry, konveksi, atau usaha hybrid lainnya dengan pencatatan uang muka (DP) dan sisa tagihan yang akurat.</p>
              </div>
            </div>
          </div>
        </section>

        {/* PRICING & FEATURE TIER COMPARISON SECTION (CORNER RIBBON & CLEAN COPYWRITING) */}
        <section className="relative py-28 px-4 sm:px-8 border-b border-slate-800/80 bg-slate-950 overflow-hidden">
          {/* Latar Belakang Cahaya Ambient */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b18_1px,transparent_1px),linear-gradient(to_bottom,#1e293b18_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none"></div>
          <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none animate-pulse"></div>
          <div className="absolute -bottom-32 right-1/4 w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-[140px] pointer-events-none animate-pulse"></div>

          <div className="max-w-6xl mx-auto space-y-16 relative z-10">
            <div className="text-center space-y-3">
              <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 border border-indigo-500/25 px-4 py-1.5 rounded-full inline-flex items-center gap-2 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Pilihan Lisensi & Investasi Usaha
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                Investasi Sekali Bayar Tanpa Biaya Sewa Bulanan
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
                Dapatkan lisensi permanen software kasir desktop sebagai hak milik toko Anda, lengkap dengan bonus akses cloud di tahun pertama.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
              
              {/* TIER 1: NATA POS PRO */}
              <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/90 hover:border-slate-700 rounded-3xl p-7 sm:p-8 flex flex-col justify-between space-y-7 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(15,23,42,0.8)] group">
                <div className="space-y-5">
                  <div className="inline-block bg-slate-800 text-slate-300 text-[11px] font-extrabold px-3 py-1 rounded-lg border border-slate-700 tracking-wide">
                    STANDALONE (1 KASIR)
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white group-hover:text-indigo-300 transition-colors">NATA POS PRO</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">Solusi teruji untuk 1 komputer kasir mandiri pada toko ritel, minimarket, ATK, fotokopi, atau agen.</p>
                  </div>

                  {/* Nominal Harga Rapi */}
                  <div className="space-y-2 pt-1">
                    <div>
                      <div className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                        Rp 1.250.000
                      </div>
                      <div className="text-xs text-slate-400 font-semibold mt-1">
                        Lisensi Permanen (Lifetime) • Sekali Bayar
                      </div>
                    </div>
                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-bold p-3 rounded-2xl leading-relaxed">
                      🎁 <b>Bonus:</b> Gratis 1 Tahun Pertama Cloud Web Dashboard & WhatsApp Gateway!
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 space-y-3 text-xs text-slate-300 font-medium">
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>1 Komputer Kasir Utama</b> (Hak Milik Penuh)</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>100% Tetap Berjalan Tanpa Koneksi Internet</b></span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span>Penjualan Barang Ritel & Order Jasa 2-in-1</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>QRIS Dinamis Otomatis</b> (Nominal Terkunci)</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span>Cetak Struk Thermal & Logo Toko Jelas</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span>Kirim E-Nota Digital ke WhatsApp Pembeli</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>Web Dashboard Pantau Omzet 24 Jam</b></span></div>
                    <div className="flex items-center gap-2.5 text-slate-500"><X className="w-4 h-4 text-slate-600 shrink-0" /> <span>Multi-Kasir Jaringan Lokal (WiFi/LAN)</span></div>
                    <div className="flex items-center gap-2.5 text-slate-500"><X className="w-4 h-4 text-slate-600 shrink-0" /> <span>Layar Monitor Pengerjaan Pesanan (Workshop)</span></div>
                  </div>
                </div>

                <a
                  href="https://wa.me/6285163193387?text=Halo%20NataPOS,%20saya%20tertarik%20dengan%20Paket%20NATA%20POS%20PRO%20(Rp%201.250.000)."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center bg-slate-800 hover:bg-slate-700 text-white font-bold py-3.5 rounded-2xl text-xs transition duration-200 border border-slate-700 block shadow-md"
                >
                  Pilih Paket Pro
                </a>
              </div>

              {/* TIER 2: NATA POS ENTERPRISE (DENGAN CORNER RIBBON BADGE) */}
              <div className="bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-indigo-950/60 backdrop-blur-xl border-2 border-indigo-500 hover:border-indigo-400 rounded-3xl p-7 sm:p-8 flex flex-col justify-between space-y-7 shadow-[0_15px_50px_rgba(79,70,229,0.25)] relative transition-all duration-500 hover:-translate-y-2.5 hover:shadow-[0_25px_60px_rgba(79,70,229,0.4)] group overflow-hidden">
                
                {/* CORNER RIBBON BADGE (SUDUT KANAN ATAS ANTI-OVERLAP) */}
                <div className="absolute top-0 right-0 w-36 h-36 overflow-hidden pointer-events-none rounded-tr-3xl">
                  <div className="absolute transform rotate-45 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 text-white font-black text-[9px] tracking-wider uppercase py-1.5 right-[-38px] top-[26px] w-[145px] text-center shadow-lg shadow-indigo-950/80">
                    ⭐ REKOMENDASI
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="inline-block bg-indigo-500/20 text-indigo-300 text-[11px] font-extrabold px-3 py-1 rounded-lg border border-indigo-500/30 tracking-wide">
                    MULTI-TERMINAL & WORKSHOP
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white group-hover:text-indigo-300 transition-colors">
                      NATA POS ENTERPRISE
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">Solusi lengkap untuk percetakan, swalayan, atau ruko dengan ruang produksi terpisah.</p>
                  </div>

                  {/* Nominal Harga Rapi */}
                  <div className="space-y-2 pt-1">
                    <div>
                      <div className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                        Rp 2.450.000
                      </div>
                      <div className="text-xs text-indigo-300 font-semibold mt-1">
                        Lisensi Server Permanen • Bebas Tambah Kasir Klien
                      </div>
                    </div>
                    <div className="bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 text-[11px] font-bold p-3 rounded-2xl leading-relaxed">
                      🎁 <b>Bonus:</b> Gratis 1 Tahun Pertama Cloud Web, Portal WiFi, Layar Workshop & WhatsApp!
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 space-y-3 text-xs text-slate-200 font-medium">
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>Semua Fitur Versi Pro Lengkap</b></span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>Multi-Kasir Jaringan Lokal</b> (Kasir 1, 2, 3 terhubung)</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>Portal Kelola Produk & Omzet via WiFi</b> (/portal)</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>Layar Monitor Antrean Produksi</b> (/workshop 🔔)</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>Notifikasi WhatsApp Otomatis</b> saat pesanan selesai</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>Buku Piutang Terpusat</b> & Peringatan Hutang Pelanggan</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span>Pindai Server Otomatis (Tanpa Atur IP Manual)</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span>Harga Pokok (HPP) Rata-Rata Otomatis</span></div>
                  </div>
                </div>

                <a
                  href="https://wa.me/6285163193387?text=Halo%20NataPOS,%20saya%20ingin%20memilih%20Paket%20NATA%20POS%20ENTERPRISE%20(Rp%202.450.000)."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-3.5 rounded-2xl text-xs transition duration-200 shadow-xl shadow-indigo-600/40 block"
                >
                  Pilih Paket Enterprise 🚀
                </a>
              </div>

              {/* TIER 3: CUSTOM MULTI-CABANG / FRANCHISE */}
              <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/90 hover:border-slate-700 rounded-3xl p-7 sm:p-8 flex flex-col justify-between space-y-7 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(15,23,42,0.8)] group">
                <div className="space-y-5">
                  <div className="inline-block bg-purple-500/20 text-purple-300 text-[11px] font-extrabold px-3 py-1 rounded-lg border border-purple-500/30 tracking-wide">
                    FRANCHISE & MULTI-CABANG
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white group-hover:text-purple-300 transition-colors">CUSTOM FRANCHISE</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">Untuk pemilik banyak cabang toko dengan laporan omzet konsolidasi terpusat.</p>
                  </div>

                  {/* Nominal Harga Rapi Tanpa Pecah Baris */}
                  <div className="space-y-2 pt-1">
                    <div>
                      <div className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-baseline gap-2">
                        <span className="text-xs font-bold text-purple-400 uppercase">Mulai</span>
                        <span>Rp 4.900.000</span>
                      </div>
                      <div className="text-xs text-purple-300 font-semibold mt-1">
                        Sesuai Jumlah Cabang & Skala Bisnis
                      </div>
                    </div>
                    <div className="bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[11px] font-bold p-3 rounded-2xl leading-relaxed">
                      ☁️ <b>Dedicated:</b> Server Database Cloud Mandiri & Setup Private Gateway!
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 space-y-3 text-xs text-slate-300 font-medium">
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span><b>Semua Fitur Enterprise Lengkap</b></span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span>Laporan Keuangan Konsolidasi Multi-Cabang</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span>Mutasi Stok Antar-Cabang Terpusat</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span>Server & Database Dedicated Mandiri</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span>WhatsApp Gateway Server VPS Sendiri</span></div>
                    <div className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> <span>Prioritas Dukungan Teknis Langsung 24/7</span></div>
                  </div>
                </div>

                <a
                  href="https://wa.me/6285163193387?text=Halo%20NataPOS,%20saya%20ingin%20konsultasi%20Kustomisasi%20Multi-Cabang%20/%20Franchise."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center bg-slate-800 hover:bg-slate-700 text-white font-bold py-3.5 rounded-2xl text-xs transition duration-200 border border-slate-700 block shadow-md"
                >
                  Konsultasi Khusus Franchise
                </a>
              </div>

            </div>

            {/* KOTAK TRANSPARANSI KEBIJAKAN BIAYA (REDAKSI ELEGAN) */}
            <div className="bg-slate-900/70 backdrop-blur-xl border border-slate-800/90 p-6 sm:p-8 rounded-3xl max-w-4xl mx-auto text-center space-y-2 text-xs text-slate-400 shadow-2xl">
              <p className="font-extrabold text-slate-200 text-sm flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Transparansi & Jaminan Kepemilikan Lisensi Software:
              </p>
              <p className="leading-relaxed max-w-3xl mx-auto">
                Software kasir desktop NATA POS menggunakan model <b>Lisensi Permanen (Lifetime Access)</b> yang menjadi hak milik toko Anda seutuhnya dan dapat digunakan offline tanpa biaya langganan aplikasi. 
                Layanan Cloud Web Dashboard & WhatsApp Gateway gratis selama 1 tahun pertama. Biaya pemeliharaan server cloud di tahun berikutnya sangat terjangkau (hanya Rp 250.000 – Rp 350.000 / tahun). Jika tidak diperpanjang, aplikasi kasir desktop Anda tetap aktif 100% selamanya tanpa terkunci.
              </p>
            </div>
          </div>
        </section>

        {/* Feature Highlights Matrix */}
        <section className="py-16 px-4 sm:px-8">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Keunggulan Operasional</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Solusi Lengkap dari Kasir hingga Owner</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
              <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2.5">
                <div className="text-emerald-400 font-bold text-sm flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Kas Laci Anti-Bocor</div>
                <p className="text-slate-400">Rekonsiliasi otomatis saat tutup shift (Modal + Penjualan Tunai + Kas Masuk - Kas Keluar). Rekap langsung dikirim ke WhatsApp Owner.</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2.5">
                <div className="text-emerald-400 font-bold text-sm flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Multi-Satuan & HPP Otomatis</div>
                <p className="text-slate-400">Jual eceran PCS atau grosir DUS/PACK secara otomatis memotong stok yang sama dengan kalkulasi HPP laba bersih akurat.</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2.5">
                <div className="text-emerald-400 font-bold text-sm flex items-center gap-2"><CheckCircle className="w-4 h-4" /> WhatsApp Gateway Otomatis</div>
                <p className="text-slate-400">Kirim nota digital, invoice penawaran, dan notifikasi pesanan selesai langsung ke WhatsApp pelanggan hanya dengan 1 klik.</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2.5">
                <div className="text-emerald-400 font-bold text-sm flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Dashboard Analitik Real-Time</div>
                <p className="text-slate-400">Pantau omzet, laba kotor, rincian struk belanjaan, hingga status mesin kasir sedang online atau offline langsung dari smartphone.</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2.5">
                <div className="text-emerald-400 font-bold text-sm flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Auto-Backup & Keamanan Tinggi</div>
                <p className="text-slate-400">Database lokal dan cloud otomatis dicadangkan setiap hari sehingga data transaksi dan riwayat toko Anda selalu aman dari berbagai skenario gangguan.</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2.5">
                <div className="text-emerald-400 font-bold text-sm flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Tanpa Beban Langganan Mencekik</div>
                <p className="text-slate-400">Gunakan sistem secara mandiri untuk toko Anda tanpa takut data terkunci saat masa langganan habis.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <footer className="border-t border-slate-800 py-12 px-4 sm:px-8 text-center text-xs text-slate-500 space-y-4">
          <div className="max-w-xl mx-auto space-y-3">
            <h3 className="text-lg font-bold text-white">Siap Meningkatkan Kualitas Transaksi Toko Anda?</h3>
            <p className="text-slate-400">Hubungi tim pengembang NATA POS untuk informasi instalasi dan konsultasi gratis.</p>
            <a
              href="https://wa.me/6285163193387?text=Halo%20NataPOS,%20saya%20ingin%20jadwalkan%20pemasangan%20sistem%20POS."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl transition shadow-lg shadow-emerald-600/20"
            >
              <MessageCircle className="w-4 h-4" /> Hubungi Kami di WhatsApp
            </a>
          </div>
          <p className="pt-6 text-[11px] text-slate-600">© 2026 NATA POS PRO. All rights reserved.</p>
        </footer>

        {/* MODAL: INPUT KODE TOKO UNTUK MASUK KE DASHBOARD */}
        {showStoreModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-center">
              <div className="w-12 h-12 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-2xl flex items-center justify-center mx-auto">
                <Store className="w-6 h-6" />
              </div>

              <div>
                <h3 className="font-extrabold text-base text-white">Masuk Dashboard Toko</h3>
                <p className="text-xs text-slate-400 mt-0.5">Masukkan Kode Toko unik Anda untuk membuka dashboard.</p>
              </div>

              <form onSubmit={handleOpenSpecificStore} className="space-y-3 text-xs text-left">
                <div>
                  <label className="font-bold text-slate-300">Kode Toko Anda:</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: TOKO-01 / BERKAH"
                    value={storeCodeInput}
                    onChange={(e) => setStoreCodeInput(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-mono font-bold text-center text-sm focus:outline-none focus:border-indigo-500 uppercase"
                    autoFocus
                  />
                </div>

                {storeModalError && <p className="text-xs text-rose-400 font-bold text-center">{storeModalError}</p>}

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowStoreModal(false)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2.5 rounded-xl transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl transition shadow-lg shadow-indigo-600/30"
                  >
                    Buka Dashboard
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: HALAMAN KUNCI PIN / LOGIN EMAIL (JIKA BUKA TOKO TERTENTU)
  // =========================================================================
  if (!loadingStore && !storeInfo) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-8 text-center text-white space-y-4">
          <Store className="w-12 h-12 text-rose-500 mx-auto" />
          <div>
            <h2 className="text-lg font-bold">Toko Tidak Ditemukan</h2>
            <p className="text-xs text-slate-400 mt-1">Periksa kembali link atau parameter kode toko Anda.</p>
          </div>
          <a href="/" className="inline-block text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl transition">
            Kembali ke Halaman Utama
          </a>
        </div>
      </div>
    );
  }

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-8 shadow-2xl text-center">
          <div className="w-12 h-12 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
            {authView === 'PIN' ? <KeyRound className="w-6 h-6" /> : <Mail className="w-6 h-6" />}
          </div>
          <h2 className="text-lg font-extrabold text-white">{storeInfo?.store_name || 'NATA POS TOKO'}</h2>
          <p className="text-xs text-slate-400 mt-0.5 mb-5 font-mono text-indigo-300">{storeInfo?.store_code || 'TOKO-01'}</p>

          {authView === 'PIN' ? (
            <form onSubmit={handleVerifyPIN} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">Masukkan PIN Toko (4 Digit):</label>
                <input
                  type="password" maxLength={6} required placeholder="••••" value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="w-full py-3 px-4 bg-slate-950 border border-slate-700 rounded-xl text-center text-xl font-mono tracking-widest text-white focus:outline-none focus:border-indigo-500 font-bold"
                  autoFocus
                />
              </div>
              {authError && <p className="text-xs text-rose-400 font-bold">{authError}</p>}
              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <input
                  type="checkbox" id="remember" checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-0"
                />
                <label htmlFor="remember" className="cursor-pointer">Ingat saya di perangkat ini</label>
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl text-sm transition shadow-lg shadow-indigo-600/30">
                Buka Dashboard Toko
              </button>
            </form>
          ) : (
            <form onSubmit={handleEmailLogin} className="space-y-3 text-xs text-left">
              <div>
                <label className="font-bold text-slate-300">Email Pemilik Toko:</label>
                <input
                  type="email" required placeholder="owner@toko.com" value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="font-bold text-slate-300">Password:</label>
                <input
                  type="password" required placeholder="••••••••" value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              {authError && <p className="text-xs text-rose-400 font-bold text-center">{authError}</p>}
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl text-sm transition mt-2">
                Login Pemilik Toko
              </button>
            </form>
          )}
          <div className="pt-4 border-t border-slate-800 mt-6">
            <a href="/" className="text-xs text-slate-500 hover:text-slate-300 transition">&larr; Kembali ke Beranda</a>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: DASHBOARD LENGKAP TOKO KLIEN (SETELAH UNLOCKED)
  // =========================================================================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="NATA POS" className="h-9 w-auto object-contain rounded" onError={(e: any) => { e.target.style.display = 'none'; }} />
          <div>
            <h1 className="font-extrabold text-base leading-tight text-white flex items-center gap-2">
              {storeInfo?.store_name || 'NATA POS PUSAT'}
              <span className="bg-indigo-600/80 text-indigo-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono">
                {storeInfo?.store_code || 'TOKO-01'}
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">Smart POS & Cloud Services Dashboard</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1.5 text-xs px-3 py-1 rounded-full font-bold border transition ${
            isDesktopOnline ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}>
            <span className={`w-2 h-2 rounded-full ${isDesktopOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
            <span className="hidden sm:inline">POS Kasir:</span> {isDesktopOnline ? 'Online' : 'Offline'}
          </div>

          <a href="/docs" target="_blank" className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition border border-slate-700">
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Panduan</span>
          </a>

          <button onClick={fetchData} className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button onClick={handleLockDashboard} title="Kunci / Keluar" className="p-1.5 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-lg transition">
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Tabs */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'Ringkasan Toko', icon: TrendingUp },
            { id: 'finance', label: 'Laporan Keuangan & Laba Rugi', icon: DollarSign },
            { id: 'products', label: `Katalog Produk (${products.length})`, icon: ShoppingBag },
            { id: 'shifts', label: 'Rekap Kas Laci (Shift)', icon: Wallet },
            { id: 'orders', label: `Antrean Produksi & Jasa (${orders.length})`, icon: Layers },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                  isActive ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase">Omzet Hari Ini</p>
                  <h3 className="text-2xl font-black text-slate-900 mt-1">Rp {stats.omzetToday.toLocaleString()}</h3>
                </div>
                <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl"><TrendingUp className="w-6 h-6" /></div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase">Total Transaksi</p>
                  <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.trxCount} <span className="text-sm font-normal text-slate-500">Struk</span></h3>
                </div>
                <div className="bg-blue-50 text-blue-600 p-3 rounded-xl"><ShoppingBag className="w-6 h-6" /></div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase">Estimasi Laba Kotor</p>
                  <h3 className="text-2xl font-black text-emerald-600 mt-1">Rp {stats.profitEstimate.toLocaleString()}</h3>
                </div>
                <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl"><Wallet className="w-6 h-6" /></div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase">Kas Laci Kasir (Fisik)</p>
                  <h3 className={`text-2xl font-black mt-1 ${stats.activeShiftStatus === 'OPEN' ? 'text-slate-900' : 'text-slate-400'}`}>
                    {stats.activeShiftStatus === 'OPEN' ? `Rp ${stats.activeShiftDrawer.toLocaleString()}` : 'Rp 0'}
                  </h3>
                  <div className="text-[11px] font-bold mt-1 space-y-0.5">
                    {stats.activeShiftStatus === 'OPEN' ? (
                      <>
                        <div className="text-emerald-600">🟢 Shift Buka ({stats.activeCashier})</div>
                        <div className="text-slate-500 text-[10px] font-normal flex items-center gap-1.5 pt-0.5">
                          <span>💵 Tunai: <b>Rp {stats.activeShiftDrawer.toLocaleString()}</b></span>
                          <span>•</span>
                          <span>📱 QRIS/Bank: <b className="text-indigo-600">Rp {stats.activeShiftNonCash.toLocaleString()}</b></span>
                        </div>
                      </>
                    ) : (
                      <span className="text-slate-400">🔴 Shift Tutup (Standby)</span>
                    )}
                  </div>
                </div>
                <div className={`p-3 rounded-xl ${stats.activeShiftStatus === 'OPEN' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-400'}`}>
                  <Clock className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Visual 7 Days Chart */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <BarChart2 className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-sm text-slate-900">Grafik Penjualan 7 Hari Terakhir</h3>
                </div>
                <span className="text-xs text-slate-500 font-medium">Tren Omzet Toko</span>
              </div>

              <div className="grid grid-cols-7 gap-2 pt-6 items-end h-44">
                {weeklyTrend.map((item: any, idx: number) => {
                  const heightPercent = Math.max(8, Math.round((item.amount / maxTrendAmount) * 100));
                  const isToday = idx === weeklyTrend.length - 1;
                  return (
                    <div key={item.date} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                      <span className="text-[10px] font-bold text-slate-600 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                        Rp {item.amount >= 1000000 ? `${(item.amount / 1000000).toFixed(1)}jt` : `${(item.amount / 1000).toFixed(0)}k`}
                      </span>
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[42px] rounded-t-lg transition-all duration-500 ${
                          isToday ? 'bg-indigo-600 shadow-md shadow-indigo-500/30' : 'bg-slate-200 group-hover:bg-indigo-400'
                        }`}
                      ></div>
                      <span className={`text-[10px] font-bold mt-1 text-center truncate ${isToday ? 'text-indigo-600' : 'text-slate-500'}`}>
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Penjualan Terkini Hari Ini */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Penjualan Terkini (Hari Ini)
                </h3>
                <span className="text-xs text-slate-500">{transactions.length} Struk Masuk</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">No. Struk</th>
                      <th className="px-4 py-3">Waktu</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Metode</th>
                      <th className="px-4 py-3 text-right">Total Belanja</th>
                      <th className="px-4 py-3 text-center">Rincian Item</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {transactions.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Belum ada transaksi penjualan hari ini.</td></tr>
                    ) : (
                      transactions.map((t) => (
                        <tr key={t.receipt_no} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-mono font-bold text-indigo-600">{t.receipt_no}</td>
                          <td className="px-4 py-3 text-slate-500 font-mono">{formatTimeDisplay(t.created_at)}</td>
                          <td className="px-4 py-3 font-semibold text-slate-800">{t.customer_name || 'Umum'}</td>
                          <td className="px-4 py-3"><span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">{t.payment_method}</span></td>
                          <td className="px-4 py-3 text-right font-bold text-emerald-600">Rp {Number(t.total_amount).toLocaleString()}</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleOpenReceiptDetail(t)}
                              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded font-bold text-xs inline-flex items-center gap-1 transition"
                            >
                              <Eye className="w-3.5 h-3.5" /> Lihat
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LAPORAN KEUANGAN */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-indigo-600" />
                <span className="font-bold text-sm text-slate-900">Laporan Laba Rugi & Arus Kas</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                  {[
                    { id: 'today', label: 'Hari Ini' },
                    { id: '7days', label: '7 Hari' },
                    { id: 'month', label: 'Bulan Ini' },
                    { id: 'custom', label: 'Rentang Kustom' },
                    { id: 'all', label: 'Semua' },
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setFinancePeriod(btn.id as any)}
                      className={`px-3 py-1 text-xs font-bold rounded-md transition ${financePeriod === btn.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                {financePeriod === 'custom' && (
                  <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-lg border border-slate-200 text-xs">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="bg-white border border-slate-200 px-2 py-0.5 rounded text-xs font-medium"
                    />
                    <span>s/d</span>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="bg-white border border-slate-200 px-2 py-0.5 rounded text-xs font-medium"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center"><p className="text-xs font-bold text-slate-500 uppercase">Omzet Penjualan</p><ArrowUpRight className="w-4 h-4 text-blue-600" /></div>
                <h3 className="text-2xl font-black text-blue-600 mt-2">Rp {financeSummary.revenue.toLocaleString()}</h3>
                <p className="text-[11px] text-slate-400 mt-1">HPP Modal: Rp {financeSummary.cogs.toLocaleString()}</p>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center"><p className="text-xs font-bold text-slate-500 uppercase">Beban Operasional</p><ArrowDownRight className="w-4 h-4 text-rose-600" /></div>
                <h3 className="text-2xl font-black text-rose-600 mt-2">Rp {financeSummary.operationalExpenses.toLocaleString()}</h3>
                <p className="text-[11px] text-slate-400 mt-1">Gaji, Listrik, Operasional, dll.</p>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm bg-gradient-to-br from-white to-emerald-50/40">
                <div className="flex justify-between items-center"><p className="text-xs font-bold text-emerald-800 uppercase">Laba Bersih Riil</p><CheckCircle2 className="w-4 h-4 text-emerald-600" /></div>
                <h3 className="text-2xl font-black text-emerald-600 mt-2">Rp {financeSummary.netProfit.toLocaleString()}</h3>
                <p className="text-[11px] text-slate-500 mt-1">Laba Kotor dikurangi Beban Operasional</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200"><h3 className="font-bold text-sm text-slate-900">Rincian Pengeluaran Toko</h3></div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Tanggal & Waktu</th>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-4 py-3">Sumber Dana</th>
                      <th className="px-4 py-3">Keterangan</th>
                      <th className="px-4 py-3 text-right">Nominal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {expenses.length === 0 ? (
                      <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">Belum ada catatan pengeluaran toko.</td></tr>
                    ) : (
                      expenses.map((exp) => (
                        <tr key={exp.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 text-slate-500 font-mono">{formatFullDateDisplay(exp.created_at)}</td>
                          <td className="px-4 py-3 font-bold text-slate-800">{exp.category}</td>
                          <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded font-bold text-[10px] ${exp.is_cash === 1 ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>{exp.is_cash === 1 ? '💰 Kas Laci' : '🏦 Bank'}</span></td>
                          <td className="px-4 py-3 text-slate-600">{exp.note || '-'}</td>
                          <td className="px-4 py-3 text-right font-bold text-rose-600">Rp {Number(exp.amount).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: KATALOG PRODUK */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            {saveSuccessMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {saveSuccessMsg}
              </div>
            )}

            {/* BANNER NOTIFIKASI STOK MENIPIS */}
            {lowStockCount > 0 && (
              <div className="bg-amber-50 border border-amber-200 text-amber-950 px-4 py-3 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Perhatian: Terdapat <b className="text-rose-600 font-black">{lowStockCount} produk</b> dengan stok menipis (&le; 5 PCS / 2 KG).</span>
                </div>
                <button
                  onClick={() => setShowOnlyLowStock(!showOnlyLowStock)}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs transition shadow-sm ${
                    showOnlyLowStock ? 'bg-indigo-600 text-white' : 'bg-amber-200/90 hover:bg-amber-300 text-amber-900'
                  }`}
                >
                  {showOnlyLowStock ? 'Tampilkan Semua Produk' : '⚠️ Filter Stok Menipis Saja'}
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text" placeholder="Cari produk atau barcode..." value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-indigo-600"
                />
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition"
              >
                <PlusCircle className="w-4 h-4" /> Tambah Produk Baru
              </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Barcode</th>
                      <th className="px-4 py-3">Nama Produk</th>
                      <th className="px-4 py-3">Satuan</th>
                      <th className="px-4 py-3 text-right">Modal (HPP)</th>
                      <th className="px-4 py-3 text-right">Harga Jual (Web)</th>
                      <th className="px-4 py-3 text-center">Diskon (%)</th>
                      <th className="px-4 py-3 text-center">Stok</th>
                      <th className="px-4 py-3 text-center">Aksi Edit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredProducts.map((p) => {
                      const isEditing = editingId === p.id;
                      return (
                        <tr key={p.id} className={isEditing ? "bg-indigo-50/40" : "hover:bg-slate-50"}>
                          <td className="px-4 py-3 font-mono text-slate-500">
                            <span title="Barcode adalah kunci sinkronisasi dan tidak dapat diubah">{p.barcode}</span>
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-900">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-44 px-2 py-1 border border-indigo-500 rounded font-bold text-slate-900 bg-white"
                                placeholder="Nama Produk"
                              />
                            ) : (
                              p.name
                            )}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-600">
                            {isEditing ? (
                              <select
                                value={editUnitType}
                                onChange={(e) => setEditUnitType(e.target.value)}
                                className="px-2 py-1 border border-indigo-500 rounded font-semibold bg-white text-slate-700"
                              >
                                <option value="PCS">PCS</option>
                                <option value="LEMBAR">LEMBAR</option>
                                <option value="BUKU">BUKU</option>
                                <option value="KG">KG</option>
                                <option value="BOX">BOX</option>
                                <option value="PACK">PACK</option>
                                <option value="SET">SET</option>
                                <option value="RIM">RIM</option>
                              </select>
                            ) : (
                              p.unit_type
                            )}
                          </td>
                          <td className="px-4 py-3 text-right text-slate-500">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editCost}
                                onChange={(e) => setEditCost(Number(e.target.value))}
                                className="w-24 px-2 py-1 border border-indigo-500 rounded text-right bg-white text-slate-700"
                                title="Modal / HPP"
                              />
                            ) : (
                              `Rp ${Number(p.cost_price).toLocaleString()}`
                            )}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-indigo-600">
                            {isEditing ? (
                              <input
                                type="number" value={editPrice}
                                onChange={(e) => setEditPrice(Number(e.target.value))}
                                className="w-24 px-2 py-1 border border-indigo-500 rounded text-right font-bold bg-white"
                              />
                            ) : (
                              `Rp ${Number(p.price).toLocaleString()}`
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {isEditing ? (
                              <input
                                type="number" value={editDiscount}
                                onChange={(e) => setEditDiscount(Number(e.target.value))}
                                className="w-14 px-1 py-1 border border-indigo-500 rounded text-center bg-white"
                              />
                            ) : (
                              p.discount > 0 ? <span className="text-emerald-600 font-bold">{p.discount}%</span> : '-'
                            )}
                          </td>
                          <td className="px-4 py-3 text-center font-bold">
                            {isEditing ? (
                              <input
                                type="number"
                                step={editUnitType === 'KG' ? '0.01' : '1'}
                                value={editStock}
                                onChange={(e) => setEditStock(Number(e.target.value))}
                                className="w-20 px-2 py-1 border border-amber-500 rounded text-center font-bold bg-amber-50 text-slate-900"
                                title="Stock Opname / Penyesuaian Stok Fisik"
                              />
                            ) : isProductLowStock(p) ? (
                              <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full text-[11px] font-black border border-rose-200 inline-flex items-center gap-1">
                                ⚠️ {p.unit_type === 'KG' ? `${Number(p.stock)} KG` : `${p.stock} ${p.unit_type || 'PCS'}`}
                              </span>
                            ) : (
                              <span className="text-slate-700">{p.unit_type === 'KG' ? `${Number(p.stock)} KG` : `${p.stock} ${p.unit_type || 'PCS'}`}</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {isEditing ? (
                              <div className="flex items-center justify-center gap-1">
                                <button onClick={() => handleSavePrice(p.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded font-bold flex items-center gap-1 text-xs shadow-sm">
                                  <Check className="w-3 h-3" /> Simpan
                                </button>
                                <button onClick={() => setEditingId(null)} className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded font-bold text-xs">
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingId(p.id);
                                    setEditName(String(p.name || ''));
                                    setEditUnitType(String(p.unit_type || 'PCS').toUpperCase());
                                    setEditCost(Number(p.cost_price || 0));
                                    setEditPrice(Number(p.price || 0));
                                    setEditDiscount(Number(p.discount || 0));
                                    setEditStock(Number(p.stock || 0));
                                  }}
                                  className="bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 px-2 py-1 rounded font-bold flex items-center gap-1 text-xs border border-slate-200"
                                  title="Edit Produk & Opname Stok"
                                >
                                  <Edit3 className="w-3 h-3" /> Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p.id, p.name)}
                                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 px-2 py-1 rounded font-bold flex items-center gap-1 text-xs border border-rose-200"
                                  title="Hapus Produk"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SHIFTS */}
        {activeTab === 'shifts' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200"><h3 className="font-bold text-sm text-slate-900">Riwayat Kas Laci & Tutup Shift</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Kasir</th>
                    <th className="px-4 py-3">Waktu Buka</th>
                    <th className="px-4 py-3">Waktu Tutup</th>
                    <th className="px-4 py-3 text-right">Modal Awal</th>
                    <th className="px-4 py-3 text-right">Total Seharusnya</th>
                    <th className="px-4 py-3 text-right">Uang Fisik Laci</th>
                    <th className="px-4 py-3 text-right">Selisih</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {shifts.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-bold text-slate-900">{s.cashier_name}</td>
                      <td className="px-4 py-3 text-slate-500 font-mono">{formatFullDateDisplay(s.start_time)}</td>
                      <td className="px-4 py-3 text-slate-500 font-mono">{s.closed_at ? formatFullDateDisplay(s.closed_at) : '-'}</td>
                      <td className="px-4 py-3 text-right">Rp {Number(s.initial_cash).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-semibold">Rp {Number(s.expected_cash).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900">Rp {Number(s.actual_cash).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-600">Rp {Number(s.variance).toLocaleString()}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${s.status === 'OPEN' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{s.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: ANTREAN PRODUKSI & JASA */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200"><h3 className="font-bold text-sm text-slate-900">Monitoring Antrean Order Jasa & Produksi</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">No. Order</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">No. WhatsApp</th>
                    <th className="px-4 py-3">Prioritas</th>
                    <th className="px-4 py-3 text-right">Total Biaya</th>
                    <th className="px-4 py-3 text-center">Status Bayar</th>
                    <th className="px-4 py-3 text-center">Status Produksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono font-bold text-indigo-600">{o.no_order}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{o.nama_pelanggan}</td>
                      <td className="px-4 py-3 text-slate-500">{o.phone || '-'}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded font-bold text-[10px] ${o.prioritas === 'KILAT' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{o.prioritas}</span></td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-600">Rp {Number(o.total_harga).toLocaleString()}</td>
                      <td className="px-4 py-3 text-center"><span className={`px-2 py-0.5 rounded font-bold text-[10px] ${o.status_bayar === 'LUNAS' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{o.status_bayar}</span></td>
                      <td className="px-4 py-3 text-center"><span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-bold text-[10px]">{o.status_order}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* MODAL: DETAIL RINCIAN STRUK PENJUALAN */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  Rincian Struk Penjualan
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  No: <b className="text-indigo-600">{selectedReceipt.receipt_no}</b> | {formatFullDateDisplay(selectedReceipt.created_at)}
                </p>
              </div>
              <button onClick={() => setSelectedReceipt(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
              <div>Pelanggan: <b className="text-slate-800">{selectedReceipt.customer_name || 'Umum'}</b></div>
              <div>Metode Bayar: <b className="text-indigo-600">{selectedReceipt.payment_method}</b></div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="px-3 py-2">Item Barang</th>
                    <th className="px-3 py-2 text-center">Qty</th>
                    <th className="px-3 py-2 text-right">Harga</th>
                    <th className="px-3 py-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {loadingReceiptItems ? (
                    <tr><td colSpan={4} className="px-3 py-6 text-center text-slate-400">Memuat rincian item...</td></tr>
                  ) : receiptItems.length === 0 ? (
                    <tr><td colSpan={4} className="px-3 py-6 text-center text-slate-400">Tidak ada rincian item tersimpan.</td></tr>
                  ) : (
                    receiptItems.map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="px-3 py-2 font-semibold text-slate-800">{item.product_name}</td>
                        <td className="px-3 py-2 text-center text-slate-600">{item.quantity} {item.unit_name || 'PCS'}</td>
                        <td className="px-3 py-2 text-right text-slate-600">Rp {Number(item.price_at_sale).toLocaleString()}</td>
                        <td className="px-3 py-2 text-right font-bold text-slate-900">Rp {Number(item.subtotal).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-right">
              {Number(selectedReceipt.discount_amount || 0) > 0 && (
                <div className="text-slate-500">Diskon Transaksi: - Rp {Number(selectedReceipt.discount_amount).toLocaleString()}</div>
              )}
              <div className="text-sm font-black text-slate-900">
                Total Tagihan: <span className="text-emerald-600">Rp {Number(selectedReceipt.total_amount).toLocaleString()}</span>
              </div>
              <div className="text-slate-500">
                Dibayar: Rp {Number(selectedReceipt.paid_amount).toLocaleString()} | Kembalian: Rp {Number(selectedReceipt.change_amount).toLocaleString()}
              </div>
            </div>

            <button
              onClick={() => setSelectedReceipt(null)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition"
            >
              Tutup Rincian
            </button>
          </div>
        </div>
      )}

      {/* MODAL: TAMBAH PRODUK BARU */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-600" />
                Tambah Produk Baru ke Cloud
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700">Barcode / SKU Produk:</label>
                <input
                  type="text" required placeholder="Scan / Ketik barcode"
                  value={newBarcode} onChange={(e) => setNewBarcode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1 font-semibold focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700">Nama Produk Lengkap:</label>
                <input
                  type="text" required placeholder="Nama barang..."
                  value={newName} onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1 font-semibold focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Tipe Satuan:</label>
                  <select
                    value={newUnitType} onChange={(e) => setNewUnitType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1 font-semibold focus:outline-none focus:border-indigo-600"
                  >
                    <option value="PCS">PCS</option>
                    <option value="LEMBAR">LEMBAR</option>
                    <option value="BUKU">BUKU</option>
                    <option value="KG">KG (Timbangan)</option>
                    <option value="BOX">BOX</option>
                    <option value="PACK">PACK</option>
                    <option value="SET">SET</option>
                    <option value="RIM">RIM</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Stok Awal:</label>
                  <input
                    type="number" value={newStock} onChange={(e) => setNewStock(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1 font-semibold focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Modal (HPP):</label>
                  <input
                    type="number" value={newCost} onChange={(e) => setNewCost(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1 font-semibold focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Harga Jual Dasar (Rp):</label>
                  <input
                    type="number" required value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1 font-bold text-indigo-600 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-sm">
                  Simpan Produk ke Cloud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
