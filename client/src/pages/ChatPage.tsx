import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { chatAPI, searchAPI } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { MessageCircle, Loader2, Search, X, UserPlus } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function ChatPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Поиск пользователей
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatAPI.getConversations()
      .then((res) => setConversations(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Поиск по мере ввода (debounce 400ms)
  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await searchAPI.search(searchQuery.trim(), 'users');
        // Исключаем себя из результатов
        const filtered = (res.data.users || []).filter((u: any) => u.id !== user?.id);
        setSearchResults(filtered);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchQuery, user?.id]);

  // Начать чат с пользователем
  const startChat = async (userId: string) => {
    try {
      const res = await chatAPI.createConversation(userId);
      navigate(`/chat/${res.data.id}`);
    } catch {
      toast.error('Не удалось создать чат');
    }
  };

  const openSearch = () => {
    setShowSearch(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const closeSearch = () => {
    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Заголовок + кнопка нового чата */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Сообщения</h1>
        <button
          onClick={openSearch}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <UserPlus className="w-4 h-4" /> Новый чат
        </button>
      </div>

      {/* Поиск пользователей */}
      {showSearch && (
        <div className="card p-4 space-y-3 slide-up">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
              <input
                ref={inputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-10 pr-4 text-sm"
                placeholder="Введите ник или имя пользователя..."
              />
            </div>
            <button
              onClick={closeSearch}
              className="p-2.5 text-dark-400 hover:text-white rounded-xl hover:bg-dark-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Результаты поиска */}
          {searching && (
            <div className="flex justify-center py-4">
              <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
            </div>
          )}

          {!searching && searchQuery.length >= 2 && searchResults.length === 0 && (
            <p className="text-center text-dark-500 text-sm py-4">
              Пользователь не найден
            </p>
          )}

          {searchResults.length > 0 && (
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {searchResults.map((u) => (
                <button
                  key={u.id}
                  onClick={() => startChat(u.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-dark-800 transition-colors text-left"
                >
                  {u.avatar ? (
                    <img src={u.avatar} alt="" className="w-10 h-10 avatar" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 font-bold">
                      {u.displayName[0]}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white text-sm truncate">{u.displayName}</p>
                    <p className="text-xs text-dark-400 truncate">@{u.username}</p>
                  </div>
                  <span className="text-xs text-primary-500 font-medium flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" /> Написать
                  </span>
                </button>
              ))}
            </div>
          )}

          {searchQuery.length < 2 && searchQuery.length > 0 && (
            <p className="text-center text-dark-500 text-xs py-2">Минимум 2 символа</p>
          )}
        </div>
      )}

      {/* Список чатов */}
      {conversations.length === 0 && !showSearch ? (
        <div className="card p-12 text-center">
          <MessageCircle className="w-16 h-16 text-dark-600 mx-auto mb-4" />
          <p className="text-dark-400 text-lg">Нет сообщений</p>
          <p className="text-dark-500 text-sm mt-2">
            Нажмите «Новый чат» чтобы найти пользователя и начать переписку
          </p>
          <button
            onClick={openSearch}
            className="btn-primary mt-4 inline-flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" /> Найти собеседника
          </button>
        </div>
      ) : (
        <div className="space-y-1">
          {conversations.map((conv) => (
            <Link
              key={conv.id}
              to={`/chat/${conv.id}`}
              className="card p-4 flex items-center gap-3 hover:border-primary-500/30 transition-colors"
            >
              {conv.otherUser.avatar ? (
                <img src={conv.otherUser.avatar} alt="" className="w-12 h-12 avatar" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 font-bold text-lg">
                  {conv.otherUser.displayName[0]}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-white truncate">{conv.otherUser.displayName}</p>
                  <span className="text-xs text-dark-500 flex-shrink-0 ml-2">
                    {formatDistanceToNow(new Date(conv.updatedAt), { addSuffix: true, locale: ru })}
                  </span>
                </div>
                <p className="text-xs text-dark-500">@{conv.otherUser.username}</p>
                {conv.lastMessage && (
                  <p className="text-sm text-dark-400 truncate mt-0.5">
                    {conv.lastMessage.content || conv.lastMessage}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
