import React, { useEffect, useState, useCallback } from 'react';
import { postsAPI } from '../api';
import PostCard from '../components/PostCard';
import { Flame, Clock, Loader2 } from 'lucide-react';

export default function FeedPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');

  const loadPosts = useCallback(async (p: number, reset = false) => {
    try {
      const res = await postsAPI.getFeed(p, sort);
      if (reset) {
        setPosts(res.data.posts);
      } else {
        setPosts((prev) => [...prev, ...res.data.posts]);
      }
      setHasMore(res.data.hasMore);
    } catch {
      // If feed fails (no follows), load explore
      try {
        const res = await postsAPI.getExplore(p);
        if (reset) {
          setPosts(res.data.posts);
        } else {
          setPosts((prev) => [...prev, ...res.data.posts]);
        }
        setHasMore(res.data.hasMore);
      } catch {
        // silence
      }
    } finally {
      setLoading(false);
    }
  }, [sort]);

  useEffect(() => {
    setLoading(true);
    setPage(1);
    loadPosts(1, true);
  }, [sort, loadPosts]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    loadPosts(next);
  };

  // Infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 500
      ) {
        if (hasMore && !loading) {
          loadMore();
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loading, page]);

  return (
    <div className="space-y-6">
      <div className="card p-4 border-dark-600/80 bg-dark-800/50">
        <p className="text-sm text-dark-300 leading-relaxed">
          Лента показывает посты людей, на которых вы подписаны, и ваши собственные публикации. Нет
          подписок — подгружаем интересное из общего обзора. Переключайте сортировку: сначала новые или
          сначала популярные.
        </p>
      </div>
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-white">Лента</h1>
        <div className="flex w-full sm:w-auto items-center gap-1 bg-dark-800 rounded-xl p-1">
          <button
            onClick={() => setSort('latest')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              sort === 'latest' ? 'bg-primary-500 text-white' : 'text-dark-400 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" /> Новые
          </button>
          <button
            onClick={() => setSort('popular')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              sort === 'popular' ? 'bg-primary-500 text-white' : 'text-dark-400 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4" /> Популярные
          </button>
        </div>
      </div>

      {/* Posts */}
      {loading && posts.length === 0 ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        </div>
      ) : posts.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-dark-400 text-lg">Лента пуста</p>
          <p className="text-dark-500 text-sm mt-2">
            Подпишитесь на других автомобилистов, чтобы видеть их посты
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onUpdate={() => loadPosts(1, true)} />
          ))}
          {hasMore && (
            <div className="flex justify-center py-4">
              <Loader2 className="w-6 h-6 text-primary-500 animate-spin" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
