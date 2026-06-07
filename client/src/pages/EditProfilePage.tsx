import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersAPI } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { Camera, Save, ArrowLeft, Car, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EditProfilePage() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    displayName: user?.displayName || '',
    bio: user?.bio || '',
    city: user?.city || '',
    birthDate: user?.birthDate ? String(user.birthDate).slice(0, 10) : '',
  });
  const [carForm, setCarForm] = useState({ make: '', model: '', year: '', engineType: '', horsepower: '', description: '' });
  const [showAddCar, setShowAddCar] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await usersAPI.updateProfile(form);
      updateUser(res.data);
      toast.success('Профиль обновлён');
      navigate(`/profile/${user?.username}`);
    } catch {
      toast.error('Ошибка при сохранении');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      const res = await usersAPI.uploadAvatar(formData);
      updateUser({ avatar: res.data.avatar });
      toast.success('Аватар обновлён');
    } catch {
      toast.error('Ошибка при загрузке');
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('cover', file);
    try {
      const res = await usersAPI.uploadCover(formData);
      updateUser({ cover: res.data.cover } as any);
      toast.success('Обложка обновлена');
    } catch {
      toast.error('Ошибка при загрузке');
    }
  };

  const handleAddCar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!carForm.make || !carForm.model || !carForm.year || !carForm.engineType) {
      toast.error('Заполните основные поля');
      return;
    }
    try {
      const formData = new FormData();
      Object.entries(carForm).forEach(([k, v]) => { if (v) formData.append(k, v); });
      await usersAPI.addCar(formData);
      toast.success('Автомобиль добавлен');
      setShowAddCar(false);
      setCarForm({ make: '', model: '', year: '', engineType: '', horsepower: '', description: '' });
    } catch {
      toast.error('Ошибка');
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-dark-400 hover:text-white">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold text-white">Настройки профиля</h1>
      </div>

      {/* Avatar & Cover */}
      <div className="card overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-primary-500/20 via-dark-800 to-accent-500/20 relative">
          {user?.cover && <img src={user.cover} alt="" className="w-full h-full object-cover" />}
          <button
            onClick={() => coverRef.current?.click()}
            className="absolute bottom-2 right-2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-lg transition-colors"
          >
            <Camera className="w-4 h-4" />
          </button>
          <input ref={coverRef} type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
        </div>
        <div className="px-6 pb-4 -mt-10">
          <div className="relative inline-block">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="w-20 h-20 avatar border-4 border-dark-900" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-primary-500/20 border-4 border-dark-900 flex items-center justify-center text-primary-500 text-2xl font-bold">
                {user?.displayName?.[0]}
              </div>
            )}
            <button
              onClick={() => avatarRef.current?.click()}
              className="absolute bottom-0 right-0 bg-primary-500 hover:bg-primary-600 text-white p-1.5 rounded-full transition-colors"
            >
              <Camera className="w-3 h-3" />
            </button>
            <input ref={avatarRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </div>
        </div>
      </div>

      {/* Profile form */}
      <div className="card p-6 space-y-4">
        <div>
          <label className="text-sm font-medium text-dark-300 mb-1.5 block">Имя</label>
          <input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} className="input" />
        </div>
        <div>
          <label className="text-sm font-medium text-dark-300 mb-1.5 block">О себе</label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="input resize-none"
            rows={3}
            placeholder="BMW E46 330i, свап M54B30, чип Stage 2"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-dark-300 mb-1.5 block">Город</label>
          <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input" placeholder="Москва" />
        </div>
        <div>
          <label className="text-sm font-medium text-dark-300 mb-1.5 block">Дата рождения</label>
          <input
            type="date"
            value={form.birthDate}
            onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
            max={new Date().toISOString().split('T')[0]}
            className="input"
          />
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary w-full flex items-center justify-center gap-2">
          <Save className="w-4 h-4" /> {saving ? 'Сохранение...' : 'Сохранить'}
        </button>
      </div>

      {/* Add car */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="flex items-center gap-2 font-semibold text-white">
            <Car className="w-5 h-5 text-primary-500" /> Мой гараж
          </h3>
          <button onClick={() => setShowAddCar(!showAddCar)} className="text-sm text-primary-500 hover:text-primary-400 flex items-center gap-1">
            <Plus className="w-4 h-4" /> Добавить авто
          </button>
        </div>

        {showAddCar && (
          <form onSubmit={handleAddCar} className="space-y-3 p-4 bg-dark-800 rounded-xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={carForm.make} onChange={(e) => setCarForm({ ...carForm, make: e.target.value })} className="input text-sm" placeholder="Марка (BMW)" />
              <input value={carForm.model} onChange={(e) => setCarForm({ ...carForm, model: e.target.value })} className="input text-sm" placeholder="Модель (E46 330i)" />
              <input value={carForm.year} onChange={(e) => setCarForm({ ...carForm, year: e.target.value })} className="input text-sm" type="number" placeholder="Год" />
              <input value={carForm.engineType} onChange={(e) => setCarForm({ ...carForm, engineType: e.target.value })} className="input text-sm" placeholder="Тип двигателя" />
              <input value={carForm.horsepower} onChange={(e) => setCarForm({ ...carForm, horsepower: e.target.value })} className="input text-sm" type="number" placeholder="Мощность (л.с.)" />
            </div>
            <textarea value={carForm.description} onChange={(e) => setCarForm({ ...carForm, description: e.target.value })} className="input text-sm resize-none" rows={2} placeholder="Описание модификаций..." />
            <button type="submit" className="btn-accent text-sm">Добавить</button>
          </form>
        )}
      </div>
    </div>
  );
}
