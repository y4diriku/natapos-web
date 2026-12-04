'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  ShieldCheck, 
  Store, 
  PlusCircle, 
  Search, 
  Copy, 
  ExternalLink, 
  Check, 
  Lock, 
  RefreshCw, 
  Power, 
  Layers,
  X,
  Phone,
  Key,
  Calendar,
  CheckCircle2,
  Users,
  Edit3,
  Trash2,
  AlertTriangle,
  Sliders,
  Activity,
  Printer,
  Cpu,
  MessageSquare,
  Eye,
  EyeOff
} from 'lucide-react';

export default function SuperadminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal Tambah Toko
  const [showAddModal, setShowAddModal] = useState(false);
  const [storeName, setStoreName] = useState('');
  const [storeCode, setStoreCode] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pin, setPin] = useState('1234');
  const [authMode, setAuthMode] = useState<'PIN' | 'EMAIL'>('PIN');
  const [createdSuccess, setCreatedSuccess] = useState<any>(null);

  // Modal Edit Toko
  const [editingStore, setEditingStore] = useState<any | null>(null);
  const [editStoreName, setEditStoreName] = useState('');
  const [editStoreCode, setEditStoreCode] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editPin, setEditPin] = useState('');
  const [editAuthMode, setEditAuthMode] = useState<'PIN' | 'EMAIL'>('PIN');
  const [editIsActive, setEditIsActive] = useState<boolean>(true);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Modal 3: Kontrol POS Remote & Diagnostik
  const [remoteStore, setRemoteStore] = useState<any | null>(null);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteSaving, setRemoteSaving] = useState(false);
  const [remoteForceSync, setRemoteForceSync] = useState(false);
  const [remoteUpdatedInfo, setRemoteUpdatedInfo] = useState('');
  const [remoteDiag, setRemoteDiag] = useState<Record<string, any>>({});
    const [remoteDesiredVer, setRemoteDesiredVer] = useState<number>(0);
    const [remoteAppliedVer, setRemoteAppliedVer] = useState<number>(0);
    const [remoteReportedCfg, setRemoteReportedCfg] = useState<Record<string, string> | null>(null);
    const [remoteSyncBadge, setRemoteSyncBadge] = useState<{ label: string; tone: 'emerald' | 'amber' | 'orange' | 'slate' | 'rose'; detail: string }>({
      label: 'Belum Terhubung',
      tone: 'rose',
      detail: 'Menunggu handshake dari PC kasir'
    });
  const [showWaSecrets, setShowWaSecrets] = useState(false);
  const [remoteCfg, setRemoteCfg] = useState<Record<string, string>>({
    pos_mode: 'retail',
    kasbon_enabled: '0',
    wa_image_btn_enabled: '0',
    wa_text_btn_enabled: '0',
    cashier_theme: 'charcoal',
    paper_size: '58mm',
    lan_role: 'STANDALONE',
    terminal_id: 'K1',
    store_name: '',
    store_address: '',
    store_address2: '',
    receipt_footer: '',
    receipt_footer2: '',
    bank_account: '',
    owner_wa_phone: '',
    store_pin: '1234',
    max_cashout_limit: '500000',
    idle_minutes: '15',
    min_stock_limit: '5',
    wa_enabled: '0',
    wa_provider: 'FONNTE',
    wa_vps_url: '',
    wa_vps_key: '',
    wa_fonnte_token: '',
    wa_message_template: ''
  });

  const openRemoteModal = async (store: any) => {
    setRemoteStore(store);
    setRemoteLoading(true);
    setRemoteDiag({});
    setRemoteForceSync(false);
    setShowWaSecrets(false);
    setRemoteUpdatedInfo('Memuat data dari PC kasir...');
    setRemoteCfg({
      pos_mode: 'retail',
      kasbon_enabled: '0',
      wa_image_btn_enabled: '0',
      wa_text_btn_enabled: '0',
      cashier_theme: 'charcoal',
      paper_size: '58mm',
      lan_role: 'STANDALONE',
      terminal_id: 'K1',
      store_name: store.store_name || '',
      store_address: store.address || '',
      store_address2: '',
      receipt_footer: 'Terima Kasih Atas Kunjungan Anda',
      receipt_footer2: '',
      bank_account: '',
      owner_wa_phone: store.phone || '',
      store_pin: store.pin || '1234',
      max_cashout_limit: '500000',
      idle_minutes: '15',
      min_stock_limit: '5',
      wa_enabled: '0',
      wa_provider: 'FONNTE',
      wa_vps_url: '',
      wa_vps_key: '',
      wa_fonnte_token: '',
      wa_message_template: ''
    });

    try {
      const { data } = await supabase
        .from('cloud_store_settings')
        .select('*')
        .eq('store_id', store.id)
        .maybeSingle();

        if (data) {
          const dVer = Number(data.desired_version || 0);
          const aVer = Number(data.applied_version || 0);
          setRemoteDesiredVer(dVer);
          setRemoteAppliedVer(aVer);

          const reportedObj = (data.reported_settings_json && typeof data.reported_settings_json === 'object')
            ? data.reported_settings_json
            : null;
          setRemoteReportedCfg(reportedObj);

          const isPending = dVer > aVer;
          const effectiveCfg = (!isPending && reportedObj && Object.keys(reportedObj).length > 0)
            ? reportedObj
            : (data.settings_json && typeof data.settings_json === 'object' ? data.settings_json : {});

          if (effectiveCfg && Object.keys(effectiveCfg).length > 0) {
            setRemoteCfg((prev) => ({ ...prev, ...effectiveCfg }));
          }
          if (data.diagnostics_json && typeof data.diagnostics_json === 'object') {
            setRemoteDiag(data.diagnostics_json);
          }
          setRemoteForceSync(Boolean(data.force_full_sync));

          const lastSeenRaw = data.last_seen_at || data.updated_at;
          const lastSeenMs = lastSeenRaw ? new Date(lastSeenRaw).getTime() : 0;
          const isOnline = lastSeenMs > 0 && (Date.now() - lastSeenMs) <= 2 * 60 * 1000;
          const lastSeenStr = lastSeenRaw ? new Date(lastSeenRaw).toLocaleString('id-ID') : '-';
          const lastSyncStr = data.last_synced_at ? new Date(data.last_synced_at).toLocaleString('id-ID') : lastSeenStr;
          const appVerStr = data.app_version || data.diagnostics_json?.app_version || '-';

          if (!lastSeenRaw) {
            setRemoteSyncBadge({ label: 'Belum Terhubung', tone: 'rose', detail: 'PC kasir belum pernah online' });
          } else if (isOnline && !isPending) {
            setRemoteSyncBadge({ label: 'Online • Tersinkron', tone: 'emerald', detail: `v${appVerStr} • Sinkron: ${lastSyncStr}` });
          } else if (isOnline && isPending) {
            setRemoteSyncBadge({ label: `Online • Menunggu Sinkron (v${aVer} → v${dVer})`, tone: 'amber', detail: `v${appVerStr} • Terapkan dalam ±20 detik` });
          } else if (!isOnline && isPending) {
            setRemoteSyncBadge({ label: `Offline • Pending Update (v${aVer} → v${dVer})`, tone: 'orange', detail: `Terakhir online: ${lastSeenStr}` });
          } else {
            setRemoteSyncBadge({ label: 'Offline • Tersinkron', tone: 'slate', detail: `v${appVerStr} • Terakhir online: ${lastSeenStr}` });
          }

          const by = data.updated_by || '-';
          const at = data.updated_at ? new Date(data.updated_at).toLocaleString('id-ID') : '-';
          setRemoteUpdatedInfo(`Terakhir diubah oleh: ${by} (${at}) • Versi Config: v${aVer}/${dVer}`);
        } else {
          setRemoteDesiredVer(0);
          setRemoteAppliedVer(0);
          setRemoteReportedCfg(null);
          setRemoteSyncBadge({ label: 'Belum Terhubung', tone: 'rose', detail: 'PC kasir belum mengirim profil awal' });
          setRemoteUpdatedInfo('PC kasir belum mengirim profil pengaturan (akan tersinkron otomatis saat POS online).');
        }
    } catch (err) {
      console.error(err);
      setRemoteUpdatedInfo('Gagal memuat telemetry pengaturan.');
    } finally {
      setRemoteLoading(false);
    }
  };

  const handleSaveRemoteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remoteStore) return;
    setRemoteSaving(true);
    try {
        const nowIso = new Date().toISOString();
        const nextDesiredVer = Math.max(remoteDesiredVer, remoteAppliedVer) + 1;
        const { error } = await supabase
          .from('cloud_store_settings')
          .upsert(
            {
              store_id: remoteStore.id,
              settings_json: remoteCfg,
              desired_version: nextDesiredVer,
            updated_by: 'superadmin',
            updated_at: nowIso
          },
          { onConflict: 'store_id' }
        );

      if (error) {
        alert('Gagal menyimpan konfigurasi remote: ' + error.message);
        return;
      }

      // Selaraskan juga master tabel stores jika nama/PIN/WA diubah
      await supabase
        .from('stores')
        .update({
          store_name: (remoteCfg.store_name || remoteStore.store_name).trim(),
          pin: (remoteCfg.store_pin || remoteStore.pin || '1234').trim(),
          phone: (remoteCfg.owner_wa_phone || remoteStore.phone || '-').trim(),
          updated_at: nowIso
        })
        .eq('id', remoteStore.id);

      setSaveSuccessMsg(`Konfigurasi remote '${remoteStore.store_name}' tersimpan! PC kasir akan menerapkan dalam ±20–30 detik.`);
      setRemoteStore(null);
      fetchAllStores();
      setTimeout(() => setSaveSuccessMsg(''), 5000);
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setRemoteSaving(false);
    }
  };

  const handleTriggerForceSync = async () => {
    if (!remoteStore) return;
    try {
      const { error } = await supabase
        .from('cloud_store_settings')
        .upsert(
          {
            store_id: remoteStore.id,
            settings_json: remoteCfg,
            force_full_sync: true
          },
          { onConflict: 'store_id' }
        );

      if (error) {
        alert('Gagal mengirim perintah Force Sync: ' + error.message);
        return;
      }
      setRemoteForceSync(true);
      alert('Perintah Force Full Sync dikirim! PC kasir akan menarik ulang seluruh katalog produk pada siklus sinkronisasi berikutnya (±20 detik).');
    } catch (err: any) {
      alert('Error: ' + err.message);
    }
  };

  // Fetch All Stores
  const fetchAllStores = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .order('created_at', { ascending: false });

      if (data) setStores(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllStores();
    }
  }, [isAuthenticated]);

  // Handle Login Master Founder via Server RPC
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const { data: isValid, error } = await supabase.rpc('verify_superadmin_password', {
        p_password: passInput.trim()
      });

      if (error || isValid !== true) {
        setErrorMsg('Password Master Founder salah!');
        setPassInput('');
      } else {
        setIsAuthenticated(true);
        setErrorMsg('');
      }
    } catch (err) {
      setErrorMsg('Gagal memverifikasi password master.');
    }
  };

  const handleNameChange = (val: string) => {
    setStoreName(val);
    const slug = val
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    setStoreCode(slug);
  };

  const handleEditNameChange = (val: string) => {
    setEditStoreName(val);
  };

  // Submit Toko Baru
  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName || !storeCode) {
      alert('Nama Toko dan Store Code wajib diisi!');
      return;
    }

    try {
      const payload = {
        store_name: storeName.trim(),
        store_code: storeCode.trim().toUpperCase(),
        phone: phone.trim() || '-',
        address: address.trim() || '-',
        pin: pin.trim() || '1234',
        auth_mode: authMode,
        is_active: true,
      };

      const { data, error } = await supabase
        .from('stores')
        .insert([payload])
        .select()
        .single();

      if (error) {
        alert('Gagal membuat toko: ' + error.message);
        return;
      }

      setCreatedSuccess(data);
      fetchAllStores();
    } catch (err: any) {
      alert('Error: ' + err.message);
    }
  };

  // Open Edit Modal
  const openEditModal = (store: any) => {
    setEditingStore(store);
    setEditStoreName(store.store_name || '');
    setEditStoreCode(store.store_code || '');
    setEditPhone(store.phone || '');
    setEditAddress(store.address || '');
    setEditPin(store.pin || '1234');
    setEditAuthMode(store.auth_mode === 'EMAIL' ? 'EMAIL' : 'PIN');
    setEditIsActive(store.is_active !== false);
  };

  // Save Edit Store
  const handleUpdateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStore || !editStoreName || !editStoreCode) {
      alert('Nama Toko dan Store Code wajib diisi!');
      return;
    }

    try {
      const payload = {
        store_name: editStoreName.trim(),
        store_code: editStoreCode.trim().toUpperCase(),
        phone: editPhone.trim() || '-',
        address: editAddress.trim() || '-',
        pin: editPin.trim() || '1234',
        auth_mode: editAuthMode,
        is_active: editIsActive,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('stores')
        .update(payload)
        .eq('id', editingStore.id);

      if (error) {
        alert('Gagal mengupdate toko: ' + error.message);
        return;
      }

      setSaveSuccessMsg(`Toko '${editStoreName}' berhasil diperbarui!`);
      setEditingStore(null);
      fetchAllStores();
      setTimeout(() => setSaveSuccessMsg(''), 4000);
    } catch (err: any) {
      alert('Error: ' + err.message);
    }
  };

  // Hapus Toko Permanen (Cascade Clean Database)
  const handleDeleteStore = async (store: any) => {
    const confirmMsg = `⚠️ PERINGATAN HAPUS PERMANEN!\n\nApakah Anda yakin ingin menghapus toko '${store.store_name}' (${store.store_code})?\n\nSeluruh data transaksi, produk, shift, dan keuangan cloud toko ini akan dihapus total.`;
    if (!window.confirm(confirmMsg)) {
      return;
    }

    const doubleCheck = prompt(`Ketik '${store.store_code}' untuk konfirmasi penghapusan permanen:`);
    if (doubleCheck !== store.store_code) {
      alert('Penghapusan dibatalkan. Kode toko tidak cocok.');
      return;
    }

    try {
      // Bersihkan data transaksi dan entitas anak
      await Promise.all([
        supabase.from('cloud_transaction_items').delete().eq('store_id', store.id),
        supabase.from('cloud_transactions').delete().eq('store_id', store.id),
        supabase.from('cloud_products').delete().eq('store_id', store.id),
        supabase.from('cloud_product_units').delete().eq('store_id', store.id),
        supabase.from('cloud_shift_logs').delete().eq('store_id', store.id),
        supabase.from('cloud_expenses').delete().eq('store_id', store.id),
        supabase.from('cloud_orders_jasa').delete().eq('store_id', store.id),
        supabase.from('cloud_customers').delete().eq('store_id', store.id),
        supabase.from('cloud_services').delete().eq('store_id', store.id),
        supabase.from('cloud_store_settings').delete().eq('store_id', store.id),
      ]);

      // Hapus data toko di master tabel stores
      const { error } = await supabase.from('stores').delete().eq('id', store.id);

      if (error) {
        alert('Gagal menghapus toko: ' + error.message);
        return;
      }

      alert(`Toko '${store.store_name}' berhasil dihapus permanen dari database.`);
      fetchAllStores();
    } catch (err: any) {
      alert('Error saat menghapus: ' + err.message);
    }
  };

  const copyStoreLink = (code: string, id: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const link = `${origin}/${code}`;
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const copyUUID = (uuid: string) => {
    navigator.clipboard.writeText(uuid);
    setCopiedId(uuid);
    setTimeout(() => setCopiedId(null), 2500);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-8 shadow-2xl text-center">
          <div className="w-14 h-14 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-extrabold text-white">NATA POS Superadmin</h1>
          <p className="text-xs text-slate-400 mt-1 mb-6">Portal Khusus Founder & Manajemen Klien</p>

          <form onSubmit={handleAuth} className="space-y-3">
            <input
              type="password"
              placeholder="Masukkan Password Master..."
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500 text-center font-bold"
              autoFocus
            />
            {errorMsg && <p className="text-xs text-rose-400 font-bold">{errorMsg}</p>}
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-sm transition shadow-lg shadow-indigo-600/20"
            >
              Buka Portal Superadmin
            </button>
          </form>
          <p className="text-[11px] text-slate-500 mt-6">© 2026 Nata Developer Master Portal</p>
        </div>
      </div>
    );
  }

  const filteredStores = stores.filter(
    (s) =>
      s.store_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.store_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.phone?.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800 px-6 py-4 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-white text-lg">
            N
          </div>
          <div>
            <h1 className="font-extrabold text-base leading-none text-white flex items-center gap-2">
              NATA POS SUPERADMIN PORTAL
              <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                Founder Mode
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">Pusat Manajemen Multi-Toko Klien NATA POS</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAllStores}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setIsAuthenticated(false)}
            className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Power className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {saveSuccessMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {saveSuccessMsg}
          </div>
        )}

        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-800/80 border border-slate-700/80 p-5 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Toko Klien</p>
              <h3 className="text-3xl font-black text-white mt-1">{stores.length} Toko</h3>
            </div>
            <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center">
              <Store className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 p-5 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Toko Aktif</p>
              <h3 className="text-3xl font-black text-emerald-400 mt-1">
                {stores.filter((s) => s.is_active !== false).length} Aktif
              </h3>
            </div>
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 p-5 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Akses Cepat</p>
              <button
                onClick={() => {
                  setCreatedSuccess(null);
                  setShowAddModal(true);
                }}
                className="mt-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-indigo-600/30"
              >
                <PlusCircle className="w-4 h-4" /> + Daftarkan Toko Baru
              </button>
            </div>
            <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Toolbar & Search */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama toko, kode toko, atau nomor telepon..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <span className="text-xs text-slate-400 whitespace-nowrap font-medium">
            Menampilkan {filteredStores.length} dari {stores.length} toko
          </span>
        </div>

        {/* Stores Table */}
        <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold border-b border-slate-700">
                <tr>
                  <th className="px-5 py-4">Toko / Brand</th>
                  <th className="px-4 py-4">Kode Toko (URL)</th>
                  <th className="px-4 py-4">Kunci Store ID (UUID)</th>
                  <th className="px-4 py-4">PIN Akses</th>
                  <th className="px-4 py-4">Mode Login</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Kontak / Alamat</th>
                  <th className="px-5 py-4 text-center">Aksi Manajemen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60 font-medium">
                {filteredStores.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-slate-500">
                      Tidak ada toko klien yang ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredStores.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-800/80 transition">
                      <td className="px-5 py-4">
                        <div className="font-extrabold text-sm text-white">{s.store_name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">Dibuat: {new Date(s.created_at).toLocaleDateString('id-ID')}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="bg-indigo-500/20 text-indigo-300 font-mono font-bold px-2.5 py-1 rounded-lg border border-indigo-500/30">
                          {s.store_code}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-300 text-[11px]">
                            {s.id.substring(0, 13)}...
                          </span>
                          <button
                            onClick={() => copyUUID(s.id)}
                            title="Salin UUID Lengkap"
                            className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition"
                          >
                            {copiedId === s.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="bg-slate-900 text-slate-300 font-mono font-bold px-2 py-1 rounded border border-slate-700">
                          {s.pin || '1234'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          s.auth_mode === 'EMAIL' ? 'bg-blue-500/20 text-blue-300' : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {s.auth_mode || 'PIN'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          s.is_active !== false ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}>
                          {s.is_active !== false ? 'AKTIF' : 'NONAKTIF'}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-300">
                        <div>{s.phone || '-'}</div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[150px]">{s.address || '-'}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1.5 flex-wrap">
                          <button
                            onClick={() => copyStoreLink(s.store_code, s.id)}
                            className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition"
                            title="Salin Link Dashboard Klien"
                          >
                            {copiedId === s.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            Link
                          </button>
                          <a
                            href={`/${s.store_code}`}
                            target="_blank"
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition"
                            title="Buka Dashboard Toko Ini"
                          >
                            <ExternalLink className="w-3 h-3" /> Buka
                          </a>
                          <button
                            onClick={() => openRemoteModal(s)}
                            className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition"
                            title="Kontrol Pengaturan POS Desktop & Diagnostik"
                          >
                            <Sliders className="w-3 h-3" /> POS Remote
                          </button>
                          <button
                            onClick={() => openEditModal(s)}
                            className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition"
                            title="Edit Data / Kode Toko"
                          >
                            <Edit3 className="w-3 h-3" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteStore(s)}
                            className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition"
                            title="Hapus Toko Permanen"
                          >
                            <Trash2 className="w-3 h-3" /> Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* MODAL 1: TAMBAH TOKO BARU */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800">
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <Store className="w-5 h-5 text-indigo-400" />
                Daftarkan Toko Klien Baru
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {createdSuccess ? (
              <div className="space-y-4 text-xs">
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" /> Toko Berhasil Didaftarkan!
                  </div>
                  <p>Berikan Kunci Store ID ini kepada klien untuk dimasukkan ke aplikasi desktop:</p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="text-slate-400">Nama Toko: <b className="text-white">{createdSuccess.store_name}</b></div>
                  <div className="text-slate-400">Store Code: <b className="text-indigo-400">{createdSuccess.store_code}</b></div>
                  <div className="text-slate-400">PIN Default: <b className="text-white">{createdSuccess.pin}</b></div>
                  <div className="text-slate-400 pt-1">Kunci Store ID (UUID):</div>
                  <div className="font-mono text-emerald-400 font-bold break-all bg-slate-900 p-2 rounded border border-slate-800">
                    {createdSuccess.id}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => copyUUID(createdSuccess.id)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded-xl transition"
                  >
                    Salin Store ID
                  </button>
                  <button
                    onClick={() => {
                      setCreatedSuccess(null);
                      setShowAddModal(false);
                    }}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl transition"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateStore} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-300">Nama Toko / Brand:</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Toko Berkah Jaya / Nata Printing"
                    value={storeName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300">Store Code (URL Kustom):</label>
                  <input
                    type="text"
                    required
                    placeholder="BERKAH-JAYA"
                    value={storeCode}
                    onChange={(e) => setStoreCode(e.target.value.toUpperCase().replace(/\s+/g, '-'))}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-indigo-400 font-mono font-bold focus:outline-none focus:border-indigo-500 uppercase"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Link Klien: <code>natapos.vercel.app/{storeCode || 'KODE'}</code></p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-300">PIN Akses (4-6 Digit):</label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-mono font-bold text-center focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-300">Mode Proteksi:</label>
                    <select
                      value={authMode}
                      onChange={(e) => setAuthMode(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-bold focus:outline-none focus:border-indigo-500"
                    >
                      <option value="PIN">Proteksi PIN Toko</option>
                      <option value="EMAIL">Login Email & Password</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-300">No. WhatsApp Klien:</label>
                  <input
                    type="text"
                    placeholder="08xxxxxxxxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300">Alamat Toko (Opsional):</label>
                  <input
                    type="text"
                    placeholder="Kota / Alamat lengkap..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/30 transition"
                  >
                    Daftarkan & Generate ID
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT DATA TOKO / KODE TOKO */}
      {editingStore && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800">
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-amber-400" />
                Edit Data Toko / Kode Toko
              </h3>
              <button onClick={() => setEditingStore(null)} className="text-slate-400 hover:text-white p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStore} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-300">Nama Toko / Brand:</label>
                <input
                  type="text"
                  required
                  value={editStoreName}
                  onChange={(e) => handleEditNameChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300">Store Code (URL Kustom):</label>
                <input
                  type="text"
                  required
                  value={editStoreCode}
                  onChange={(e) => setEditStoreCode(e.target.value.toUpperCase().replace(/\s+/g, '-'))}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-indigo-400 font-mono font-bold focus:outline-none focus:border-indigo-500 uppercase"
                />
                <p className="text-[10px] text-slate-500 mt-1">Link Klien: <code>natapos.vercel.app/{editStoreCode}</code></p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-300">PIN Akses Toko:</label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={editPin}
                    onChange={(e) => setEditPin(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-mono font-bold text-center focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-300">Status Toko:</label>
                  <select
                    value={editIsActive ? 'AKTIF' : 'NONAKTIF'}
                    onChange={(e) => setEditIsActive(e.target.value === 'AKTIF')}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-bold focus:outline-none focus:border-indigo-500"
                  >
                    <option value="AKTIF">🟢 Aktif</option>
                    <option value="NONAKTIF">🔴 Nonaktif</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300">Mode Proteksi Login:</label>
                <select
                  value={editAuthMode}
                  onChange={(e) => setEditAuthMode(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-bold focus:outline-none focus:border-indigo-500"
                >
                  <option value="PIN">Proteksi PIN Toko</option>
                  <option value="EMAIL">Login Email & Password</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-300">No. WhatsApp Klien:</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300">Alamat Toko:</label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStore(null)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold shadow-lg transition"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: KONTROL POS REMOTE & DIAGNOSTIK */}
      {remoteStore && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4 pb-3 border-b border-slate-800">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-emerald-400" />
                      Kontrol POS Remote & Diagnostik — {remoteStore.store_name}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        remoteSyncBadge.tone === 'emerald'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : remoteSyncBadge.tone === 'amber'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : remoteSyncBadge.tone === 'orange'
                          ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                          : remoteSyncBadge.tone === 'slate'
                          ? 'bg-slate-800 text-slate-300 border-slate-700'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {remoteSyncBadge.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {remoteSyncBadge.detail} • {remoteUpdatedInfo}
                  </p>
                  {remoteReportedCfg && Object.keys(remoteReportedCfg).length > 0 && (
                    <button
                      type="button"
                      onClick={() => setRemoteCfg((prev) => ({ ...prev, ...remoteReportedCfg }))}
                      className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 underline"
                    >
                      Muat Ulang Pengaturan Aktual dari PC Kasir
                    </button>
                  )}
                </div>
              <button onClick={() => setRemoteStore(null)} className="text-slate-400 hover:text-white p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {remoteLoading ? (
              <div className="py-12 text-center text-xs text-slate-400">Memuat status perangkat & pengaturan POS...</div>
            ) : (
              <form onSubmit={handleSaveRemoteSettings} className="space-y-5 text-xs">
                {/* PANEL DIAGNOSTIK & FORCE SYNC */}
                <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-indigo-400 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                      <Activity className="w-4 h-4" /> Diagnostik Perangkat Kasir Lokal
                    </span>
                    <button
                      type="button"
                      onClick={handleTriggerForceSync}
                      className={`px-3 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1.5 transition ${
                        remoteForceSync
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${remoteForceSync ? 'animate-spin' : ''}`} />
                      {remoteForceSync ? 'Menunggu PC Kasir Eksekusi...' : 'Force Full Sync Produk'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                      <div className="text-[10px] text-slate-400">Versi Aplikasi</div>
                      <div className="font-mono font-extrabold text-white mt-0.5">{remoteDiag.app_version || '-'}</div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                      <div className="text-[10px] text-slate-400">Produk Lokal SQLite</div>
                      <div className="font-mono font-extrabold text-emerald-400 mt-0.5">
                        {remoteDiag.local_product_count ?? '-'} aktif ({remoteDiag.deleted_product_count ?? 0} hapus)
                      </div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                      <div className="text-[10px] text-slate-400">Transaksi Lokal</div>
                      <div className="font-mono font-extrabold text-white mt-0.5">{remoteDiag.local_trx_count ?? '-'} struk</div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                      <div className="text-[10px] text-slate-400">Heartbeat POS</div>
                      <div className="font-mono font-bold text-slate-300 mt-0.5 text-[11px]">{remoteDiag.last_seen_local || '-'}</div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                    <span className="flex items-center gap-1"><Printer className="w-3.5 h-3.5 text-slate-500" /> Printer: <b className="text-slate-300">{remoteDiag.printer_name || '-'}</b></span>
                    <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5 text-slate-500" /> IP LAN: <b className="text-slate-300">{remoteDiag.lan_server_ip || '-'}</b></span>
                  </div>
                </div>

                {/* FITUR & ALUR KASIR */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="font-extrabold text-emerald-400 uppercase tracking-wider text-[11px]">
                    1. Fitur Operasional & Alur Checkout Kasir
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-bold text-slate-300">Mode Operasional POS:</label>
                      <select
                        value={remoteCfg.pos_mode || 'retail'}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, pos_mode: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-bold"
                      >
                        <option value="retail">Retail / Minimarket (Cepat)</option>
                        <option value="hybrid">Hybrid (Retail + Order Jasa)</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">Ukuran Kertas Struk:</label>
                      <select
                        value={remoteCfg.paper_size || '58mm'}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, paper_size: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-bold"
                      >
                        <option value="58mm">58mm (Thermal Kecil)</option>
                        <option value="80mm">80mm (Thermal Lebar)</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">Tema Layar Kasir:</label>
                      <select
                        value={remoteCfg.cashier_theme || 'charcoal'}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, cashier_theme: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-bold"
                      >
                        <option value="charcoal">Charcoal Dark</option>
                        <option value="nordic">Nordic Slate</option>
                        <option value="light">Clean Light</option>
                        <option value="warm">Warm Paper</option>
                        <option value="classic">Classic Blue</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    <label className="flex items-center gap-2.5 bg-slate-900 border border-slate-800 p-2.5 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={remoteCfg.kasbon_enabled === '1'}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, kasbon_enabled: e.target.checked ? '1' : '0' })}
                        className="w-4 h-4 accent-indigo-600"
                      />
                      <span className="font-bold text-slate-200">Aktifkan Metode Kasbon</span>
                    </label>

                    <label className="flex items-center gap-2.5 bg-slate-900 border border-slate-800 p-2.5 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={remoteCfg.wa_image_btn_enabled === '1'}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, wa_image_btn_enabled: e.target.checked ? '1' : '0' })}
                        className="w-4 h-4 accent-indigo-600"
                      />
                      <span className="font-bold text-slate-200">Tombol [F11] WA Gambar</span>
                    </label>

                    <label className="flex items-center gap-2.5 bg-slate-900 border border-slate-800 p-2.5 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={remoteCfg.wa_text_btn_enabled === '1'}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, wa_text_btn_enabled: e.target.checked ? '1' : '0' })}
                        className="w-4 h-4 accent-indigo-600"
                      />
                      <span className="font-bold text-slate-200">Tombol [F12] E-Nota WA</span>
                    </label>
                  </div>
                </div>

                {/* MULTI-KASIR LAN & KEAMANAN */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="font-extrabold text-amber-400 uppercase tracking-wider text-[11px]">
                    2. Multi-Kasir LAN & Batas Keamanan
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    <div>
                      <label className="font-bold text-slate-300">Peran LAN:</label>
                      <select
                        value={remoteCfg.lan_role || 'STANDALONE'}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, lan_role: e.target.value })}
                        className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-bold"
                      >
                        <option value="STANDALONE">STANDALONE</option>
                        <option value="SERVER">SERVER</option>
                        <option value="CLIENT">CLIENT</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">ID Terminal:</label>
                      <input
                        type="text"
                        value={remoteCfg.terminal_id || 'K1'}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, terminal_id: e.target.value.toUpperCase() })}
                        className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">PIN Admin POS:</label>
                      <input
                        type="text"
                        maxLength={6}
                        value={remoteCfg.store_pin || ''}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, store_pin: e.target.value })}
                        className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">Limit Kas Keluar:</label>
                      <input
                        type="number"
                        value={remoteCfg.max_cashout_limit || ''}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, max_cashout_limit: e.target.value })}
                        className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">Limit Stok Min:</label>
                      <input
                        type="number"
                        value={remoteCfg.min_stock_limit || ''}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, min_stock_limit: e.target.value })}
                        className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* IDENTITAS STRUK & REKENING */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="font-extrabold text-sky-400 uppercase tracking-wider text-[11px]">
                    3. Header/Footer Struk & Rekening Toko
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-bold text-slate-300">Nama Toko di Struk:</label>
                      <input
                        type="text"
                        value={remoteCfg.store_name || ''}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, store_name: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-semibold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">No. WA Owner (Laporan Shift):</label>
                      <input
                        type="text"
                        value={remoteCfg.owner_wa_phone || ''}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, owner_wa_phone: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-semibold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">Alamat Struk Baris 1:</label>
                      <input
                        type="text"
                        value={remoteCfg.store_address || ''}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, store_address: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">Alamat Struk Baris 2:</label>
                      <input
                        type="text"
                        value={remoteCfg.store_address2 || ''}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, store_address2: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">Footer Struk Baris 1:</label>
                      <input
                        type="text"
                        value={remoteCfg.receipt_footer || ''}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, receipt_footer: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-300">Rekening Transfer Toko:</label>
                      <input
                        type="text"
                        placeholder="BCA 1234567890 a.n. Nama"
                        value={remoteCfg.bank_account || ''}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, bank_account: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* PENGATURAN WHATSAPP GATEWAY */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-green-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4" /> 4. Pengaturan WhatsApp Gateway (Notifikasi & E-Nota)
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          remoteCfg.wa_enabled === '1'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {remoteCfg.wa_enabled === '1'
                          ? `AKTIF (${(remoteCfg.wa_provider || 'FONNTE').toUpperCase()})`
                          : 'NONAKTIF'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowWaSecrets((v) => !v)}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold flex items-center gap-1 transition"
                        title="Tampilkan / Sembunyikan Token & API Key"
                      >
                        {showWaSecrets ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        {showWaSecrets ? 'Sembunyikan' : 'Lihat Key'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                    <label className="flex items-center gap-2.5 bg-slate-900 border border-slate-800 p-2.5 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={remoteCfg.wa_enabled === '1'}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, wa_enabled: e.target.checked ? '1' : '0' })}
                        className="w-4 h-4 accent-emerald-500"
                      />
                      <span className="font-bold text-slate-200">Aktifkan WhatsApp Gateway Otomatis</span>
                    </label>

                    <div>
                      <label className="font-bold text-slate-300">Provider Gateway Aktif:</label>
                      <select
                        value={(remoteCfg.wa_provider || 'FONNTE').toUpperCase().includes('VPS') ? 'VPS' : 'FONNTE'}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, wa_provider: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-bold"
                      >
                        <option value="FONNTE">Fonnte Cloud API (api.fonnte.com)</option>
                        <option value="VPS">VPS / Cloudflare Bridge (Self-Hosted)</option>
                      </select>
                    </div>
                  </div>

                  {((remoteCfg.wa_provider || 'FONNTE').toUpperCase().includes('VPS')) ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="font-bold text-slate-300">URL Endpoint VPS / Bridge:</label>
                        <input
                          type="text"
                          placeholder="https://wa-gateway.domainanda.com/send"
                          value={remoteCfg.wa_vps_url || ''}
                          onChange={(e) => setRemoteCfg({ ...remoteCfg, wa_vps_url: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-mono text-[11px]"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-300">API Key VPS Gateway:</label>
                        <input
                          type={showWaSecrets ? 'text' : 'password'}
                          placeholder="Masukkan API Key VPS..."
                          value={remoteCfg.wa_vps_key || ''}
                          onChange={(e) => setRemoteCfg({ ...remoteCfg, wa_vps_key: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="font-bold text-slate-300">Token API Fonnte:</label>
                      <input
                        type={showWaSecrets ? 'text' : 'password'}
                        placeholder="Masukkan token perangkat dari dashboard Fonnte..."
                        value={remoteCfg.wa_fonnte_token || ''}
                        onChange={(e) => setRemoteCfg({ ...remoteCfg, wa_fonnte_token: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white font-mono text-[11px]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="font-bold text-slate-300">
                      Template Pesan Order Selesai <span className="text-slate-500 font-normal">(Variabel: {'{nama}'}, {'{no_order}'})</span>:
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Halo Kak *{nama}*, pesanan Anda *{no_order}* sudah selesai..."
                      value={remoteCfg.wa_message_template || ''}
                      onChange={(e) => setRemoteCfg({ ...remoteCfg, wa_message_template: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl mt-1 text-white text-[11px] leading-relaxed focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRemoteStore(null)}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={remoteSaving}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/30 transition"
                  >
                    {remoteSaving ? 'Menyimpan...' : 'Simpan & Kirim ke PC Kasir'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}