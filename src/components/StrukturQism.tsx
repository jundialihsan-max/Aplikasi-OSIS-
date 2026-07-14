import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Plus, 
  Edit2, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Check, 
  X, 
  Briefcase,
  ToggleLeft,
  ToggleRight,
  Sparkles
} from 'lucide-react';
import { dbService } from '../utils/dbService';
import { Position, Department } from '../types';

interface StrukturQismProps {
  darkMode: boolean;
  onRefreshTrigger: number;
  triggerRefresh: () => void;
}

export default function StrukturQism({ darkMode, onRefreshTrigger, triggerRefresh }: StrukturQismProps) {
  const [positions, setPositions] = useState<Position[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states for Jabatan
  const [isPosModalOpen, setIsPosModalOpen] = useState(false);
  const [editingPosId, setEditingPosId] = useState<string | null>(null);
  const [posForm, setPosForm] = useState({
    name: '',
    description: '',
    purpose: '',
    notes: '',
    isActive: true,
  });

  // Form states for Departemen (Qism)
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [deptForm, setDeptForm] = useState({
    name: '',
    description: '',
    isActive: true,
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const pos = await dbService.getPositions();
      const depts = await dbService.getDepartments();
      setPositions(pos);
      setDepartments(depts);
      setLoading(false);
    }
    loadData();
  }, [onRefreshTrigger]);

  // JABATAN (POSITIONS) CRUD
  const handleOpenPosModal = (pos?: Position) => {
    if (pos) {
      setEditingPosId(pos.id);
      setPosForm({
        name: pos.name,
        description: pos.description,
        purpose: pos.purpose || '',
        notes: pos.notes || '',
        isActive: pos.isActive,
      });
    } else {
      setEditingPosId(null);
      setPosForm({
        name: '',
        description: '',
        purpose: '',
        notes: '',
        isActive: true,
      });
    }
    setIsPosModalOpen(true);
  };

  const handleSavePos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!posForm.name.trim()) return;

    const id = editingPosId || 'pos_' + Date.now();
    const order = editingPosId 
      ? (positions.find(p => p.id === editingPosId)?.order || positions.length + 1)
      : positions.length + 1;

    const existing = positions.find(p => p.id === id);

    const position: Position = {
      id,
      name: posForm.name,
      description: posForm.description,
      purpose: posForm.purpose,
      mainTasks: existing?.mainTasks || [],
      dailyTasks: existing?.dailyTasks || [],
      weeklyTasks: existing?.weeklyTasks || [],
      monthlyTasks: existing?.monthlyTasks || [],
      authority: existing?.authority || [],
      responsibility: existing?.responsibility || [],
      successIndicators: existing?.successIndicators || [],
      notes: posForm.notes,
      isActive: posForm.isActive,
      order,
    };

    await dbService.savePosition(position);
    setIsPosModalOpen(false);
    triggerRefresh();
  };

  const handleDeletePos = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus jabatan ini?')) {
      await dbService.deletePosition(id);
      triggerRefresh();
    }
  };

  const handleTogglePosActive = async (pos: Position) => {
    const updated = { ...pos, isActive: !pos.isActive };
    await dbService.savePosition(updated);
    triggerRefresh();
  };

  const handleReorderPos = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === positions.length - 1) return;

    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const list = [...positions];

    // Swap orders
    const tempOrder = list[index].order;
    list[index].order = list[targetIdx].order;
    list[targetIdx].order = tempOrder;

    await dbService.savePosition(list[index]);
    await dbService.savePosition(list[targetIdx]);
    triggerRefresh();
  };

  // DEPARTEMEN (QISM) CRUD
  const handleOpenDeptModal = (dept?: Department) => {
    if (dept) {
      setEditingDeptId(dept.id);
      setDeptForm({
        name: dept.name,
        description: dept.description,
        isActive: dept.isActive,
      });
    } else {
      setEditingDeptId(null);
      setDeptForm({
        name: '',
        description: '',
        isActive: true,
      });
    }
    setIsDeptModalOpen(true);
  };

  const handleSaveDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptForm.name.trim()) return;

    const id = editingDeptId || 'qism_' + Date.now();
    const order = editingDeptId 
      ? (departments.find(d => d.id === editingDeptId)?.order || departments.length + 1)
      : departments.length + 1;

    const department: Department = {
      id,
      name: deptForm.name,
      description: deptForm.description,
      isActive: deptForm.isActive,
      order,
    };

    await dbService.saveDepartment(department);
    setIsDeptModalOpen(false);
    triggerRefresh();
  };

  const handleDeleteDept = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus departemen ini?')) {
      await dbService.deleteDepartment(id);
      triggerRefresh();
    }
  };

  const handleToggleDeptActive = async (dept: Department) => {
    const updated = { ...dept, isActive: !dept.isActive };
    await dbService.saveDepartment(updated);
    triggerRefresh();
  };

  const handleReorderDept = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === departments.length - 1) return;

    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const list = [...departments];

    // Swap orders
    const tempOrder = list[index].order;
    list[index].order = list[targetIdx].order;
    list[targetIdx].order = tempOrder;

    await dbService.saveDepartment(list[index]);
    await dbService.saveDepartment(list[targetIdx]);
    triggerRefresh();
  };

  return (
    <div className="space-y-10 animate-fade-in">
      <div>
        <h2 className={`text-3xl font-light tracking-tight ${darkMode ? 'text-[#e6e0e9]' : 'text-[#1d1b20]'}`}>
          Struktur & Departemen
        </h2>
        <p className={darkMode ? 'text-[#cac4d0]' : 'text-[#49454f]'}>
          Kelola template Jabatan OSIS dan Departemen (Qism) secara fleksibel.
        </p>
      </div>

      {/* Grid of Jabatan and Qism */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* Section Jabatan */}
        <section className={`p-6 rounded-[28px] border ${
          darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
        }`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#6750a4]" />
              Struktur Jabatan Utama
            </h3>
            <button 
              onClick={() => handleOpenPosModal()}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#6750a4] text-white rounded-full text-xs font-semibold hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" />
              Tambah Jabatan
            </button>
          </div>

          {positions.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">
              Belum ada data jabatan. Klik "Tambah Jabatan" atau seed data awal di Dashboard.
            </div>
          ) : (
            <div className="space-y-3">
              {positions.map((pos, idx) => (
                <div 
                  key={pos.id} 
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                    !pos.isActive ? 'opacity-60 bg-gray-50/50' : (darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-[#f7f2fa] border-[#e6e0e9]')
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-[#6750a4]">{pos.name}</h4>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        pos.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-800'
                      }`}>
                        {pos.isActive ? 'AKTIF' : 'NONAKTIF'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{pos.description}</p>
                    {pos.purpose && (
                      <p className="text-[11px] text-gray-400 mt-0.5 italic line-clamp-1">Tujuan: {pos.purpose}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button 
                      onClick={() => handleReorderPos(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full disabled:opacity-30"
                      title="Pindahkan Ke Atas"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleReorderPos(idx, 'down')}
                      disabled={idx === positions.length - 1}
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full disabled:opacity-30"
                      title="Pindahkan Ke Bawah"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleTogglePosActive(pos)}
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full text-blue-600"
                      title={pos.isActive ? "Nonaktifkan" : "Aktifkan"}
                    >
                      {pos.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                    </button>
                    <button 
                      onClick={() => handleOpenPosModal(pos)}
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full text-indigo-600"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeletePos(pos.id)}
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full text-red-500"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section Departemen (Qism) */}
        <section className={`p-6 rounded-[28px] border ${
          darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
        }`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <Users className="w-5 h-5 text-[#6750a4]" />
              Manajemen Departemen (Qism)
            </h3>
            <button 
              onClick={() => handleOpenDeptModal()}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#6750a4] text-white rounded-full text-xs font-semibold hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" />
              Tambah Qism
            </button>
          </div>

          {departments.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">
              Belum ada data departemen. Klik "Tambah Qism" atau seed data awal di Dashboard.
            </div>
          ) : (
            <div className="space-y-3">
              {departments.map((dept, idx) => (
                <div 
                  key={dept.id} 
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                    !dept.isActive ? 'opacity-60 bg-gray-50/50' : (darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-[#f7f2fa] border-[#e6e0e9]')
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-[#6750a4]">{dept.name}</h4>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        dept.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-800'
                      }`}>
                        {dept.isActive ? 'AKTIF' : 'NONAKTIF'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{dept.description}</p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button 
                      onClick={() => handleReorderDept(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full disabled:opacity-30"
                      title="Pindahkan Ke Atas"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleReorderDept(idx, 'down')}
                      disabled={idx === departments.length - 1}
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full disabled:opacity-30"
                      title="Pindahkan Ke Bawah"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleToggleDeptActive(dept)}
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full text-blue-600"
                      title={dept.isActive ? "Nonaktifkan" : "Aktifkan"}
                    >
                      {dept.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                    </button>
                    <button 
                      onClick={() => handleOpenDeptModal(dept)}
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full text-indigo-600"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteDept(dept.id)}
                      className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full text-red-500"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>

      {/* MODAL JABATAN */}
      {isPosModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg p-6 rounded-[28px] shadow-lg ${darkMode ? 'bg-[#1d1b20] text-white' : 'bg-white text-black'}`}>
            <h4 className="text-lg font-bold mb-4">{editingPosId ? 'Edit Jabatan' : 'Tambah Jabatan Baru'}</h4>
            <form onSubmit={handleSavePos} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">NAMA JABATAN</label>
                <input 
                  type="text" 
                  required
                  value={posForm.name}
                  onChange={e => setPosForm({...posForm, name: e.target.value})}
                  placeholder="Contoh: Ketua OSIS, Wakil Sekretaris"
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-[#6750a4]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">DESKRIPSI JABATAN</label>
                <textarea 
                  value={posForm.description}
                  onChange={e => setPosForm({...posForm, description: e.target.value})}
                  placeholder="Keterangan singkat mengenai jabatan ini..."
                  rows={3}
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-[#6750a4]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">TUJUAN JABATAN</label>
                <input 
                  type="text" 
                  value={posForm.purpose}
                  onChange={e => setPosForm({...posForm, purpose: e.target.value})}
                  placeholder="Tujuan strategis dari adanya jabatan ini..."
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-[#6750a4]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">CATATAN KHUSUS</label>
                <input 
                  type="text" 
                  value={posForm.notes}
                  onChange={e => setPosForm({...posForm, notes: e.target.value})}
                  placeholder="Catatan kepengurusan atau kualifikasi..."
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-[#6750a4]"
                />
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="pos-active"
                  checked={posForm.isActive}
                  onChange={e => setPosForm({...posForm, isActive: e.target.checked})}
                  className="rounded text-[#6750a4]"
                />
                <label htmlFor="pos-active" className="text-sm select-none">Aktifkan Jabatan ini</label>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsPosModalOpen(false)}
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

      {/* MODAL DEPARTEMEN */}
      {isDeptModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg p-6 rounded-[28px] shadow-lg ${darkMode ? 'bg-[#1d1b20] text-white' : 'bg-white text-black'}`}>
            <h4 className="text-lg font-bold mb-4">{editingDeptId ? 'Edit Departemen (Qism)' : 'Tambah Departemen Baru'}</h4>
            <form onSubmit={handleSaveDept} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">NAMA DEPARTEMEN / QISM</label>
                <input 
                  type="text" 
                  required
                  value={deptForm.name}
                  onChange={e => setDeptForm({...deptForm, name: e.target.value})}
                  placeholder="Contoh: Qism Ibadah, Qism Lughah"
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-[#6750a4]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">DESKRIPSI TUGAS & TANGGUNG JAWAB</label>
                <textarea 
                  required
                  value={deptForm.description}
                  onChange={e => setDeptForm({...deptForm, description: e.target.value})}
                  placeholder="Tanggung jawab utama bidang ini..."
                  rows={4}
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-[#6750a4]"
                />
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="dept-active"
                  checked={deptForm.isActive}
                  onChange={e => setDeptForm({...deptForm, isActive: e.target.checked})}
                  className="rounded text-[#6750a4]"
                />
                <label htmlFor="dept-active" className="text-sm select-none">Aktifkan Departemen ini</label>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsDeptModalOpen(false)}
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
