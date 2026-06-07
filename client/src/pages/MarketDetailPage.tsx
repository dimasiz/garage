import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { marketAPI, chatAPI } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, MapPin, MessageCircle, Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MarketDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    marketAPI.getOne(id)
      .then((res) => setListing(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleMessage = async () => {
    if (!listing) return;
    try {
      const res = await chatAPI.createConversation(listing.user.id);
      navigate(`/chat/${res.data.id}`);
    } catch {
      toast.error('Ошибка');
    }
  };

  const handleMarkSold = async () => {
    if (!id) return;
    try {
      await marketAPI.markSold(id);
      setListing((prev: any) => ({ ...prev, isSold: true }));
      toast.success('Отмечено как проданное');
    } catch {
      toast.error('Ошибка');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>;
  if (!listing) return <div className="card p-12 text-center text-dark-400">Объявление не найдено</div>;

  const photos = listing.photos ? JSON.parse(listing.photos) : [];
  const isOwner = user?.id === listing.user.id;

  return (
    <div className="space-y-4 sm:space-y-6">
      <Link to="/market" className="inline-flex items-center gap-2 text-dark-400 hover:text-white transition-colors text-sm sm:text-base">
        <ArrowLeft className="w-4 h-4" /> К рынку
      </Link>

      <div className="card overflow-hidden">
        {photos.length > 0 && (
          <div className="flex overflow-x-auto gap-0 sm:gap-1 scrollbar-hide snap-x snap-mandatory touch-pan-x">
            {photos.map((photo: string, i: number) => (
              <img
                key={i}
                src={photo}
                alt=""
                className="h-52 sm:h-64 w-full min-w-full sm:min-w-[240px] sm:w-auto object-cover flex-shrink-0 snap-center sm:snap-none"
              />
            ))}
          </div>
        )}

        <div className="p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-white break-words">{listing.title}</h1>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-2">
                <span className={`badge ${listing.condition === 'new' ? 'bg-green-500/10 text-green-500' : 'bg-dark-600 text-dark-300'}`}>
                  {listing.condition === 'new' ? 'Новое' : 'Б/У'}
                </span>
                {listing.make && <span className="badge bg-primary-500/10 text-primary-500">{listing.make} {listing.carModel}</span>}
                {listing.isSold && <span className="badge bg-dark-600 text-dark-400">Продано</span>}
              </div>
            </div>
            <div className="sm:text-right shrink-0">
              <p className="text-2xl sm:text-3xl font-bold text-primary-500">{listing.price.toLocaleString()} BYN</p>
            </div>
          </div>

          {listing.description && (
            <p className="text-dark-200 mt-4 leading-relaxed whitespace-pre-wrap">{listing.description}</p>
          )}

          {listing.location && (
            <p className="flex items-center gap-2 text-dark-400 mt-3">
              <MapPin className="w-4 h-4" /> {listing.location}
            </p>
          )}

          {/* Seller */}
          <div className="mt-6 p-3 sm:p-4 bg-dark-800 rounded-xl flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Link to={`/profile/${listing.user.username}`} className="shrink-0">
                {listing.user.avatar ? (
                  <img src={listing.user.avatar} alt="" className="w-12 h-12 avatar" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 text-lg font-bold">
                    {listing.user.displayName[0]}
                  </div>
                )}
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/profile/${listing.user.username}`} className="font-semibold text-white hover:text-primary-500 block truncate">
                  {listing.user.displayName}
                </Link>
                <p className="text-sm text-dark-400 truncate">@{listing.user.username}</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto sm:shrink-0">
              {!isOwner && (
                <button onClick={handleMessage} className="btn-primary flex items-center justify-center gap-2 text-sm w-full sm:w-auto">
                  <MessageCircle className="w-4 h-4" /> Написать
                </button>
              )}
              {isOwner && !listing.isSold && (
                <button onClick={handleMarkSold} className="btn-accent flex items-center justify-center gap-2 text-sm w-full sm:w-auto">
                  <CheckCircle className="w-4 h-4" /> Продано
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
