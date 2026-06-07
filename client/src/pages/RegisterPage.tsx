import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', username: '', displayName: '', birthDate: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.username || !form.displayName || !form.password) {
      toast.error('Заполните все поля');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Пароли не совпадают');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Пароль должен быть не менее 6 символов');
      return;
    }
    setLoading(true);
    try {
      await register({
        email: form.email,
        username: form.username,
        displayName: form.displayName,
        birthDate: form.birthDate || undefined,
        password: form.password,
      });
      toast.success('Аккаунт создан!');
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Ошибка при регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-dark-950 bg-carbon">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-500 mb-4">
            <Car className="w-9 h-9 text-white" />
          </div>
          <h1 className="font-heading text-3xl text-white">Гараж</h1>
          <p className="text-dark-400 mt-1">Создайте аккаунт</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Имя</label>
              <input name="displayName" value={form.displayName} onChange={handleChange} className="input" placeholder="Алексей Дрифтер" />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Username</label>
              <input name="username" value={form.username} onChange={handleChange} className="input" placeholder="alex_drift" />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="input" placeholder="alex@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Дата рождения</label>
              <input
                name="birthDate"
                type="date"
                value={form.birthDate}
                onChange={handleChange}
                className="input"
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Пароль</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} className="input" placeholder="Минимум 6 символов" />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Подтвердите пароль</label>
              <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} className="input" placeholder="Повторите пароль" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Регистрация...
                </span>
              ) : 'Зарегистрироваться'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-dark-400 text-sm">
              Уже есть аккаунт?{' '}
              <Link to="/login" className="text-primary-500 hover:text-primary-400 font-medium">Войти</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
