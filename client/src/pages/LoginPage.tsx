import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login: doLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!login || !password) {
      toast.error('Заполните все поля');
      return;
    }
    setLoading(true);
    try {
      await doLogin(login, password);
      toast.success('Добро пожаловать!');
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Ошибка при входе');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-dark-950 bg-carbon">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-500 mb-4">
            <Car className="w-9 h-9 text-white" />
          </div>
          <h1 className="font-heading text-3xl text-white">Гараж</h1>
          <p className="text-dark-400 mt-1">Социальная сеть для автомобилистов</p>
        </div>

        {/* Form */}
        <div className="card p-8">
          <h2 className="text-xl font-bold text-white mb-6 text-center">Вход в аккаунт</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Email или Username</label>
              <input
                type="text"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                className="input"
                placeholder="alex@garage.app"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Пароль</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Вход...
                </span>
              ) : 'Войти'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-dark-400 text-sm">
              Нет аккаунта?{' '}
              <Link to="/register" className="text-primary-500 hover:text-primary-400 font-medium">
                Зарегистрируйтесь
              </Link>
            </p>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-dark-800/50 border border-dark-700/50">
            <p className="text-xs text-dark-400 text-center">
              Демо: <span className="text-accent-500">alex@garage.app</span> / <span className="text-accent-500">password123</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
