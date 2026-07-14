import React, { useEffect, useState } from 'react';
import { 
  Briefcase, 
  Plus, 
  Edit2, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Save,
  CheckCircle,
  HelpCircle,
  Clock,
  Calendar,
  AlertTriangle,
  Award
} from 'lucide-react';
import { dbService } from '../utils/dbService';
import { Position } from '../types';

interface JobDescriptionProps {
  darkMode: boolean;
  onRefreshTrigger: number;
  triggerRefresh: () => void;
}

type ListFieldName = 
  | 'mainTasks' 
  | 'dailyTasks' 
  | 'weeklyTasks' 
  | 'monthlyTasks' 
  | 'authority' 
  | 'responsibility' 
  | 'successIndicators';

export default function JobDescription({ darkMode, onRefreshTrigger, triggerRefresh }: JobDescriptionProps) {
  const [positions, setPositions] = useState<Position[]>([]);
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [loading, setLoading] = useState(true);

  // Editing state for plain text fields
  const [textFields, setTextFields] = useState({
    name: '',
    description: '',
    purpose: '',
    notes: '',
  });

  // Temporary item text for adding new elements to lists
  const [newItemText, setNewItemText] = useState<Record<ListFieldName, string>>({
    mainTasks: '',
    dailyTasks: '',
    weeklyTasks: '',
    monthlyTasks: '',
    authority: '',
    responsibility: '',
    successIndicators: '',
  });

  // Edit item sub-state
  const [editingItem, setEditingItem] = useState<{ field: ListFieldName; idx: number; text: string } | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const pos = await dbService.getPositions();
      setPositions(pos);
      if (pos.length > 0) {
        // Default select first position if none selected or the previous selected does not exist
        if (!selectedPos || !pos.find(p => p.id === selectedPos.id)) {
          handleSelectPosition(pos[0]);
        } else {
          // Sync with freshly loaded position
          const fresh = pos.find(p => p.id === selectedPos.id);
          if (fresh) handleSelectPosition(fresh);
        }
      } else {
        setSelectedPos(null);
      }
      setLoading(false);
    }
    loadData();
  }, [onRefreshTrigger]);

  const handleSelectPosition = (pos: Position) => {
    setSelectedPos(pos);
    setTextFields({
      name: pos.name,
      description: pos.description,
      purpose: pos.purpose || '',
      notes: pos.notes || '',
    });
    setEditingItem(null);
  };

  const handleSaveTextFields = async () => {
    if (!selectedPos) return;
    const updated: Position = {
      ...selectedPos,
      name: textFields.name,
      description: textFields.description,
      purpose: textFields.purpose,
      notes: textFields.notes,
    };
    await dbService.savePosition(updated);
    // Update local state list
    setPositions(positions.map(p => p.id === selectedPos.id ? updated : p));
    setSelectedPos(updated);
    alert('Informasi jabatan berhasil diperbarui!');
    triggerRefresh();
  };

  // Add item to custom list field
  const handleAddItem = async (field: ListFieldName) => {
    if (!selectedPos) return;
    const itemText = newItemText[field].trim();
    if (!itemText) return;

    const currentList = selectedPos[field] || [];
    const updatedList = [...currentList, itemText];

    const updated: Position = {
      ...selectedPos,
      [field]: updatedList
    };

    await dbService.savePosition(updated);
    setSelectedPos(updated);
    setNewItemText({
      ...newItemText,
      [field]: ''
    });
    triggerRefresh();
  };

  // Delete item from list field
  const handleDeleteItem = async (field: ListFieldName, idx: number) => {
    if (!selectedPos) return;
    const currentList = selectedPos[field] || [];
    const updatedList = currentList.filter((_, i) => i !== idx);

    const updated: Position = {
      ...selectedPos,
      [field]: updatedList
    };

    await dbService.savePosition(updated);
    setSelectedPos(updated);
    if (editingItem && editingItem.field === field && editingItem.idx === idx) {
      setEditingItem(null);
    }
    triggerRefresh();
  };

  // Reorder list items
  const handleReorderItem = async (field: ListFieldName, idx: number, direction: 'up' | 'down') => {
    if (!selectedPos) return;
    const currentList = [...(selectedPos[field] || [])];
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === currentList.length - 1) return;

    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    const temp = currentList[idx];
    currentList[idx] = currentList[swapIdx];
    currentList[swapIdx] = temp;

    const updated: Position = {
      ...selectedPos,
      [field]: currentList
    };

    await dbService.savePosition(updated);
    setSelectedPos(updated);
    triggerRefresh();
  };

  // Save specific edited list item
  const handleSaveItemEdit = async () => {
    if (!selectedPos || !editingItem) return;
    const { field, idx, text } = editingItem;
    if (!text.trim()) return;

    const currentList = [...(selectedPos[field] || [])];
    currentList[idx] = text.trim();

    const updated: Position = {
      ...selectedPos,
      [field]: currentList
    };

    await dbService.savePosition(updated);
    setSelectedPos(updated);
    setEditingItem(null);
    triggerRefresh();
  };

  // Helper for rendering list section
  const renderListSection = (
    title: string, 
    field: ListFieldName, 
    placeholder: string, 
    icon: React.ReactNode,
    badgeText?: string
  ) => {
    if (!selectedPos) return null;
    const items = selectedPos[field] || [];

    return (
      <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-[#2b2930] border-[#49454f]' : 'bg-[#f7f2fa] border-[#e6e0e9]'}`}>
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-sm font-semibold tracking-wider uppercase text-gray-500 flex items-center gap-1.5">
            {icon}
            {title}
          </h4>
          {badgeText && (
            <span className="text-[10px] font-bold bg-[#e8def8] text-[#1d192b] px-2 py-0.5 rounded-full">{badgeText}</span>
          )}
        </div>

        {/* List items */}
        {items.length === 0 ? (
          <p className="text-xs text-gray-400 italic mb-4">Belum ada item ditambahkan.</p>
        ) : (
          <ul className="space-y-2 mb-4">
            {items.map((item, idx) => (
              <li 
                key={idx} 
                className={`flex items-start justify-between gap-3 text-sm p-2 rounded-xl transition-all ${
                  editingItem && editingItem.field === field && editingItem.idx === idx 
                    ? 'bg-blue-50 border border-blue-200' 
                    : 'hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {editingItem && editingItem.field === field && editingItem.idx === idx ? (
                  <div className="flex-1 flex gap-2">
                    <input 
                      type="text" 
                      value={editingItem.text}
                      onChange={e => setEditingItem({...editingItem, text: e.target.value})}
                      className="flex-1 px-2.5 py-1 text-xs border rounded-lg bg-transparent"
                    />
                    <button 
                      onClick={handleSaveItemEdit}
                      className="px-2 py-1 bg-green-600 text-white text-xs font-semibold rounded-lg hover:opacity-90"
                    >
                      OK
                    </button>
                    <button 
                      onClick={() => setEditingItem(null)}
                      className="px-2 py-1 bg-gray-300 text-black text-xs font-semibold rounded-lg hover:opacity-90"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="leading-relaxed flex-1 text-xs">{idx + 1}. {item}</span>
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 hover:opacity-100 transition-all shrink-0">
                      <button 
                        onClick={() => handleReorderItem(field, idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 hover:bg-black/5 rounded-full disabled:opacity-20"
                        title="Pindah Ke Atas"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleReorderItem(field, idx, 'down')}
                        disabled={idx === items.length - 1}
                        className="p-1 hover:bg-black/5 rounded-full disabled:opacity-20"
                        title="Pindah Ke Bawah"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => setEditingItem({ field, idx, text: item })}
                        className="p-1 hover:bg-black/5 text-indigo-600 rounded-full"
                        title="Edit Item"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteItem(field, idx)}
                        className="p-1 hover:bg-black/5 text-red-500 rounded-full"
                        title="Hapus"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}

        {/* Input to add */}
        <div className="flex gap-2">
          <input 
            type="text" 
            value={newItemText[field]}
            onChange={e => setNewItemText({...newItemText, [field]: e.target.value})}
            placeholder={placeholder}
            onKeyDown={e => {
              if (e.key === 'Enter') handleAddItem(field);
            }}
            className="flex-1 px-3 py-1.5 border rounded-xl text-xs bg-transparent focus:outline-none focus:ring-1 focus:ring-[#6750a4]"
          />
          <button 
            onClick={() => handleAddItem(field)}
            className="p-1.5 bg-[#6750a4] text-white rounded-xl hover:opacity-90 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 py-10">
        <p className="text-sm font-medium">Memuat data Job Description...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className={`text-3xl font-light tracking-tight ${darkMode ? 'text-[#e6e0e9]' : 'text-[#1d1b20]'}`}>
          Job Description Dinamis
        </h2>
        <p className={darkMode ? 'text-[#cac4d0]' : 'text-[#49454f]'}>
          Pengaturan deskripsi, tugas pokok, harian, mingguan, bulanan, wewenang, dan tanggung jawab jabatan.
        </p>
      </div>

      {positions.length === 0 ? (
        <div className="text-center py-10 text-gray-500 text-sm">
          Belum ada jabatan yang dikelola. Silakan buat atau aktifkan jabatan terlebih dahulu di panel "Struktur".
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Positions Selector */}
          <section className="lg:col-span-3 space-y-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-3">PILIH JABATAN</h3>
            <div className="space-y-1">
              {positions.map(pos => (
                <button
                  key={pos.id}
                  onClick={() => handleSelectPosition(pos)}
                  className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-medium transition-all flex items-center justify-between gap-2 ${
                    selectedPos?.id === pos.id
                      ? 'bg-[#e8def8] text-[#1d192b]'
                      : 'hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <span className="truncate">{pos.name}</span>
                  {!pos.isActive && (
                    <span className="text-[9px] bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded-full shrink-0">MATI</span>
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Right Column: Job Description Editor */}
          {selectedPos ? (
            <section className={`lg:col-span-9 p-6 rounded-[28px] border ${
              darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
            } space-y-6`}>
              
              {/* Header metadata */}
              <div className="border-b border-gray-100 pb-4">
                <div className="flex flex-col md:flex-row justify-between gap-4 md:items-center">
                  <div>
                    <h3 className="text-xl font-bold text-[#6750a4]">{selectedPos.name}</h3>
                    <p className="text-xs text-gray-400 mt-1">ID Jabatan: {selectedPos.id}</p>
                  </div>
                  <button
                    onClick={handleSaveTextFields}
                    className="flex items-center justify-center gap-1.5 px-5 py-2 bg-[#6750a4] text-white rounded-full text-xs font-semibold hover:opacity-90 active:scale-95 transition-all"
                  >
                    <Save className="w-4 h-4" />
                    Simpan Perubahan Utama
                  </button>
                </div>
              </div>

              {/* Main Info Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">DESKRIPSI JABATAN</label>
                  <textarea
                    value={textFields.description}
                    onChange={e => setTextFields({ ...textFields, description: e.target.value })}
                    rows={3}
                    placeholder="Deskripsi peran jabatan..."
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-[#6750a4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">TUJUAN STRATEGIS JABATAN</label>
                  <textarea
                    value={textFields.purpose}
                    onChange={e => setTextFields({ ...textFields, purpose: e.target.value })}
                    rows={3}
                    placeholder="Tujuan utama adanya jabatan ini..."
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-[#6750a4]"
                  />
                </div>
              </div>

              {/* Lists Sections: Tasks & Authorities & Responsibilities */}
              <div className="space-y-6 pt-2">
                <h4 className="text-sm font-semibold border-b pb-2">Daftar Detail Job Desc</h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {renderListSection('Tugas Pokok', 'mainTasks', 'Contoh: Memimpin rapat harian...', <HelpCircle className="w-4 h-4 text-[#6750a4]" />, 'Utama')}
                  {renderListSection('Tugas Harian', 'dailyTasks', 'Contoh: Mengecek kebersihan mading...', <Clock className="w-4 h-4 text-[#6750a4]" />, 'Harian')}
                  {renderListSection('Tugas Mingguan', 'weeklyTasks', 'Contoh: Menyerahkan kas mingguan...', <Calendar className="w-4 h-4 text-[#6750a4]" />, 'Mingguan')}
                  {renderListSection('Tugas Bulanan', 'monthlyTasks', 'Contoh: Evaluasi Proker Bulanan...', <Calendar className="w-4 h-4 text-[#6750a4]" />, 'Bulanan')}
                  {renderListSection('Wewenang Jabatan', 'authority', 'Contoh: Menegur pengurus qism...', <AlertTriangle className="w-4 h-4 text-[#6750a4]" />, 'Wewenang')}
                  {renderListSection('Tanggung Jawab', 'responsibility', 'Contoh: Keamanan kas organisasi...', <CheckCircle className="w-4 h-4 text-[#6750a4]" />, 'Tanggung Jawab')}
                  {renderListSection('Indikator Keberhasilan', 'successIndicators', 'Contoh: Laporan kas seimbang...', <Award className="w-4 h-4 text-[#6750a4]" />, 'Keberhasilan')}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">CATATAN KHUSUS / KUALIFIKASI</label>
                <input
                  type="text"
                  value={textFields.notes}
                  onChange={e => setTextFields({ ...textFields, notes: e.target.value })}
                  placeholder="Catatan tambahan kepengurusan..."
                  className="w-full px-4 py-2.5 border rounded-xl bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-[#6750a4]"
                />
              </div>

            </section>
          ) : (
            <div className="lg:col-span-9 text-center py-20 text-gray-500">
              Pilih salah satu jabatan di samping untuk mengedit Job Description.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
