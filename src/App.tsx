import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Calendar, 
  Activity as ActIcon, 
  FileText, 
  FileSignature, 
  Award, 
  Moon, 
  Sun, 
  Database, 
  Lock, 
  User as UserIcon,
  Sparkles,
  Settings,
  HelpCircle,
  LogOut,
  ChevronDown
} from 'lucide-react';

// Components
import Dashboard from './components/Dashboard';
import StrukturQism from './components/StrukturQism';
import JobDescription from './components/JobDescription';
import Kalender from './components/Kalender';
import ModulKegiatan from './components/ModulKegiatan';
import ModulLaporan from './components/ModulLaporan';
import ModulNotulensi from './components/ModulNotulensi';
import RewardPunishment from './components/RewardPunishment';

// Services & Helpers
import { dbService } from './utils/dbService';
import { auth } from './firebase';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Connection mode: 'cloud' (real Firestore) or 'local' (offline sandbox)
  const [dbMode, setDbMode] = useState<'cloud' | 'local'>('local');

  // Role Simulator
  const [userRole, setUserRole] = useState<'admin' | 'pembina' | 'qism'>('admin');
  const [userQismId, setUserQismId] = useState<string>('qism_ibadah');

  // Firebase auth state (optional, for full fidelity)
  const [fbUser, setFbUser] = useState<any>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // Auto detect user dark preference
  useEffect(() => {
    const isDark = localStorage.getItem('osis_dark_mode') === 'true';
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Default dbMode read from storage
    const storedMode = localStorage.getItem('osis_db_mode') || 'local';
    setDbMode(storedMode as any);
    if (storedMode === 'local') {
      localStorage.setItem('osis_local_mode_active', 'true');
    } else {
      localStorage.removeItem('osis_local_mode_active');
    }
  }, []);

  // Sync auth status
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      setFbUser(user);
      if (user) {
        setDbMode('cloud');
        localStorage.setItem('osis_db_mode', 'cloud');
        localStorage.removeItem('osis_local_mode_active');
      }
    });
    return () => unsubscribe();
  }, []);

  const toggleDarkMode = () => {
    const newDark = !darkMode;
    setDarkMode(newDark);
    localStorage.setItem('osis_dark_mode', String(newDark));
    if (newDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleDbModeChange = (mode: 'cloud' | 'local') => {
    setDbMode(mode);
    localStorage.setItem('osis_db_mode', mode);
    if (mode === 'local') {
      localStorage.setItem('osis_local_mode_active', 'true');
    } else {
      localStorage.removeItem('osis_local_mode_active');
    }
    triggerRefresh();
  };

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Auth logins
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      await signInWithEmailAndPassword(auth, loginForm.email, loginForm.password);
      setIsLoginModalOpen(false);
      setLoginForm({ email: '', password: '' });
      handleDbModeChange('cloud');
    } catch (err: any) {
      setLoginError(err.message || 'Gagal masuk. Cek email & password Anda.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    handleDbModeChange('local');
    triggerRefresh();
  };

  return (
    <div className={`min-h-screen font-sans flex flex-col md:flex-row transition-all duration-300 ${
      darkMode ? 'bg-[#141218] text-[#e6e0e9]' : 'bg-[#fdf8ff] text-[#1d1b20]'
    }`}>
      
      {/* SIDEBAR NAVIGATION RAIL (Material Design 3 style) */}
      <aside className={`w-full md:w-72 shrink-0 p-4 border-b md:border-b-0 md:border-r flex flex-col print:hidden ${
        darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-[#f3edf7] border-[#e6e0e9]'
      }`}>
        {/* Brand Header */}
        <div className="px-4 py-6 border-b border-gray-200/20 mb-6">
          <h1 className="text-xl font-extrabold tracking-tight text-[#6750a4] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-500 fill-yellow-500" />
            OSIS SMP IT UBK
          </h1>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">
            Student Council System
          </p>
        </div>

        {/* Database Mode Panel Indicator */}
        <div className="mb-6 px-3 py-2 bg-black/5 dark:bg-white/5 rounded-2xl flex flex-col gap-1 text-[11px]">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-500">Database Engine:</span>
            <span className={`font-bold uppercase ${dbMode === 'cloud' ? 'text-green-500' : 'text-blue-500'}`}>
              {dbMode === 'cloud' ? 'Firebase Cloud' : 'Local Sandbox'}
            </span>
          </div>
          <div className="flex gap-1.5 mt-2">
            <button
              onClick={() => handleDbModeChange('local')}
              className={`flex-1 py-1 rounded-lg text-[10px] font-bold ${
                dbMode === 'local' ? 'bg-blue-600 text-white shadow-sm' : 'bg-transparent text-gray-400 border border-gray-400/20'
              }`}
            >
              Offline Sandbox
            </button>
            <button
              onClick={() => {
                if (fbUser) {
                  handleDbModeChange('cloud');
                } else {
                  setIsLoginModalOpen(true);
                }
              }}
              className={`flex-1 py-1 rounded-lg text-[10px] font-bold ${
                dbMode === 'cloud' ? 'bg-[#6750a4] text-white shadow-sm' : 'bg-transparent text-gray-400 border border-gray-400/20'
              }`}
            >
              {fbUser ? 'Cloud Live' : 'Koneksikan Cloud'}
            </button>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 space-y-1">
          {/* Dashboard */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all ${
              activeTab === 'dashboard'
                ? 'bg-[#e8def8] text-[#1d192b]'
                : 'hover:bg-[#e6e0e9] dark:hover:bg-white/5 text-gray-500'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 text-[#6750a4]" />
            <span>Dashboard Summary</span>
          </button>

          {/* Struktur & Departemen */}
          <button
            onClick={() => setActiveTab('struktur')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all ${
              activeTab === 'struktur'
                ? 'bg-[#e8def8] text-[#1d192b]'
                : 'hover:bg-[#e6e0e9] dark:hover:bg-white/5 text-gray-500'
            }`}
          >
            <Users className="w-5 h-5 text-[#6750a4]" />
            <span>Struktur & Qism</span>
          </button>

          {/* Job Description */}
          <button
            onClick={() => setActiveTab('jobdesc')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all ${
              activeTab === 'jobdesc'
                ? 'bg-[#e8def8] text-[#1d192b]'
                : 'hover:bg-[#e6e0e9] dark:hover:bg-white/5 text-gray-500'
            }`}
          >
            <Briefcase className="w-5 h-5 text-[#6750a4]" />
            <span>Job Description</span>
          </button>

          {/* Kalender */}
          <button
            onClick={() => setActiveTab('calendar')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all ${
              activeTab === 'calendar'
                ? 'bg-[#e8def8] text-[#1d192b]'
                : 'hover:bg-[#e6e0e9] dark:hover:bg-white/5 text-gray-500'
            }`}
          >
            <Calendar className="w-5 h-5 text-[#6750a4]" />
            <span>Kalender Agenda</span>
          </button>

          {/* Modul Kegiatan */}
          <button
            onClick={() => setActiveTab('kegiatan')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all ${
              activeTab === 'kegiatan'
                ? 'bg-[#e8def8] text-[#1d192b]'
                : 'hover:bg-[#e6e0e9] dark:hover:bg-white/5 text-gray-500'
            }`}
          >
            <ActIcon className="w-5 h-5 text-[#6750a4]" />
            <span>Kegiatan Qism</span>
          </button>

          {/* Modul Laporan */}
          <button
            onClick={() => setActiveTab('laporan')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all ${
              activeTab === 'laporan'
                ? 'bg-[#e8def8] text-[#1d192b]'
                : 'hover:bg-[#e6e0e9] dark:hover:bg-white/5 text-gray-500'
            }`}
          >
            <FileText className="w-5 h-5 text-[#6750a4]" />
            <span>Laporan LPJ</span>
          </button>

          {/* Notulensi */}
          <button
            onClick={() => setActiveTab('notulensi')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all ${
              activeTab === 'notulensi'
                ? 'bg-[#e8def8] text-[#1d192b]'
                : 'hover:bg-[#e6e0e9] dark:hover:bg-white/5 text-gray-500'
            }`}
          >
            <FileSignature className="w-5 h-5 text-[#6750a4]" />
            <span>Notulensi Rapat</span>
          </button>

          {/* Reward & Punishment */}
          <button
            onClick={() => setActiveTab('rewards')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all ${
              activeTab === 'rewards'
                ? 'bg-[#e8def8] text-[#1d192b]'
                : 'hover:bg-[#e6e0e9] dark:hover:bg-white/5 text-gray-500'
            }`}
          >
            <Award className="w-5 h-5 text-[#6750a4]" />
            <span>Reward & Punishment</span>
          </button>
        </nav>

        {/* Sidebar Footer - Settings / Dev Switcher & Dark Mode */}
        <div className="mt-auto pt-4 border-t border-gray-200/20 space-y-3">
          
          {/* Dev Role Simulator Panel */}
          <div className="p-3 bg-black/5 dark:bg-white/5 rounded-2xl space-y-1.5 text-[11px]">
            <span className="font-bold text-gray-500 uppercase tracking-wide block">SIMULASI AKSES PENGGUNA</span>
            <div className="grid grid-cols-3 gap-1">
              <button
                onClick={() => setUserRole('admin')}
                className={`py-1 rounded text-[10px] font-bold ${
                  userRole === 'admin' ? 'bg-[#6750a4] text-white shadow' : 'bg-transparent text-gray-400'
                }`}
              >
                Admin
              </button>
              <button
                onClick={() => setUserRole('pembina')}
                className={`py-1 rounded text-[10px] font-bold ${
                  userRole === 'pembina' ? 'bg-[#6750a4] text-white shadow' : 'bg-transparent text-gray-400'
                }`}
              >
                Pembina
              </button>
              <button
                onClick={() => setUserRole('qism')}
                className={`py-1 rounded text-[10px] font-bold ${
                  userRole === 'qism' ? 'bg-[#6750a4] text-white shadow' : 'bg-transparent text-gray-400'
                }`}
              >
                Qism
              </button>
            </div>

            {userRole === 'qism' && (
              <div className="mt-1 pt-1 border-t border-gray-400/10">
                <label className="text-[9px] font-bold text-gray-400 block mb-0.5">PILIH QISM SIMULASI:</label>
                <select
                  value={userQismId}
                  onChange={e => setUserQismId(e.target.value)}
                  className="w-full bg-transparent border border-gray-400/20 rounded py-0.5 px-1 text-[10px] focus:outline-none"
                >
                  <option value="qism_ibadah">Qism Ibadah</option>
                  <option value="qism_nadzhofah">Qism Nadzhofah</option>
                  <option value="qism_lughah">Qism Lughah</option>
                  <option value="qism_riyadhoh">Qism Riyadhoh dan Mading</option>
                  <option value="qism_amn">Qism Amn</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between px-2 text-xs">
            {fbUser ? (
              <div className="flex items-center gap-1 text-gray-400">
                <UserIcon className="w-3.5 h-3.5 text-green-500" />
                <span className="truncate max-w-[120px]">{fbUser.email}</span>
                <button onClick={handleLogout} className="text-red-500 hover:underline ml-1">LogOut</button>
              </div>
            ) : (
              <button 
                onClick={() => setIsLoginModalOpen(true)}
                className="text-[#6750a4] font-semibold flex items-center gap-1 hover:underline"
              >
                <Lock className="w-3.5 h-3.5" /> Login Pengurus
              </button>
            )}

            {/* Dark Mode switch */}
            <button 
              onClick={toggleDarkMode}
              className="p-2 bg-black/5 dark:bg-white/5 rounded-full hover:bg-black/10 transition-all text-[#6750a4]"
              title={darkMode ? "Aktifkan Light Mode" : "Aktifkan Dark Mode"}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <div className="text-center text-[9px] text-gray-400 pt-1">
            v1.0.0 • SMP IT UBK
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT WORKSPACE AREA */}
      <main className="flex-1 flex flex-col p-6 md:p-10 overflow-y-auto max-h-screen">
        
        {/* Dynamic content rendering based on selected Tab */}
        {activeTab === 'dashboard' && (
          <Dashboard 
            darkMode={darkMode} 
            onNavigate={(tab) => setActiveTab(tab)} 
            onRefreshTrigger={refreshTrigger}
            triggerRefresh={triggerRefresh}
          />
        )}

        {activeTab === 'struktur' && (
          <StrukturQism 
            darkMode={darkMode} 
            onRefreshTrigger={refreshTrigger} 
            triggerRefresh={triggerRefresh} 
          />
        )}

        {activeTab === 'jobdesc' && (
          <JobDescription 
            darkMode={darkMode} 
            onRefreshTrigger={refreshTrigger} 
            triggerRefresh={triggerRefresh} 
          />
        )}

        {activeTab === 'calendar' && (
          <Kalender 
            darkMode={darkMode} 
            onRefreshTrigger={refreshTrigger} 
            triggerRefresh={triggerRefresh} 
          />
        )}

        {activeTab === 'kegiatan' && (
          <ModulKegiatan 
            darkMode={darkMode} 
            onRefreshTrigger={refreshTrigger} 
            triggerRefresh={triggerRefresh} 
          />
        )}

        {activeTab === 'laporan' && (
          <ModulLaporan 
            darkMode={darkMode} 
            currentUserRole={userRole}
            currentQismId={userQismId}
            onRefreshTrigger={refreshTrigger} 
            triggerRefresh={triggerRefresh} 
          />
        )}

        {activeTab === 'notulensi' && (
          <ModulNotulensi 
            darkMode={darkMode} 
            onRefreshTrigger={refreshTrigger} 
            triggerRefresh={triggerRefresh} 
          />
        )}

        {activeTab === 'rewards' && (
          <RewardPunishment 
            darkMode={darkMode} 
            onRefreshTrigger={refreshTrigger} 
            triggerRefresh={triggerRefresh} 
          />
        )}

      </main>

      {/* CLOUD CONNECT LOGIN MODAL */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-[28px] shadow-lg ${darkMode ? 'bg-[#1d1b20] text-white' : 'bg-white text-black'}`}>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-bold flex items-center gap-1.5 text-[#6750a4]">
                <Lock className="w-5 h-5" />
                Masuk Cloud Live Firestore
              </h4>
              <button onClick={() => setIsLoginModalOpen(false)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <p className="text-xs text-gray-500 mb-4">
              Sambungkan ke database Cloud Run & Firebase Firestore untuk persistensi lintas perangkat. Jika tidak memiliki akun, Anda bisa menggunakan mode Offline Sandbox bawaan (berjalan otomatis).
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <div className="p-3 bg-red-100 text-red-800 text-xs rounded-xl font-bold">
                  {loginError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">EMAIL PENGURUS / ADMIN</label>
                <input 
                  type="email" 
                  required
                  value={loginForm.email}
                  onChange={e => setLoginForm({...loginForm, email: e.target.value})}
                  placeholder="admin@ubk.sch.id"
                  className="w-full px-4 py-2.5 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">PASSWORD</label>
                <input 
                  type="password" 
                  required
                  value={loginForm.password}
                  onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                  placeholder="******"
                  className="w-full px-4 py-2.5 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    alert('Gunakan mode Offline Sandbox jika Anda tidak memiliki akun Firebase yang didaftarkan. Data Sandbox akan disimpan rapi di browser lokal Anda.');
                  }}
                  className="text-xs text-[#6750a4] hover:underline font-medium"
                >
                  Butuh bantuan akun?
                </button>
                <div className="flex gap-2">
                  <button 
                    type="button" 
                    onClick={() => setIsLoginModalOpen(false)}
                    className="px-4 py-2 rounded-full border text-sm"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit" 
                    className="px-6 py-2 bg-[#6750a4] text-white rounded-full text-sm font-bold hover:opacity-95"
                  >
                    Masuk
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      
    </div>
  );
}

// X icon helper for modal
function X(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
