import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Search, 
  Edit2, 
  Heart, 
  MoreVertical,
  UserCheck,
  Phone,
  Utensils,
  Loader2,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { 
  Guest, 
  fetchGuests, 
  updateGuest, 
  addGuest
} from '../services/guestService';

const CATEGORY_OPTIONS = [
  'שלומי',
  'מאירה',
  'אייל',
  'חנה',
  'ידידיה',
  'שילת',
  'חברים שלומי ומאירה',
  'חברים אייל וחנה',
  'משפחה ידידיה',
  'משפחה שילת',
];

export default function AdminDashboard() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [isAddingGuest, setIsAddingGuest] = useState(false);
  const [updatingCategoryId, setUpdatingCategoryId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [isUnlocked, setIsUnlocked] = useState(() => {
    return sessionStorage.getItem('admin_unlocked') === 'true';
  });

  // Initial Data Fetch
  useEffect(() => {
    if (!isUnlocked) {
      setIsLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await fetchGuests();
        setGuests(data);
      } catch (error) {
        console.error('Failed to fetch guests:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [isUnlocked]);

  // Get unique categories for the filter
  const categories = useMemo(() => {
    const cats = guests
      .map(g => (g.category || '').trim())
      .filter(Boolean);
    return ['all', ...Array.from(new Set(cats))];
  }, [guests]);

  // Summary Calculations
  const summary = useMemo(() => {
    const total = guests.length;
    const yes = guests.filter(g => g.rsvpStatus === 'yes').length;
    const no = guests.filter(g => g.rsvpStatus === 'no').length;
    const pending = guests.filter(g => g.rsvpStatus === 'pending').length;
    const totalAttendees = guests.reduce((acc, g) => acc + (g.rsvpStatus === 'yes' ? g.guestsCount : 0), 0);
    
    return { total, yes, no, pending, totalAttendees };
  }, [guests]);

  // Filtered Guests
  const normalizeText = (value: unknown) =>
    String(value ?? '')
      .normalize('NFKC')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  const normalizePhone = (value: unknown) =>
    String(value ?? '').replace(/[^\d]/g, '');

  const filteredGuests = useMemo(() => {
    const searchText = normalizeText(searchTerm);
    const searchPhone = normalizePhone(searchTerm);

    const matched = guests.map((g, idx) => ({ ...g, originalIndex: idx })).filter((g) => {
      const guestName = normalizeText(g.name);
      const guestPhone = normalizePhone(g.phone);
      const guestCategory = (g.category || '').trim(); // ניקוי רווחים לטובת השוואה
      
      const matchesSearch =
        searchText === '' ||
        guestName.includes(searchText) ||
        (searchPhone !== '' && guestPhone.includes(searchPhone));

      const matchesStatus =
        statusFilter === 'all' || g.rsvpStatus === statusFilter;

      const matchesCategory =
        categoryFilter === 'all' || guestCategory === normalizeText(categoryFilter);

      return matchesSearch && matchesStatus && matchesCategory;
    });

    if (sortOrder === 'desc') {
      return matched.sort((a, b) => b.originalIndex - a.originalIndex);
    } else {
      return matched.sort((a, b) => a.originalIndex - b.originalIndex);
    }
  }, [guests, searchTerm, statusFilter, categoryFilter, sortOrder]);

  // Dynamic status counts for current filter selection
  const filterStats = useMemo(() => {
    const totalRows = filteredGuests.length;
    const yesRows = filteredGuests.filter(g => g.rsvpStatus === 'yes').length;
    const yesGuestsCount = filteredGuests.reduce((acc, g) => acc + (g.rsvpStatus === 'yes' ? g.guestsCount : 0), 0);
    const noRows = filteredGuests.filter(g => g.rsvpStatus === 'no').length;
    const pendingRows = filteredGuests.filter(g => g.rsvpStatus === 'pending').length;
    
    const isFiltered = statusFilter !== 'all' || categoryFilter !== 'all' || searchTerm.trim() !== '';

    return { totalRows, yesRows, yesGuestsCount, noRows, pendingRows, isFiltered };
  }, [filteredGuests, statusFilter, categoryFilter, searchTerm]);

  // Actions
  const handleSaveEdit = async (updatedGuest: Guest) => {
    const originalGuests = [...guests];
    try {
      setGuests(prev => prev.map(g => g.id === updatedGuest.id ? updatedGuest : g));
      setEditingGuest(null);
      await updateGuest(updatedGuest);
    } catch (error) {
      console.error('Failed to save guest changes:', error);
      setGuests(originalGuests);
      alert('אירעה שגיאה בשמירת השינויים.');
    }
  };

  const handleAddGuest = async (newGuest: Guest) => {
    try {
      setIsLoading(true);
      await addGuest(newGuest);
      const data = await fetchGuests();
      setGuests(data);
      setIsAddingGuest(false);
    } catch (error) {
      console.error('Failed to add guest:', error);
      alert('אירעה שגיאה בהוספת האורח.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateCategory = async (guest: Guest, newCategory: string) => {
    if ((guest.category || '') === newCategory) return;

    const originalGuests = [...guests];

    const updatedGuest: Guest = {
      ...guest,
      category: newCategory,
    };

    try {
      setUpdatingCategoryId(guest.id);

      setGuests(prev =>
        prev.map(g => g.id === guest.id ? updatedGuest : g)
      );

      await updateGuest(updatedGuest);
    } catch (error) {
      console.error('Failed to update category:', error);
      setGuests(originalGuests);
      alert('אירעה שגיאה בעדכון הקטגוריה.');
    } finally {
      setUpdatingCategoryId(null);
    }
  };

  if (!isUnlocked) {
    return (
      <AdminPasswordGate
        onUnlock={() => {
          sessionStorage.setItem('admin_unlocked', 'true');
          setIsUnlocked(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-wedding-beige p-4 md:p-8 font-sans text-right" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif text-gray-900 flex items-center gap-3">
              <Heart className="text-wedding-gold fill-wedding-gold w-8 h-8" />
              ניהול אורחים - ידידיה ושילת
            </h1>
            <p className="text-gray-500 mt-1">לוח בקרה לניהול רשימת המוזמנים הכללית</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={async () => {
                try {
                  setIsLoading(true);
                  const data = await fetchGuests();
                  setGuests(data);
                } catch (error) {
                  console.error('Sync failed:', error);
                } finally {
                  setIsLoading(false);
                }
              }}
              className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-all shadow-sm flex items-center gap-2"
            >
              <Clock className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              סנכרון נתונים
            </button>
            <button 
              onClick={() => setIsAddingGuest(true)}
              className="px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-all shadow-md flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              הוספת אורח ידנית
            </button>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <SummaryCard title="סה״כ מוזמנים" value={summary.total} icon={<Users className="text-blue-500" />} color="bg-blue-50" />
          <SummaryCard title="אישרו הגעה" value={summary.yes} icon={<CheckCircle2 className="text-green-500" />} color="bg-green-50" />
          <SummaryCard title="לא מגיעים" value={summary.no} icon={<XCircle className="text-red-500" />} color="bg-red-50" />
          <SummaryCard title="טרם ענו" value={summary.pending} icon={<Clock className="text-orange-500" />} color="bg-orange-50" />
          <SummaryCard title="סה״כ אורחים" value={summary.totalAttendees} icon={<UserCheck className="text-wedding-gold" />} color="bg-wedding-gold/10" />
        </div>

        {/* Filters & Search */}
        <div className="glass-card p-6 rounded-2xl space-y-6 shadow-sm border border-white/50">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input 
                type="text" 
                placeholder="חיפוש לפי שם או טלפון..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 rounded-xl border border-gray-100 focus:ring-2 focus:ring-wedding-gold/20 focus:border-wedding-gold outline-none transition-all"
              />
            </div>
            
            <div className="flex items-center gap-4 w-full md:w-auto">
              <span className="text-sm font-medium text-gray-500 whitespace-nowrap">סנן לפי קטגוריה:</span>
              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-4 py-2 rounded-xl border border-gray-100 bg-white focus:ring-2 focus:ring-wedding-gold/20 outline-none"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat === 'all' ? 'הכל' : cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
              <FilterButton active={statusFilter === 'all'} onClick={() => setStatusFilter('all')} label="כל הסטטוסים" />
              <FilterButton active={statusFilter === 'yes'} onClick={() => setStatusFilter('yes')} label="מגיעים" />
              <FilterButton active={statusFilter === 'no'} onClick={() => setStatusFilter('no')} label="לא מגיעים" />
              <FilterButton active={statusFilter === 'pending'} onClick={() => setStatusFilter('pending')} label="טרם ענו" />
            </div>

            <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-xl border border-gray-100/50 w-fit self-end md:self-auto">
              <span className="text-xs font-medium text-gray-500 px-2">סדר הרשמה:</span>
              <button
                onClick={() => setSortOrder('desc')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  sortOrder === 'desc'
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-100/60'
                }`}
              >
                <ArrowDown className="w-3.5 h-3.5" />
                חדש לישן (מלמעלה למטה)
              </button>
              <button
                onClick={() => setSortOrder('asc')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  sortOrder === 'asc'
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-100/60'
                }`}
              >
                <ArrowUp className="w-3.5 h-3.5" />
                ישן לחדש (מלמטה למעלה)
              </button>
            </div>
          </div>

          {/* Dynamic Filter Results Summary */}
          {filterStats.isFiltered && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-gray-100/70 pt-4 select-none"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-gray-50/70 p-3.5 rounded-xl border border-gray-100/50">
                <div className="flex flex-wrap items-center gap-2 text-sm text-gray-700">
                  <span className="text-xs font-bold text-wedding-gold bg-wedding-gold/10 px-2.5 py-1 rounded-lg">
                    תוצאות הסינון הפעיל:
                  </span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>
                      נמצאו <strong className="font-bold text-gray-950 font-serif text-base">{filterStats.totalRows}</strong> משפחות / הזמנות
                    </span>
                    <span className="text-gray-300">|</span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      מתוכן מגיעים: <strong className="font-bold text-green-700 font-serif text-lg">{filterStats.yesGuestsCount}</strong> אורחים ({filterStats.yesRows} הזמנות)
                    </span>
                    {filterStats.noRows > 0 && (
                      <>
                        <span className="text-gray-300">|</span>
                        <span className="flex items-center gap-1.5">
                          <span className="inline-block w-2 h-2 rounded-full bg-red-400" />
                          מתוכן לא מגיעים: <strong className="font-bold text-red-600 font-serif text-base">{filterStats.noRows}</strong>
                        </span>
                      </>
                    )}
                    {filterStats.pendingRows > 0 && (
                      <>
                        <span className="text-gray-300">|</span>
                        <span className="flex items-center gap-1.5">
                          <span className="inline-block w-2 h-2 rounded-full bg-orange-400" />
                          מתוכן טרם ענו: <strong className="font-bold text-orange-600 font-serif text-base">{filterStats.pendingRows}</strong>
                        </span>
                      </>
                    )}
                  </div>
                </div>
                {(categoryFilter !== 'all' || statusFilter !== 'all' || searchTerm.trim() !== '') && (
                  <button 
                    onClick={() => {
                      setCategoryFilter('all');
                      setStatusFilter('all');
                      setSearchTerm('');
                    }}
                    className="text-xs text-wedding-gold hover:text-gray-950 underline transition-all self-start md:self-auto font-medium"
                  >
                    איפוס סינונים ×
                  </button>
                )}
              </div>
            </motion.div>
          )}

        </div>

        {/* Table Section */}
        <div className="glass-card rounded-2xl shadow-xl border border-white/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-sm font-medium text-gray-500">שם האורח</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-500">קטגוריה</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-500">סטטוס</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-500">אורחים</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-500">מידע נוסף</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-500 text-left">פעולות</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                <AnimatePresence mode="popLayout">
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <Loader2 className="w-10 h-10 text-wedding-gold animate-spin" />
                          <p className="text-gray-500 font-medium">טוען נתונים מהשיטס...</p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredGuests.length > 0 ? (
                    filteredGuests.map((guest) => (
                      <motion.tr 
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        key={guest.id} 
                        className="hover:bg-gray-50/30 transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{guest.name}</div>
                          {guest.phone && (
                            <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                              <Phone className="w-3 h-3" /> {guest.phone}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={guest.category || ''}
                            disabled={updatingCategoryId === guest.id}
                            onChange={(e) => handleUpdateCategory(guest, e.target.value)}
                            className="text-xs bg-gray-100 px-2 py-1 rounded-md text-gray-700 border border-gray-200 outline-none focus:ring-2 focus:ring-wedding-gold/20 disabled:opacity-50"
                          >
                            <option value="">ללא</option>
                            {CATEGORY_OPTIONS.map(category => (
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={guest.rsvpStatus} />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1 text-gray-700 font-serif text-lg">
                            <Users className="w-4 h-4 text-gray-400" />
                            {guest.guestsCount}
                          </div>
                        </td>
                        <td className="px-6 py-4 max-w-xs">
                          {guest.dietary ? (
                            <div className="flex items-center gap-1 text-xs text-wedding-green bg-wedding-green/10 px-2 py-1 rounded-full w-fit">
                              <Utensils className="w-3 h-3" />
                              {guest.dietary}
                            </div>
                          ) : (
                            <span className="text-gray-300 text-xs">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-left">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => setEditingGuest(guest)}
                              className="p-2 text-gray-400 hover:text-wedding-gold hover:bg-wedding-gold/10 rounded-lg transition-all"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-20 text-center">
                        <div className="max-w-xs mx-auto space-y-4">
                          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                            <Search className="text-gray-300 w-8 h-8" />
                          </div>
                          <h3 className="text-lg font-medium text-gray-800">לא נמצאו נתונים</h3>
                          <p className="text-gray-500 text-sm">ברגע שאנשים ימלאו את השם שלהם בטופס, הם יופיעו כאן באופן אוטומטי.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingGuest && (
          <EditGuestModal 
            guest={editingGuest} 
            onClose={() => setEditingGuest(null)} 
            onSave={handleSaveEdit} 
          />
        )}
      </AnimatePresence>

      {/* Add Modal */}
      <AnimatePresence>
        {isAddingGuest && (
          <AddGuestModal 
            onClose={() => setIsAddingGuest(false)} 
            onSave={handleAddGuest} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Sub-components as defined in the snippet...
function SummaryCard({ title, value, icon, color }: { title: string, value: number, icon: React.ReactNode, color: string }) {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className={`glass-card p-5 rounded-2xl shadow-sm border border-white/50 flex flex-col gap-3 ${color}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-gray-500 text-sm font-medium">{title}</span>
        <div className="p-2 bg-white rounded-xl shadow-sm">
          {icon}
        </div>
      </div>
      <div className="text-3xl font-serif text-gray-900">{value}</div>
    </motion.div>
  );
}

function FilterButton({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
        active 
          ? 'bg-wedding-gold text-white shadow-md' 
          : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
      }`}
    >
      {label}
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const configs = {
    yes: { label: 'מגיע', color: 'bg-green-100 text-green-700 border-green-200' },
    no: { label: 'לא מגיע', color: 'bg-red-100 text-red-700 border-red-200' },
    pending: { label: 'טרם ענה', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  };
  const config = configs[status as keyof typeof configs] || configs.pending;
  
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${config.color}`}>
      {config.label}
    </span>
  );
}

// Add/Edit Modals
function AddGuestModal({ onClose, onSave }: { onClose: () => void, onSave: (g: Guest) => Promise<void> }) {
  const [formData, setFormData] = useState<Guest>({
    id: '', name: '', phone: '', token: '', rsvpStatus: 'yes', guestsCount: 1, 
    dietary: '', category: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      alert('נא להזין שם מלא');
      return;
    }
    setIsSubmitting(true);
    try {
      await onSave({
        ...formData, 
        id: 'manual_' + Date.now(),
        token: 'manual_' + Date.now()
      });
    } catch (error) {
      console.error('Error in handleSave:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-y-auto max-h-[90vh] border border-white/50 p-8 space-y-6">
        <h2 className="text-2xl font-serif text-gray-900 border-b border-gray-50 pb-4">הוספת אורח חדש</h2>
        
        <div className="space-y-4">
          <Input label="שם מלא *" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <Input label="טלפון" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
          
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 px-1">קטגוריה</label>
            <select
              className="w-full p-3 border border-gray-100 rounded-xl bg-gray-50 outline-none focus:ring-2 focus:ring-wedding-gold/20"
              value={formData.category || ''}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="">ללא</option>
              {CATEGORY_OPTIONS.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 px-1">סטטוס הגעה</label>
            <select 
              disabled={isSubmitting}
              className="w-full p-3 border border-gray-100 rounded-xl bg-gray-50 outline-none focus:ring-2 focus:ring-wedding-gold/20 disabled:opacity-50" 
              value={formData.rsvpStatus} 
              onChange={e => setFormData({...formData, rsvpStatus: e.target.value as any})}
            >
              <option value="yes">מגיע (דיפולט)</option>
              <option value="no">לא מגיע</option>
              <option value="pending">טרם ענה</option>
            </select>
          </div>

          <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
            <span className="text-sm font-medium text-gray-500">מספר אורחים:</span>
            <div className="flex items-center gap-4">
              <button disabled={isSubmitting} onClick={() => setFormData(p => ({...p, guestsCount: Math.max(1, p.guestsCount - 1)}))} className="w-8 h-8 rounded-lg bg-white shadow-sm border border-gray-100 disabled:opacity-50">-</button>
              <span className="font-serif text-lg">{formData.guestsCount}</span>
              <button disabled={isSubmitting} onClick={() => setFormData(p => ({...p, guestsCount: p.guestsCount + 1}))} className="w-8 h-8 rounded-lg bg-white shadow-sm border border-gray-100 disabled:opacity-50">+</button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button disabled={isSubmitting} onClick={onClose} className="px-4 py-2 text-gray-500 font-medium disabled:opacity-50">ביטול</button>
          <button 
            disabled={isSubmitting} 
            onClick={handleSave} 
            className={`bg-gray-900 text-white px-8 py-2 rounded-xl shadow-lg hover:bg-gray-800 transition-all flex items-center gap-2 min-w-[140px] justify-center ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                מעבד בקשה...
              </>
            ) : (
              'הוספת אורח'
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function EditGuestModal({ guest, onClose, onSave }: { guest: Guest, onClose: () => void, onSave: (g: Guest) => void }) {
  const [formData, setFormData] = useState<Guest>({ ...guest });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-y-auto max-h-[90vh] border border-white/50 p-8 space-y-6">
        <h2 className="text-2xl font-serif text-gray-900 border-b border-gray-50 pb-4">עריכת פרטי אורח</h2>
        
        <div className="space-y-4">
          <Input label="שם מלא" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <Input label="טלפון" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
          
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 px-1">קטגוריה</label>
            <select
              className="w-full p-3 border border-gray-100 rounded-xl bg-gray-50 outline-none focus:ring-2 focus:ring-wedding-gold/20"
              value={formData.category || ''}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="">ללא</option>
              {CATEGORY_OPTIONS.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 px-1">סטטוס הגעה</label>
            <select className="w-full p-3 border border-gray-100 rounded-xl bg-gray-50 outline-none focus:ring-2 focus:ring-wedding-gold/20" value={formData.rsvpStatus} onChange={e => setFormData({...formData, rsvpStatus: e.target.value as any})}>
              <option value="yes">מגיע</option>
              <option value="no">לא מגיע</option>
              <option value="pending">טרם ענה</option>
            </select>
          </div>

          <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
            <span className="text-sm font-medium text-gray-500">מספר אורחים:</span>
            <div className="flex items-center gap-4">
              <button onClick={() => setFormData(p => ({...p, guestsCount: Math.max(0, p.guestsCount - 1)}))} className="w-8 h-8 rounded-lg bg-white shadow-sm">-</button>
              <span className="font-serif text-lg">{formData.guestsCount}</span>
              <button onClick={() => setFormData(p => ({...p, guestsCount: p.guestsCount + 1}))} className="w-8 h-8 rounded-lg bg-white shadow-sm">+</button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 px-1">הערות נוספות</label>
            <textarea className="w-full p-3 border border-gray-100 rounded-xl bg-gray-50 outline-none focus:ring-2 focus:ring-wedding-gold/20 resize-none h-20" value={formData.dietary} onChange={e => setFormData({...formData, dietary: e.target.value})} />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} className="px-4 py-2 text-gray-500 font-medium">ביטול</button>
          <button onClick={() => onSave(formData)} className="bg-gray-900 text-white px-8 py-2 rounded-xl shadow-lg hover:bg-gray-800 transition-all">שמירת שינויים</button>
        </div>
      </motion.div>
    </div>
  );
}

function Input({ label, value, onChange, placeholder }: { label: string, value: string, onChange: (e: any) => void, placeholder?: string }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-gray-400 px-1">{label}</label>
      <input 
        className="w-full p-3 border border-gray-100 rounded-xl bg-gray-50 outline-none focus:ring-2 focus:ring-wedding-gold/20 transition-all" 
        value={value} 
        onChange={onChange} 
        placeholder={placeholder}
      />
    </div>
  );
}

function AdminPasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const ADMIN_PASSWORD = '1234';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (password === ADMIN_PASSWORD) {
      setError('');
      onUnlock();
    } else {
      setError('סיסמה לא נכונה');
      setPassword('');
    }
  };

  return (
    <div
      className="min-h-screen bg-wedding-beige flex items-center justify-center p-4 font-sans"
      dir="rtl"
    >
      <div className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-white/50 p-8 text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-serif text-gray-900">
            כניסה לאזור ניהול
          </h1>

          <p className="text-gray-500 text-sm">
            יש להזין סיסמה כדי לצפות בנתוני האורחים
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError('');
            }}
            placeholder="הכניסי סיסמה"
            className="w-full p-3 border border-gray-100 rounded-xl bg-gray-50 outline-none focus:ring-2 focus:ring-wedding-gold/20 text-center"
            autoFocus
          />

          {error && (
            <p className="text-red-500 text-sm font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-gray-900 text-white py-3 rounded-xl shadow-lg hover:bg-gray-800 transition-all font-medium"
          >
            כניסה
          </button>
        </form>
      </div>
    </div>
  );
}
