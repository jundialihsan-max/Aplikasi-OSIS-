import React, { useEffect, useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Trash2, 
  Printer, 
  ChevronLeft, 
  ChevronRight, 
  Tag, 
  X,
  Edit2
} from 'lucide-react';
import { dbService } from '../utils/dbService';
import { CalendarEvent } from '../types';

interface KalenderProps {
  darkMode: boolean;
  onRefreshTrigger: number;
  triggerRefresh: () => void;
}

const CATEGORY_COLORS = [
  { label: 'Rapat (Ungu)', value: '#6750a4' },
  { label: 'Kegiatan (Biru)', value: '#0284c7' },
  { label: 'Bahasa (Hijau)', value: '#16a34a' },
  { label: 'Ibadah (Emas)', value: '#d97706' },
  { label: 'Penting (Merah)', value: '#dc2626' },
];

export default function Kalender({ darkMode, onRefreshTrigger, triggerRefresh }: KalenderProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date('2026-07-13')); // Start of the timeline requested in metadata
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    color: '#6750a4',
    category: 'Rapat'
  });

  useEffect(() => {
    async function loadEvents() {
      setLoading(true);
      const evs = await dbService.getCalendarEvents();
      setEvents(evs);
      setLoading(false);
    }
    loadEvents();
  }, [onRefreshTrigger]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Helper to generate days of the month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay(); // 0 is Sunday, 1 is Monday...
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    // Shift firstDay so Monday is 0 index, Sunday is 6
    let shiftedFirstDay = firstDay - 1;
    if (shiftedFirstDay === -1) shiftedFirstDay = 6;

    const days = [];
    // Pad previous days
    for (let i = 0; i < shiftedFirstDay; i++) {
      days.push({ isPadding: true, day: '', dateStr: '' });
    }
    // Real days
    for (let i = 1; i <= totalDays; i++) {
      const d = new Date(year, month, i);
      const dayOfWeek = d.getDay(); // 0 is Sunday, 6 is Saturday
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({
        isPadding: false,
        day: i,
        dateStr,
        isWeekend
      });
    }
    return days;
  };

  const handleOpenAddModal = (dateStr?: string) => {
    setEditingEventId(null);
    setForm({
      title: '',
      description: '',
      date: dateStr || new Date().toISOString().split('T')[0],
      color: '#6750a4',
      category: 'Rapat'
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (ev: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingEventId(ev.id);
    setForm({
      title: ev.title,
      description: ev.description,
      date: ev.date,
      color: ev.color,
      category: ev.category
    });
    setIsModalOpen(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date) return;

    // Check Monday-Friday validation
    const eventDate = new Date(form.date);
    const day = eventDate.getDay(); // 0 is Sunday, 6 is Saturday
    if (day === 0 || day === 6) {
      if (!confirm('Anda memilih hari akhir pekan (Sabtu/Minggu). Hari aktif sekolah adalah Senin-Jumat. Apakah Anda yakin ingin melanjutkan?')) {
        return;
      }
    }

    const id = editingEventId || 'ev_' + Date.now();
    const event: CalendarEvent = {
      id,
      title: form.title,
      description: form.description,
      date: form.date,
      color: form.color,
      category: form.category,
      createdAt: new Date().toISOString()
    };

    await dbService.saveCalendarEvent(event);
    setIsModalOpen(false);
    triggerRefresh();
  };

  const handleDeleteEvent = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Apakah Anda yakin ingin menghapus agenda ini?')) {
      await dbService.deleteCalendarEvent(id);
      triggerRefresh();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const days = getDaysInMonth(currentDate);
  const monthLabel = currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-8 animate-fade-in print:p-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between gap-4 md:items-center print:hidden">
        <div>
          <h2 className={`text-3xl font-light tracking-tight ${darkMode ? 'text-[#e6e0e9]' : 'text-[#1d1b20]'}`}>
            Kalender Kegiatan
          </h2>
          <p className={darkMode ? 'text-[#cac4d0]' : 'text-[#49454f]'}>
            Hari aktif sekolah Senin - Jumat. Agendakan rapat, program kerja, dan evaluasi Qism.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handlePrint}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold border ${
              darkMode ? 'bg-[#1d1b20] border-[#49454f] text-white' : 'bg-white border-[#79747e] text-[#49454f]'
            } hover:opacity-90 active:scale-95 transition-all`}
          >
            <Printer className="w-4 h-4" />
            Cetak Kalender
          </button>
          <button 
            onClick={() => handleOpenAddModal()}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-[#6750a4] text-white rounded-full text-sm font-semibold shadow-sm hover:opacity-95 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            Tambah Agenda
          </button>
        </div>
      </div>

      {/* Calendar Grid Container */}
      <div className={`p-6 rounded-[28px] border print:border-none print:p-0 ${
        darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-white border-[#e6e0e9]'
      }`}>
        
        {/* Navigation Month */}
        <div className="flex justify-between items-center mb-6 print:hidden">
          <h3 className="text-lg font-bold text-[#6750a4]">{monthLabel}</h3>
          <div className="flex gap-1">
            <button 
              onClick={handlePrevMonth}
              className="p-2 border rounded-full hover:bg-black/5"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={handleNextMonth}
              className="p-2 border rounded-full hover:bg-black/5"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Title */}
        <div className="hidden print:block text-center mb-8">
          <h1 className="text-2xl font-bold">AGENDA OSIS SMP IT UBK FULL DAY SCHOOL</h1>
          <p className="text-sm text-gray-500 mt-1">Laporan Bulanan Kegiatan: {monthLabel}</p>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 border-t border-l border-gray-200">
          {/* Header Days */}
          {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map((day, idx) => (
            <div 
              key={day} 
              className={`p-3 text-center text-xs font-semibold border-r border-b border-gray-200 ${
                idx >= 5 ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-600'
              }`}
            >
              {day}
              {idx >= 5 && <span className="block text-[9px] font-normal">(Weekend)</span>}
            </div>
          ))}

          {/* Days Grid */}
          {days.map((item, idx) => {
            const dayEvents = events.filter(e => e.date === item.dateStr);

            return (
              <div 
                key={idx}
                onClick={() => !item.isPadding && handleOpenAddModal(item.dateStr)}
                className={`min-h-[100px] p-2 border-r border-b border-gray-200 transition-all relative group cursor-pointer ${
                  item.isPadding ? 'bg-gray-50/30' : ''
                } ${
                  item.isWeekend ? 'bg-red-50/20' : 'hover:bg-[#fcf8ff]'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-semibold ${
                    item.isWeekend ? 'text-red-500' : ''
                  }`}>
                    {item.day}
                  </span>
                  {!item.isPadding && !item.isWeekend && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenAddModal(item.dateStr);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-0.5 rounded-full hover:bg-[#e8def8] text-[#6750a4] transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Events list in specific day */}
                <div className="mt-1 space-y-1 overflow-y-auto max-h-[75px] scrollbar-thin">
                  {dayEvents.map(ev => (
                    <div 
                      key={ev.id}
                      onClick={(e) => handleOpenEditModal(ev, e)}
                      style={{ backgroundColor: `${ev.color}15`, borderLeftColor: ev.color }}
                      className="text-[10px] p-1 border-l-2 rounded-r flex justify-between items-center gap-1 group/item hover:brightness-95"
                    >
                      <span className="font-medium truncate flex-1" style={{ color: ev.color }}>
                        {ev.title}
                      </span>
                      <button
                        onClick={(e) => handleDeleteEvent(ev.id, e)}
                        className="opacity-0 group-hover/item:opacity-100 text-red-500 hover:text-red-700 hover:scale-110 transition-all shrink-0 p-0.5"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend categories */}
      <div className={`p-4 rounded-2xl border flex flex-wrap gap-4 items-center justify-center print:hidden ${
        darkMode ? 'bg-[#1d1b20] border-[#49454f]' : 'bg-[#f7f2fa] border-[#e6e0e9]'
      }`}>
        <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
          <Tag className="w-3.5 h-3.5" /> Kategori Warna:
        </span>
        {CATEGORY_COLORS.map(cat => (
          <div key={cat.value} className="flex items-center gap-1.5 text-xs">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.value }}></span>
            <span>{cat.label}</span>
          </div>
        ))}
      </div>

      {/* MODAL TAMBAH/EDIT AGENDA */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 print:hidden">
          <div className={`w-full max-w-md p-6 rounded-[28px] shadow-lg ${darkMode ? 'bg-[#1d1b20] text-white' : 'bg-white text-black'}`}>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-bold">{editingEventId ? 'Ubah Agenda' : 'Tambah Agenda Baru'}</h4>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-gray-400 hover:text-gray-600" />
              </button>
            </div>
            
            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">JUDUL AGENDA</label>
                <input 
                  type="text" 
                  required
                  value={form.title}
                  onChange={e => setForm({...form, title: e.target.value})}
                  placeholder="Contoh: Rapat Mingguan Qism Ibadah"
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">DESKRIPSI / TARGET</label>
                <textarea 
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="Keterangan agenda..."
                  rows={3}
                  className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">TANGGAL AGENDA</label>
                  <input 
                    type="date" 
                    required
                    value={form.date}
                    onChange={e => setForm({...form, date: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">KATEGORI</label>
                  <select
                    value={form.category}
                    onChange={e => setForm({...form, category: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl bg-transparent text-sm focus:outline-none"
                  >
                    <option value="Rapat">Rapat</option>
                    <option value="Kegiatan">Kegiatan</option>
                    <option value="Bahasa">Bahasa</option>
                    <option value="Ibadah">Ibadah</option>
                    <option value="Penting">Penting</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">PILIH WARNA AGENDA</label>
                <div className="flex gap-2 pt-1">
                  {CATEGORY_COLORS.map(cat => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setForm({...form, color: cat.value})}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        form.color === cat.value ? 'border-black scale-110 shadow' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: cat.value }}
                      title={cat.label}
                    />
                  ))}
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
