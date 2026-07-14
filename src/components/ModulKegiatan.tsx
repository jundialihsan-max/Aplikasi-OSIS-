import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  Edit2, 
  Layers, 
  Clipboard,
  Calendar,
  Compass,
  FileCheck,
  Camera
} from 'lucide-react';
import { dbService } from '../utils/dbService';
import { Activity, Department } from '../types';

interface ModulKegiatanProps {
  darkMode: boolean;
  onRefreshTrigger: number;
  triggerRefresh: () => void;
}

const ACTIVITY_TYPES = [
  { value: 'proker', label: 'Program Kerja', icon: <Compass className="w-4 h-4 text-emerald-600" /> },
  { value: 'agenda', label: 'Agenda Kerja', icon: <Calendar className="w-4 h-4 text-indigo-600" /> },
  { value: 'jadwal', label: 'Jadwal Rutin', icon: <Layers className="w-4 h-4 text-blue-600" /> },
  { value: 'target', label: 'Target Pencapaian', icon: <Clipboard className="w-4 h-4 text-amber-600" /> },
  { value: 'laporan', label: 'Laporan Singkat', icon: <FileCheck className="w-4 h-4 text-rose-600" /> },
  { value: 'dokumentasi', label: 'Dokumentasi', icon: <Camera className="w-4 h-4 text-teal-600" /> }
];

