import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { marketAPI } from '../api';
import { ShoppingBag, Plus, MapPin, Loader2 } from 'lucide-react';

const CATEGORIES = [
  { value: '', label: 'Все' },
  { value: 'engine', label: 'Двигатель' },
  { value: 'exhaust', label: 'Выхлоп' },
  { value: 'suspension', label: 'Подвеска' },
  { value: 'exterior', label: 'Экстерьер' },
  { value: 'interior', label: 'Салон' },
  { value: 'wheels', label: 'Диски/Шины' },
  { value: 'electronics', label: 'Электроника' },
  { value: 'other', label: 'Прочее' },
];

export default function MarketPage() {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', price: '', category: 'engine', condition: 'used', location: '', make: '', carModel: '' });
  const [creating, setCreating] = useState(false);

  const loadListings = (cat?: string) => {
    setLoading(true);
    const params: any = {};
    if (cat) params.category = cat;
    marketAPI.getAll(params)
      .then((res) => setListings(res.data.listings))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadListings(category); }, [category]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.price) return;
    setCreating(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) formData.append(k, v); });
      const res = await marketAPI.create(formData);
      setListings((prev) => [res.data, ...prev]);
      setShowCreate(false);
      setForm({ title: '', description: '', price: '', category: 'engine', condition: 'used', location: '', make: '', carModel: '' });
    } catch {
      // silence
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 -mx-1 sm:mx-0">
      <div className="card p-3 sm:p-4 border-dark-600/80 bg-dark-800/50">
        <p className="text-xs sm:text-sm text-dark-300 leading-relaxed">
          На рынке «Гараж» продают и покупают запчасти между энтузиастами: турбины, подвеску, диски,
          электронику и всё для тюнинга. Фильтруйте по категории и смотрите объявления рядом с вами.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 sm:w-7 sm:h-7 text-primary-500 shrink-0" /> Рынок
        </h1>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary w-full sm:w-auto justify-center flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Подать объявление
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <form onSubmit={handleCreate} className="card p-3 sm:p-4 space-y-3">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" placeholder="Название (Турбокит для BMW N54)" />
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input resize-none" rows={3} placeholder="Описание..." />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input text-sm" type="number" placeholder="Цена (BYN)" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input text-sm">
              {CATEGORIES.filter(c => c.value).map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} className="input text-sm">
              <option value="new">Новое</option>
              <option value="used">Б/У</option>
            </select>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input text-sm" placeholder="Город" />
            <input value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className="input text-sm" placeholder="Марка авто" />
            <input value={form.carModel} onChange={(e) => setForm({ ...form, carModel: e.target.value })} className="input text-sm" placeholder="Модель" />
          </div>
          <button type="submit" disabled={creating} className="btn-primary">{creating ? 'Публикация...' : 'Опубликовать'}</button>
        </form>
      )}

      {/* Category filter */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        {CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-center transition-colors active:scale-[0.98] ${
              category === cat.value ? 'bg-primary-500 text-white' : 'bg-dark-800 text-dark-400 hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Listings */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>
      ) : listings.length === 0 ? (
        <div className="card p-12 text-center">
          <ShoppingBag className="w-16 h-16 text-dark-600 mx-auto mb-4" />
          <p className="text-dark-400 text-lg">Объявлений пока нет</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4 sm:grid-cols-2">
          {listings.map((listing) => {
            const photos = listing.photos ? JSON.parse(listing.photos) : [];
            return (
              <Link
                key={listing.id}
                to={`/market/${listing.id}`}
                className="card overflow-hidden group hover:border-primary-500/30 transition-colors active:opacity-95"
              >
                <div className="h-36 sm:h-40 bg-dark-800 relative">
                  {photos[0] ? (
                    <img src={photos[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="w-10 h-10 text-dark-600" />
                    </div>
                  )}
                  <span className={`absolute top-2 right-2 badge ${
                    listing.condition === 'new' ? 'bg-green-500/90 text-white' : 'bg-dark-800/90 text-dark-300'
                  }`}>
                    {listing.condition === 'new' ? 'Новое' : 'Б/У'}
                  </span>
                </div>
                <div className="p-3 sm:p-4">
                  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                    <h3 className="font-semibold text-white group-hover:text-primary-500 transition-colors line-clamp-2 text-[15px] sm:text-base min-w-0">
                      {listing.title}
                    </h3>
                    <span className="text-primary-500 font-bold text-lg sm:text-base whitespace-nowrap shrink-0">
                      {listing.price.toLocaleString()} BYN
                    </span>
                  </div>
                  {listing.make && (
                    <span className="inline-block badge bg-dark-700 text-dark-300 mt-2 max-w-full truncate">{listing.make} {listing.carModel}</span>
                  )}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mt-3 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      {listing.user.avatar ? (
                        <img src={listing.user.avatar} alt="" className="w-5 h-5 avatar shrink-0" />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 text-[8px] font-bold shrink-0">
                          {listing.user.displayName[0]}
                        </div>
                      )}
                      <span className="text-xs text-dark-400 truncate">@{listing.user.username}</span>
                    </div>
                    {listing.location && (
                      <span className="flex items-center gap-1 text-xs text-dark-500 sm:max-w-[50%] sm:justify-end min-w-0">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{listing.location}</span>
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
