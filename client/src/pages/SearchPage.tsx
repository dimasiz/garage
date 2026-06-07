import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { searchAPI } from '../api';
import PostCard from '../components/PostCard';
import { Search, User, FileText, Wrench, ShoppingBag, Loader2, SlidersHorizontal } from 'lucide-react';

export default function SearchPage() {
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ make: '', tuningType: '', minHp: '', maxHp: '' });

  useEffect(() => {
    const tag = (location.state as { exploreTag?: string } | null)?.exploreTag;
    if (!tag || tag.length < 2) return;
    setQuery(tag);
    setLoading(true);
    searchAPI
      .search(tag, undefined)
      .then((res) => setResults(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [location.key, location.state]);

  const handleSearch = async (q?: string) => {
    const searchQuery = q || query;
    if (searchQuery.length < 2) return;
    setLoading(true);
    try {
      const res = await searchAPI.search(searchQuery, activeTab === 'all' ? undefined : activeTab);
      setResults(res.data);
    } catch {
      // silence
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'all', label: 'Все', icon: Search },
    { id: 'users', label: 'Люди', icon: User },
    { id: 'posts', label: 'Посты', icon: FileText },
    { id: 'projects', label: 'Проекты', icon: Wrench },
    { id: 'market', label: 'Рынок', icon: ShoppingBag },
  ];

  return (
    <div className="space-y-6">
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          className="input pl-12 pr-20"
          placeholder="Поиск по автомобилям, людям, проектам..."
          autoFocus
        />
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="absolute right-12 top-1/2 -translate-y-1/2 p-1.5 text-dark-400 hover:text-primary-500"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleSearch()}
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary-500 hover:bg-primary-600 text-white p-2 rounded-lg"
        >
          <Search className="w-4 h-4" />
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="card p-4 grid grid-cols-2 gap-3">
          <input
            value={filters.make}
            onChange={(e) => setFilters({ ...filters, make: e.target.value })}
            className="input text-sm"
            placeholder="Марка (BMW, Toyota...)"
          />
          <input
            value={filters.tuningType}
            onChange={(e) => setFilters({ ...filters, tuningType: e.target.value })}
            className="input text-sm"
            placeholder="Тип тюнинга"
          />
          <input
            value={filters.minHp}
            onChange={(e) => setFilters({ ...filters, minHp: e.target.value })}
            className="input text-sm"
            placeholder="Мин. л.с."
            type="number"
          />
          <input
            value={filters.maxHp}
            onChange={(e) => setFilters({ ...filters, maxHp: e.target.value })}
            className="input text-sm"
            placeholder="Макс. л.с."
            type="number"
          />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); if (query) handleSearch(); }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id ? 'bg-primary-500 text-white' : 'bg-dark-800 text-dark-400 hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        </div>
      ) : results ? (
        <div className="space-y-8">
          {/* Users */}
          {results.users?.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Пользователи</h3>
              <div className="space-y-2">
                {results.users.map((u: any) => (
                  <Link key={u.id} to={`/profile/${u.username}`} className="card p-3 flex items-center gap-3 hover:border-primary-500/30 transition-colors">
                    {u.avatar ? (
                      <img src={u.avatar} alt="" className="w-12 h-12 avatar" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 font-bold">
                        {u.displayName[0]}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-white">{u.displayName}</p>
                      <p className="text-sm text-dark-400">@{u.username}</p>
                      {u.bio && <p className="text-xs text-dark-500 mt-0.5 line-clamp-1">{u.bio}</p>}
                    </div>
                    <div className="ml-auto text-right text-xs text-dark-500">
                      <p>{u._count?.followers} подписчиков</p>
                      <p>{u._count?.posts} постов</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Posts */}
          {results.posts?.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Посты</h3>
              <div className="grid grid-cols-3 gap-1.5">
                {results.posts.map((post: any) => (
                  <PostCard key={post.id} post={post} compact />
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {results.projects?.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Проекты</h3>
              <div className="space-y-2">
                {results.projects.map((p: any) => (
                  <Link key={p.id} to={`/project/${p.id}`} className="card p-3 block hover:border-primary-500/30 transition-colors">
                    <h4 className="font-semibold text-white">{p.title}</h4>
                    <p className="text-sm text-dark-400 line-clamp-1">{p.description}</p>
                    <p className="text-xs text-dark-500 mt-1">@{p.user.username} · {p._count.posts} постов</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Listings */}
          {results.listings?.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Рынок</h3>
              <div className="space-y-2">
                {results.listings.map((l: any) => (
                  <Link key={l.id} to={`/market/${l.id}`} className="card p-3 block hover:border-primary-500/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-white">{l.title}</h4>
                      <span className="text-primary-500 font-bold">{l.price.toLocaleString()} BYN</span>
                    </div>
                    <p className="text-sm text-dark-400 line-clamp-1">{l.description}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {!results.users?.length && !results.posts?.length && !results.projects?.length && !results.listings?.length && (
            <div className="text-center py-12 text-dark-500">
              Ничего не найдено по запросу «{query}»
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12 text-dark-500">
          Введите запрос для поиска
        </div>
      )}
    </div>
  );
}