export default function ModulKegiatan({ darkMode, onRefreshTrigger, triggerRefresh }: ModulKegiatanProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activeType, setActiveType] = useState<string>('proker');
  const [loading, setLoading] = useState(true);

  // Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingActId, setEditingActId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    target: '',
    status: 'Belum Terlaksana'
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const depts = await dbService.getDepartments();
      const activeDepts = depts.filter(d => d.isActive);
      setDepartments(activeDepts);

      if (activeDepts.length > 0) {
        if (!selectedDept || !activeDepts.find(d => d.id === selectedDept.id)) {
          setSelectedDept(activeDepts[0]);
        }
      }

      const acts = await dbService.getActivities();
      setActivities(acts);
      setLoading(false);
    }
    loadData();
  }, [onRefreshTrigger]);

  const handleOpenAddModal = () => {
    setEditingActId(null);
    setForm({
      title: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      target: '',
      status: activeType === 'target' ? '0%' : 'Belum Terlaksana'
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (act: Activity) => {
    setEditingActId(act.id);
    setForm({
      title: act.title,
      description: act.description,
      date: act.date,
      target: act.target || '',
      status: act.status || 'Belum Terlaksana'
    });
    setIsModalOpen(true);
  };

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDept || !form.title.trim()) return;

    const id = editingActId || 'act_' + Date.now();
    const act: Activity = {
      id,
      qismId: selectedDept.id,
      type: activeType as any,
      title: form.title,
      description: form.description,
      date: form.date,
      target: form.target,
      status: form.status,
      createdAt: new Date().toISOString()
    };

    await dbService.saveActivity(act);
    setIsModalOpen(false);
    
    // Refresh activities
    const updatedActs = await dbService.getActivities();
    setActivities(updatedActs);
    triggerRefresh();
  };

  const handleDeleteActivity = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus kegiatan ini?')) {
      await dbService.deleteActivity(id);
      
      // Refresh activities
      const updatedActs = await dbService.getActivities();
      setActivities(updatedActs);
      triggerRefresh();
    }
  };

  const filteredActs = activities.filter(
    act => act.qismId === selectedDept?.id && act.type === activeType
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 py-10">
        <p className="text-sm font-medium">Memuat data Kegiatan Qism...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className={`text-3xl font-light tracking-tight ${darkMode ? 'text-[#e6e0e9]' : 'text-[#1d1b20]'}`}>
          Kegiatan Qism (Departemen)
        </h2>
        <p className={darkMode ? 'text-[#cac4d0]' : 'text-[#49454f]'}>
          Pengelolaan Program Kerja, Agenda, Jadwal Rutin, Target, Laporan, dan Dokumentasi setiap Qism.
        </p>
      </div>

      {departments.length === 0 ? (
        <div className="text-center py-10 text-gray-500 text-sm">
          Belum ada Departemen (Qism) aktif. Silakan tambahkan atau aktifkan Qism di panel "Struktur" terlebih dahulu.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Qism Selector */}
          <section className="lg:col-span-3 space-y-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-3">PILIH DEPARTEMEN</h3>
            <div className="space-y-1">
              {departments.map(dept => (
                <button
                  key={dept.id}
                  onClick={() => setSelectedDept(dept)}
                  className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-medium transition-all flex items-center justify-between gap-2 ${
                    selectedDept?.id === dept.id
                      ? 'bg-[#e8def8] text-[#1d192b]'
                      : 'hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <span>{dept.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Right: Content & Form */}
          {selectedDept ? (
            <section className={`lg:col-span-9 p-6 rounded-[28px] border ${
              darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
            } space-y-6`}>
              
              {/* Qism Info */}
              <div className="border-b border-gray-100 pb-4">
                <h3 className="text-xl font-bold text-[#6750a4]">{selectedDept.name}</h3>
                <p className="text-xs text-gray-500 mt-1">{selectedDept.description}</p>
              </div>

              {/* Activity Types Tab */}
              <div className="flex flex-wrap gap-2 border-b border-gray-100 pb-3">
                {ACTIVITY_TYPES.map(tab => (
                  <button
                    key={tab.value}
                    onClick={() => setActiveType(tab.value)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                      activeType === tab.value
                        ? 'bg-[#e8def8] text-[#1d192b]'
                        : 'hover:bg-black/5 dark:hover:bg-white/5 text-gray-500'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Add Action & List */}
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-semibold tracking-wider text-gray-400 uppercase">
                  Daftar {ACTIVITY_TYPES.find(t => t.value === activeType)?.label} ({filteredActs.length})
                </h4>
                <button
                  onClick={handleOpenAddModal}
                  className="flex items-center gap-1 px-4 py-1.5 bg-[#6750a4] text-white rounded-full text-xs font-semibold hover:opacity-90 active:scale-95 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah {ACTIVITY_TYPES.find(t => t.value === activeType)?.label}
                </button>
              </div>

              {filteredActs.length === 0 ? (
                <div className="text-center py-16 text-gray-400 border border-dashed rounded-2xl">
                  <Layers className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Belum ada data untuk kategori ini.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredActs.map(act => (
                    <div 
                      key={act.id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                        darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-[#f7f2fa] border-[#e6e0e9]'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <h5 className="font-bold text-sm text-[#1d1b20] dark:text-white">{act.title}</h5>
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            act.status === 'Selesai' || act.status === '100%'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {act.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-2 whitespace-pre-line leading-relaxed">{act.description}</p>
                        
                        {act.target && (
                          <p className="text-xs text-gray-400 mt-3 italic">
                            <strong>Sasaran / Target:</strong> {act.target}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-100/30 flex justify-between items-center">
                        <span className="text-[10px] text-gray-400 font-semibold">{act.date}</span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleOpenEditModal(act)}
                            className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full text-indigo-600"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteActivity(act.id)}
                            className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full text-red-500"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </section>
          ) : null}
        </div>
      )}

      {/* MODAL EDIT/TAMBAH KEGIATAN */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-[28px] shadow-lg ${darkMode ? 'bg-[#1d1b20] text-white' : 'bg-white text-black'}`}>
            <h4 className="text-lg font-bold mb-4">
              {editingActId ? 'Edit' : 'Tambah'} {ACTIVITY_TYPES.find(t => t.value === activeType)?.label}
            </h4>
            <form onSubmit={handleSaveActivity} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">JUDUL / NAMA KEGIATAN</label>
                <input 
                  type="text" 
                  required
                  value={form.title}
                  onChange={e => setForm({...form, title: e.target.value})}
                  placeholder="Contoh: Pembagian Mufrodat Pekanan"
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">DESKRIPSI TUGAS / TEKNIS KEGIATAN</label>
                <textarea 
                  required
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="Jelaskan detail detail langkah kegiatan..."
                  rows={4}
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              {activeType === 'target' ? (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">TARGET KUANTITAS / SASARAN</label>
                  <input 
                    type="text" 
                    value={form.target}
                    onChange={e => setForm({...form, target: e.target.value})}
                    placeholder="Contoh: 150 Siswa, atau Tersedia Mading Baru"
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">TANGGAL PELAKSANAAN</label>
                  <input 
                    type="date" 
                    required
                    value={form.date}
                    onChange={e => setForm({...form, date: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">STATUS</label>
                  {activeType === 'target' ? (
                    <select
                      value={form.status}
                      onChange={e => setForm({...form, status: e.target.value})}
                      className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                    >
                      <option value="0%">0% (Belum Dimulai)</option>
                      <option value="25%">25%</option>
                      <option value="50%">50% (Sedang Jalan)</option>
                      <option value="75%">75%</option>
                      <option value="100%">100% (Selesai/Tercapai)</option>
                    </select>
                  ) : (
                    <select
                      value={form.status}
                      onChange={e => setForm({...form, status: e.target.value})}
                      className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                    >
                      <option value="Belum Terlaksana">Belum Terlaksana</option>
                      <option value="Sedang Berjalan">Sedang Berjalan</option>
                      <option value="Selesai">Selesai</option>
                      <option value="Tertunda">Tertunda</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-full border text-sm"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 bg-[#6750a4] text-white rounded-full text-sm font-semibold hover:opacity-90"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
