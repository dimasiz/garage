import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Search, PlusSquare, MessageCircle, User, Bell, Car,
  ShoppingBag, Calendar, Trophy, Wrench, LogOut, Menu, X, Database
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenu, setMobileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', icon: Home, label: 'Лента' },
    { to: '/explore', icon: Search, label: 'Обзор' },
    { to: '/create', icon: PlusSquare, label: 'Создать' },
    { to: '/projects', icon: Wrench, label: 'Проекты' },
    { to: '/market', icon: ShoppingBag, label: 'Рынок' },
    { to: '/events', icon: Calendar, label: 'Встречи' },
    { to: '/chat', icon: MessageCircle, label: 'Чат' },
    { to: '/notifications', icon: Bell, label: 'Уведомления' },
    { to: '/achievements', icon: Trophy, label: 'Достижения' },
    ...(user?.isAdmin ? [{ to: '/admin' as const, icon: Database, label: 'Админ-панель' }] : []),
  ];

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 fixed h-screen bg-dark-900/80 backdrop-blur-xl border-r border-dark-700/50 z-50">
        {/* Logo */}
        <div className="p-6 border-b border-dark-700/50">
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Car className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-heading text-xl text-white">Гараж</h1>
              <p className="text-[10px] text-dark-400 uppercase tracking-wider">Auto Social</p>
            </div>
          </NavLink>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-primary-500/10 text-primary-500 border border-primary-500/20'
                    : 'text-dark-300 hover:text-white hover:bg-dark-800'
                }`
              }
            >
              <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-medium text-sm">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Section */}
        {user && (
          <div className="p-4 border-t border-dark-700/50">
            <NavLink
              to={`/profile/${user.username}`}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-dark-800 transition-colors"
            >
              {user.avatar ? (
                <img src={user.avatar} alt="" className="w-10 h-10 avatar" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary-500" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user.displayName}</p>
                <p className="text-xs text-dark-400 truncate">@{user.username}</p>
              </div>
            </NavLink>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-2.5 mt-2 text-dark-400 hover:text-primary-500 rounded-xl hover:bg-dark-800 transition-colors text-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>Выйти</span>
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-dark-900/90 backdrop-blur-xl border-b border-dark-700/50 z-50 flex items-center justify-between px-4">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center">
            <Car className="w-5 h-5 text-white" />
          </div>
          <span className="font-heading text-lg">Гараж</span>
        </NavLink>
        <div className="flex items-center gap-2">
          <NavLink to="/notifications" className="p-2 text-dark-300 hover:text-white">
            <Bell className="w-5 h-5" />
          </NavLink>
          <NavLink to="/chat" className="p-2 text-dark-300 hover:text-white">
            <MessageCircle className="w-5 h-5" />
          </NavLink>
          <button onClick={() => setMobileMenu(!mobileMenu)} className="p-2 text-dark-300 hover:text-white">
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenu && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileMenu(false)} />
          <div className="absolute right-0 top-14 bottom-0 w-72 bg-dark-900 border-l border-dark-700/50 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenu(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                    isActive ? 'bg-primary-500/10 text-primary-500' : 'text-dark-300 hover:text-white hover:bg-dark-800'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </NavLink>
            ))}
            {user && (
              <div className="pt-4 mt-4 border-t border-dark-700/50">
                <NavLink
                  to={`/profile/${user.username}`}
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-dark-300 hover:text-white hover:bg-dark-800"
                >
                  <User className="w-5 h-5" />
                  <span className="text-sm font-medium">Профиль</span>
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-dark-400 hover:text-primary-500 hover:bg-dark-800 transition-colors text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Выйти</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-dark-900/90 backdrop-blur-xl border-t border-dark-700/50 z-50 flex items-center justify-around px-2">
        {[
          { to: '/', icon: Home },
          { to: '/explore', icon: Search },
          { to: '/create', icon: PlusSquare },
          { to: '/market', icon: ShoppingBag },
          { to: user ? `/profile/${user.username}` : '/login', icon: User },
        ].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `p-3 rounded-xl transition-colors ${isActive ? 'text-primary-500' : 'text-dark-400 hover:text-white'}`
            }
          >
            <item.icon className="w-6 h-6" />
          </NavLink>
        ))}
      </nav>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 pb-16 lg:pb-0">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
