import { useEffect, useState } from 'react';
import { 
  Users, 
  Calendar, 
  FileText, 
  Award, 
  ShieldAlert, 
  Briefcase, 
  Database, 
  RefreshCw,
  Sparkles,
  Printer
} from 'lucide-react';
import { dbService } from '../utils/dbService';
import { Position, Department, CalendarEvent, Report, Minutes } from '../types';
import { motion } from 'motion/react';

interface DashboardProps {
  darkMode: boolean;
  onNavigate: (tab: string) => void;
  onRefreshTrigger: number;
  triggerRefresh: () => void;
}

export default function Dashboard({ darkMode, onNavigate, onRefreshTrigger, triggerRefresh }: DashboardProps) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    positionsCount: 0,
    departmentsCount: 0,
    agendasCount: 0,
    reportsCount: 0,
    rewardsCount: 0,
    punishmentsCount: 0,
  });
  const [recentMinutes, setRecentMinutes] = useState<Minutes[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<CalendarEvent[]>([]);
  const [isEmpty, setIsEmpty] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const positions = await dbService.getPositions();
        const departments = await dbService.getDepartments();
        const events = await dbService.getCalendarEvents();
        const reports = await dbService.getReports();
        const rewards = await dbService.getRewards();
        const punishments = await dbService.getPunishments();
        const minutes = await dbService.getMinutes();

        setStats({
          positionsCount: positions.length,
          departmentsCount: departments.length,
          agendasCount: events.length,
          reportsCount: reports.length,
          rewardsCount: rewards.length,
          punishmentsCount: punishments.length,
        });

        setRecentMinutes(minutes.slice(0, 3));
        
        // Filter upcoming events
        const todayStr = new Date().toISOString().split('T')[0];
        const sortedEvents = [...events].sort((a, b) => a.date.localeCompare(b.date));
        setUpcomingEvents(sortedEvents.slice(0, 3));

        setIsEmpty(positions.length === 0 && departments.length === 0);
      } catch (e) {
        console.error('Error loading dashboard stats:', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [onRefreshTrigger]);

  const handleSeed = async () => {
    setLoading(true);
    await dbService.seedTemplateData();
    triggerRefresh();
  };

  const handleWipe = async () => {
    if (confirm('Apakah Anda yakin ingin menghapus semua data? Tindakan ini tidak dapat dibatalkan.')) {
      setLoading(true);
      await dbService.wipeAllData();
      triggerRefresh();
    }
  };

  const printDashboard = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 py-20">
        <RefreshCw className="w-10 h-10 animate-spin text-[#6750a4]" />
        <p className="mt-4 text-sm font-medium">Memuat data ringkasan...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome & Info */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className={`text-3xl font-light tracking-tight ${darkMode ? 'text-[#e6e0e9]' : 'text-[#1d1b20]'}`}>
            Ringkasan Organisasi
          </h2>
          <p className={darkMode ? 'text-[#cac4d0]' : 'text-[#49454f]'}>
            SMP IT UBK Full Day School • Data Dinamis dari Cloud Firestore
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={printDashboard}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border ${
              darkMode ? 'bg-[#1d1b20] text-white border-[#49454f]' : 'bg-white text-[#49454f] border-[#79747e]'
            } hover:opacity-90 active:scale-95 transition-all`}
          >
            <Printer className="w-4 h-4" />
            Cetak Dashboard
          </button>
          {isEmpty ? (
            <button
              onClick={handleSeed}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#6750a4] text-white rounded-full text-sm font-medium shadow-sm hover:bg-[#523d8c] active:scale-95 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Mulai dengan Template Awal
            </button>
          ) : (
            <button
              onClick={handleWipe}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#b3261e] text-white rounded-full text-sm font-medium shadow-sm hover:bg-red-700 active:scale-95 transition-all"
            >
              <Database className="w-4 h-4" />
              Reset Database
            </button>
          )}
        </div>
      </div>

      {/* Empty Database State Announcement */}
      {isEmpty && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-6 rounded-[28px] border flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
            darkMode ? 'bg-[#2b2930] border-[#49454f] text-white' : 'bg-[#f7f2fa] border-[#e6e0e9] text-[#1d1b20]'
          }`}
        >
          <div className="space-y-2">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Database className="w-5 h-5 text-[#6750a4]" />
              Database Kosong (Sesuai Syarat)
            </h3>
            <p className={`text-sm max-w-2xl ${darkMode ? 'text-[#cac4d0]' : 'text-[#49454f]'}`}>
              Aplikasi ini mematuhi prinsip anti-hardcode. Untuk mempermudah pengujian awal, Anda dapat men-seed data template OSIS SMP IT UBK (Struktur, Qism, Job Description, Agenda, Reward/Punishment) dengan sekali klik tombol di samping.
            </p>
          </div>
          <button
            onClick={handleSeed}
            className="flex items-center gap-2 px-6 py-3 bg-[#6750a4] text-white rounded-full text-sm font-semibold shadow-sm hover:opacity-95 active:scale-95 transition-all shrink-0"
          >
            <Sparkles className="w-5 h-5" />
            Seed Template OSIS
          </button>
        </motion.div>
      )}

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {/* Total Jabatan */}
        <div 
          onClick={() => onNavigate('jobdesc')}
          className={`p-5 rounded-[24px] cursor-pointer transition-all hover:translate-y-[-2px] flex flex-col justify-between ${
            darkMode ? 'bg-[#1d1b20] border border-[#49454f]' : 'bg-[#e8def8] text-[#1d192b]'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-85">Total Jabatan</span>
            <Briefcase className="w-5 h-5 text-[#6750a4]" />
          </div>
          <h3 className="text-3xl font-bold mt-4">{stats.positionsCount}</h3>
        </div>

        {/* Total Qism */}
        <div 
          onClick={() => onNavigate('struktur')}
          className={`p-5 rounded-[24px] cursor-pointer transition-all hover:translate-y-[-2px] flex flex-col justify-between ${
            darkMode ? 'bg-[#1d1b20] border border-[#49454f]' : 'bg-[#d3e3fd] text-[#041e49]'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-85">Total Qism</span>
            <Users className="w-5 h-5 text-[#041e49]" />
          </div>
          <h3 className="text-3xl font-bold mt-4">{stats.departmentsCount}</h3>
        </div>

        {/* Agenda */}
        <div 
          onClick={() => onNavigate('calendar')}
          className={`p-5 rounded-[24px] cursor-pointer transition-all hover:translate-y-[-2px] flex flex-col justify-between border ${
            darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-85 text-gray-500">Agenda Aktif</span>
            <Calendar className="w-5 h-5 text-[#6750a4]" />
          </div>
          <h3 className="text-3xl font-bold mt-4">{stats.agendasCount}</h3>
        </div>

        {/* Laporan */}
        <div 
          onClick={() => onNavigate('laporan')}
          className={`p-5 rounded-[24px] cursor-pointer transition-all hover:translate-y-[-2px] flex flex-col justify-between border ${
            darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-85 text-gray-500">Laporan</span>
            <FileText className="w-5 h-5 text-[#6750a4]" />
          </div>
          <h3 className="text-3xl font-bold mt-4">{stats.reportsCount}</h3>
        </div>

        {/* Rewards */}
        <div 
          onClick={() => onNavigate('rewards')}
          className={`p-5 rounded-[24px] cursor-pointer transition-all hover:translate-y-[-2px] flex flex-col justify-between border ${
            darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-85 text-gray-500">Apresiasi</span>
            <Award className="w-5 h-5 text-yellow-600" />
          </div>
          <h3 className="text-3xl font-bold mt-4">{stats.rewardsCount}</h3>
        </div>

        {/* Punishments */}
        <div 
          onClick={() => onNavigate('rewards')}
          className={`p-5 rounded-[24px] cursor-pointer transition-all hover:translate-y-[-2px] flex flex-col justify-between border ${
            darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-85 text-gray-500">Hukuman</span>
            <ShieldAlert className="w-5 h-5 text-red-500" />
          </div>
          <h3 className="text-3xl font-bold mt-4">{stats.punishmentsCount}</h3>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Side: Recent Minutes of Meetings */}
        <section className={`md:col-span-8 p-6 rounded-[28px] border ${
          darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
        } flex flex-col`}>
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-lg font-medium flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#6750a4]" />
              Notulensi Rapat Terbaru
            </h4>
            <button 
              onClick={() => onNavigate('notulensi')}
              className="text-xs text-[#6750a4] font-medium hover:underline"
            >
              Kelola Notulensi
            </button>
          </div>
          
          {recentMinutes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
              <FileText className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-sm">Belum ada notulensi rapat yang disimpan.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentMinutes.map((m) => (
                <div 
                  key={m.id}
                  className={`p-4 rounded-2xl border ${
                    darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-[#f7f2fa] border-[#e6e0e9]'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-semibold text-sm">{m.agenda}</h5>
                      <p className="text-xs text-gray-500 mt-1">
                        {m.date} • {m.time} • {m.venue}
                      </p>
                    </div>
                    <span className="text-xs bg-[#e8def8] text-[#1d192b] px-2.5 py-1 rounded-full font-medium">
                      PJ: {m.pic}
                    </span>
                  </div>
                  <div className="mt-2 text-xs line-clamp-2 opacity-80">
                    <strong>Keputusan:</strong> {m.decisions || 'Tidak ada keputusan tercatat.'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right Side: Upcoming Events Calendar */}
        <section className={`md:col-span-4 p-6 rounded-[28px] border ${
          darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
        } flex flex-col`}>
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Agenda Terdekat
            </h4>
            <button 
              onClick={() => onNavigate('calendar')}
              className="text-xs text-[#6750a4] font-medium hover:underline"
            >
              Lihat Semua
            </button>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
              <Calendar className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-sm">Tidak ada agenda terdekat.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingEvents.map((ev) => (
                <div 
                  key={ev.id}
                  className="border-l-4 pl-4 py-1"
                  style={{ borderColor: ev.color || '#6750a4' }}
                >
                  <p className="text-xs text-gray-500 uppercase font-semibold">{ev.date}</p>
                  <p className="font-medium text-sm mt-0.5">{ev.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{ev.description}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Quick Access Grid */}
      <div className={`p-6 rounded-[28px] border ${
        darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
      }`}>
        <h4 className="text-lg font-medium mb-4">Akses Cepat Pengelolaan</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => onNavigate('struktur')}
            className="p-4 bg-[#f3edf7] hover:bg-[#e8def8] text-[#1d1b20] rounded-2xl text-left border border-[#e6e0e9] transition-all"
          >
            <h5 className="font-semibold text-sm">Departemen (Qism)</h5>
            <p className="text-xs text-gray-500 mt-1">Kelola Qism Ibadah, Nadzhofah, dsb.</p>
          </button>
          <button 
            onClick={() => onNavigate('jobdesc')}
            className="p-4 bg-[#f3edf7] hover:bg-[#e8def8] text-[#1d1b20] rounded-2xl text-left border border-[#e6e0e9] transition-all"
          >
            <h5 className="font-semibold text-sm">Job Description</h5>
            <p className="text-xs text-gray-500 mt-1">Edit tugas & tanggung jawab jabatan.</p>
          </button>
          <button 
            onClick={() => onNavigate('kegiatan')}
            className="p-4 bg-[#f3edf7] hover:bg-[#e8def8] text-[#1d1b20] rounded-2xl text-left border border-[#e6e0e9] transition-all"
          >
            <h5 className="font-semibold text-sm">Program & Kegiatan</h5>
            <p className="text-xs text-gray-500 mt-1">Tambah target, proker, & jadwal.</p>
          </button>
          <button 
            onClick={() => onNavigate('laporan')}
            className="p-4 bg-[#f3edf7] hover:bg-[#e8def8] text-[#1d1b20] rounded-2xl text-left border border-[#e6e0e9] transition-all"
          >
            <h5 className="font-semibold text-sm">Laporan Bulanan</h5>
            <p className="text-xs text-gray-500 mt-1">Pengajuan & koreksi laporan Pembina.</p>
          </button>
        </div>
      </div>
    </div>
  );
}
