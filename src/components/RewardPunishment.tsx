import React, { useEffect, useState } from 'react';
import { 
  Award, 
  ShieldAlert, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  Clock, 
  ChevronRight, 
  BookOpen, 
  HeartHandshake,
  Star,
  Sparkles,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { dbService } from '../utils/dbService';
import { Reward, Punishment } from '../types';

interface RewardPunishmentProps {
  darkMode: boolean;
  onRefreshTrigger: number;
  triggerRefresh: () => void;
}

export default function RewardPunishment({ darkMode, onRefreshTrigger, triggerRefresh }: RewardPunishmentProps) {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [punishments, setPunishments] = useState<Punishment[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal Reward state
  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);
  const [rewForm, setRewForm] = useState({
    recipient: '',
    category: '',
    description: '',
    date: '',
    isActive: true
  });

  // Modal Punishment state
  const [isPunishModalOpen, setIsPunishModalOpen] = useState(false);
  const [punForm, setPunForm] = useState({
    recipient: '',
    type: '',
    description: '',
    date: '',
    status: 'pending' as 'pending' | 'completed',
    isActive: true
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const rews = await dbService.getRewards();
      const puns = await dbService.getPunishments();
      setRewards(rews);
      setPunishments(puns);
      setLoading(false);
    }
    loadData();
  }, [onRefreshTrigger]);

  const handleSaveReward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewForm.recipient.trim() || !rewForm.category.trim()) return;

    const id = 'r_' + Date.now();
    const rew: Reward = {
      id,
      recipient: rewForm.recipient,
      category: rewForm.category,
      description: rewForm.description,
      date: rewForm.date || new Date().toISOString().split('T')[0],
      isActive: rewForm.isActive,
      createdAt: new Date().toISOString()
    };

    await dbService.saveReward(rew);
    setIsRewardModalOpen(false);
    triggerRefresh();
  };

  const handleToggleRewardActive = async (rew: Reward) => {
    const updated = { ...rew, isActive: !rew.isActive };
    await dbService.saveReward(updated);
    triggerRefresh();
  };

  const handleDeleteReward = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus catatan apresiasi ini?')) {
      await dbService.deleteReward(id);
      triggerRefresh();
    }
  };

  const handleSavePunishment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!punForm.recipient.trim() || !punForm.type.trim()) return;

    const id = 'p_' + Date.now();
    const pun: Punishment = {
      id,
      recipient: punForm.recipient,
      type: punForm.type,
      description: punForm.description,
      date: punForm.date || new Date().toISOString().split('T')[0],
      status: punForm.status,
      isActive: punForm.isActive,
      createdAt: new Date().toISOString()
    };

    await dbService.savePunishment(pun);
    setIsPunishModalOpen(false);
    triggerRefresh();
  };

  const handleTogglePunishActive = async (pun: Punishment) => {
    const updated = { ...pun, isActive: !pun.isActive };
    await dbService.savePunishment(updated);
    triggerRefresh();
  };

  const handleTogglePunishStatus = async (pun: Punishment) => {
    const updatedStatus = pun.status === 'completed' ? 'pending' : 'completed';
    const updated = { ...pun, status: updatedStatus as any };
    await dbService.savePunishment(updated);
    triggerRefresh();
  };

  const handleDeletePunishment = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus catatan konsekuensi ini?')) {
      await dbService.deletePunishment(id);
      triggerRefresh();
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 py-10">
        <p className="text-sm font-medium">Memuat data Reward & Punishment...</p>
      </div>
    );
  }

  const activeRewards = rewards.filter(r => r.isActive);
  const activePunishments = punishments.filter(p => p.isActive);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className={`text-3xl font-light tracking-tight ${darkMode ? 'text-[#e6e0e9]' : 'text-[#1d1b20]'}`}>
          Reward & Edu-Punishment
        </h2>
        <p className={darkMode ? 'text-[#cac4d0]' : 'text-[#49454f]'}>
          Apresiasi prestasi santri/siswa, serta sanksi edukatif yang mendidik & sesuai syariat Islam.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* REWARDS SECTION */}
        <section className={`p-6 rounded-[28px] border flex flex-col justify-between ${
          darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
        }`}>
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-600" />
                Sistem Apresiasi (Reward)
              </h3>
              <button 
                onClick={() => {
                  setRewForm({
                    recipient: '',
                    category: '',
                    description: '',
                    date: new Date().toISOString().split('T')[0],
                    isActive: true
                  });
                  setIsRewardModalOpen(true);
                }}
                className="flex items-center gap-1 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-full text-xs font-semibold transition-all"
              >
                <Plus className="w-4 h-4" />
                Beri Reward
              </button>
            </div>

            {activeRewards.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-sm">
                Belum ada catatan reward yang diinput. Klik "Beri Reward" untuk memulai.
              </div>
            ) : (
              <div className="space-y-3">
                {activeRewards.map(rew => (
                  <div 
                    key={rew.id} 
                    className={`p-4 rounded-2xl border flex items-start justify-between gap-4 transition-all ${
                      darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-[#fffdf5] border-[#fcf0d5]'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-yellow-100 text-yellow-800 px-2.5 py-0.5 rounded-full font-bold">
                          {rew.category}
                        </span>
                        <h4 className="font-bold text-sm text-gray-800 dark:text-white">{rew.recipient}</h4>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">{rew.description}</p>
                      <p className="text-[10px] text-gray-400 mt-2 font-semibold">Diberikan pada: {rew.date}</p>
                    </div>

                    <div className="flex gap-1 shrink-0">
                      <button 
                        onClick={() => handleToggleRewardActive(rew)}
                        className="p-1.5 hover:bg-black/5 rounded-full text-gray-400"
                        title="Sembunyikan / Nonaktifkan"
                      >
                        <ToggleRight className="w-5 h-5 text-yellow-600" />
                      </button>
                      <button 
                        onClick={() => handleDeleteReward(rew.id)}
                        className="p-1.5 hover:bg-black/5 rounded-full text-red-500"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* PUNISHMENTS SECTION */}
        <section className={`p-6 rounded-[28px] border flex flex-col justify-between ${
          darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
        }`}>
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-600" />
                Konsekuensi Edukatif (Punishment)
              </h3>
              <button 
                onClick={() => {
                  setPunForm({
                    recipient: '',
                    type: '',
                    description: '',
                    date: new Date().toISOString().split('T')[0],
                    status: 'pending',
                    isActive: true
                  });
                  setIsPunishModalOpen(true);
                }}
                className="flex items-center gap-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full text-xs font-semibold transition-all"
              >
                <Plus className="w-4 h-4" />
                Catat Pelanggaran
              </button>
            </div>

            {activePunishments.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-sm">
                Belum ada catatan hukuman edukatif. Klik "Catat Pelanggaran" untuk memulai.
              </div>
            ) : (
              <div className="space-y-3">
                {activePunishments.map(pun => (
                  <div 
                    key={pun.id} 
                    className={`p-4 rounded-2xl border flex items-start justify-between gap-4 transition-all ${
                      darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-[#fff5f5] border-[#fcd5d5]'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full font-bold">
                          {pun.type}
                        </span>
                        <h4 className="font-bold text-sm text-gray-800 dark:text-white">{pun.recipient}</h4>
                        <button
                          onClick={() => handleTogglePunishStatus(pun)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            pun.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-amber-100 text-amber-800 animate-pulse'
                          }`}
                          title="Klik untuk mengubah status pengerjaan sanksi"
                        >
                          {pun.status === 'completed' ? 'SELESAI DIJALANKAN' : 'PENDING'}
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 whitespace-pre-line leading-relaxed">
                        <strong>Keterangan & Sanksi Syar'i:</strong> {pun.description}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-2 font-semibold">Tanggal Kejadian: {pun.date}</p>
                    </div>

                    <div className="flex gap-1 shrink-0">
                      <button 
                        onClick={() => handleTogglePunishActive(pun)}
                        className="p-1.5 hover:bg-black/5 rounded-full text-gray-400"
                        title="Sembunyikan / Nonaktifkan"
                      >
                        <ToggleRight className="w-5 h-5 text-red-600" />
                      </button>
                      <button 
                        onClick={() => handleDeletePunishment(pun.id)}
                        className="p-1.5 hover:bg-black/5 rounded-full text-red-500"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

      </div>

      {/* MODAL REWARD */}
      {isRewardModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-[28px] shadow-lg ${darkMode ? 'bg-[#1d1b20] text-white' : 'bg-white text-black'}`}>
            <h4 className="text-lg font-bold mb-4">Catat Apresiasi (Reward)</h4>
            <form onSubmit={handleSaveReward} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">NAMA PENERIMA (SISWA / KELAS / QISM)</label>
                <input 
                  type="text" 
                  required
                  value={rewForm.recipient}
                  onChange={e => setRewForm({...rewForm, recipient: e.target.value})}
                  placeholder="Contoh: Zaidan (VII-B) atau Qism Ibadah"
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">KATEGORI APRESIASI</label>
                <input 
                  type="text" 
                  required
                  value={rewForm.category}
                  onChange={e => setRewForm({...rewForm, category: e.target.value})}
                  placeholder="Contoh: Siswa Teraktif, Kebersihan Terpuji"
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">URAIAN PRESTASI & HADIAH</label>
                <textarea 
                  required
                  value={rewForm.description}
                  onChange={e => setRewForm({...rewForm, description: e.target.value})}
                  placeholder="Deskripsikan pencapaian yang diraih siswa beserta bentuk reward..."
                  rows={4}
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">TANGGAL APRESIASI</label>
                <input 
                  type="date" 
                  value={rewForm.date}
                  onChange={e => setRewForm({...rewForm, date: e.target.value})}
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsRewardModalOpen(false)}
                  className="px-4 py-2 rounded-full border text-sm"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 bg-yellow-600 text-white rounded-full text-sm font-semibold hover:opacity-90"
                >
                  Simpan Reward
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PUNISHMENT */}
      {isPunishModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-[28px] shadow-lg ${darkMode ? 'bg-[#1d1b20] text-white' : 'bg-white text-black'}`}>
            <h4 className="text-lg font-bold mb-4">Catat Pelanggaran & Edu-Punishment</h4>
            <form onSubmit={handleSavePunishment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">NAMA SISWA / PELANGGAR</label>
                <input 
                  type="text" 
                  required
                  value={punForm.recipient}
                  onChange={e => setPunForm({...punForm, recipient: e.target.value})}
                  placeholder="Contoh: Umar (VIII-A)"
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">JENIS / KATEGORI PELANGGARAN</label>
                <input 
                  type="text" 
                  required
                  value={punForm.type}
                  onChange={e => setPunForm({...punForm, type: e.target.value})}
                  placeholder="Contoh: Terlambat, Atribut Tidak Lengkap, Buang Sampah Sembarangan"
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">KETERANGAN & SANKSI EDUKATIF SYAR'I</label>
                <textarea 
                  required
                  value={punForm.description}
                  onChange={e => setPunForm({...punForm, description: e.target.value})}
                  placeholder="Tuliskan bentuk sanksi yang mendidik. Contoh: Membaca Al-Qur'an 1 juz, menyapu ruang ibadah, atau menghafal 10 mufrodat."
                  rows={4}
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">TANGGAL KEJADIAN</label>
                  <input 
                    type="date" 
                    value={punForm.date}
                    onChange={e => setPunForm({...punForm, date: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">STATUS TINDAK LANJUT</label>
                  <select
                    value={punForm.status}
                    onChange={e => setPunForm({...punForm, status: e.target.value as any})}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  >
                    <option value="pending">Pending (Belum Dijalankan)</option>
                    <option value="completed">Completed (Selesai Dijalankan)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsPunishModalOpen(false)}
                  className="px-4 py-2 rounded-full border text-sm"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 bg-red-600 text-white rounded-full text-sm font-semibold hover:opacity-90"
                >
                  Simpan Pelanggaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
