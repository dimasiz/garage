import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Image, Video, X, Upload, MapPin, Car, Zap, Wrench } from 'lucide-react';
import { postsAPI } from '../api';
import toast from 'react-hot-toast';

const CAR_MAKES = [
  'BMW', 'Mercedes-Benz', 'Audi', 'Volkswagen', 'Toyota', 'Honda', 'Nissan',
  'Subaru', 'Mitsubishi', 'Mazda', 'Ford', 'Chevrolet', 'Porsche', 'Ferrari',
  'Lamborghini', 'Lada', 'Hyundai', 'Kia', 'Lexus', 'Infiniti',
];

const TUNING_TYPES = [
  { value: 'chip', label: 'Чип-тюнинг', icon: '⚡' },
  { value: 'turbo', label: 'Турбо', icon: '💨' },
  { value: 'suspension', label: 'Подвеска', icon: '🔧' },
  { value: 'exterior', label: 'Экстерьер', icon: '🎨' },
  { value: 'interior', label: 'Салон', icon: '🪑' },
  { value: 'audio', label: 'Аудио', icon: '🔊' },
  { value: 'engine', label: 'Двигатель', icon: '🔥' },
];

const ENGINE_TYPES = ['Бензин', 'Дизель', 'Бензин Турбо', 'Дизель Турбо', 'Гибрид', 'Электро', 'Роторный'];

export default function CreatePostPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<'photo' | 'video'>('photo');
  const [form, setForm] = useState({
    content: '',
    videoUrl: '',
    location: '',
    make: '',
    carModel: '',
    year: '',
    engineType: '',
    horsepower: '',
    tuningType: '',
  });
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 10) {
      toast.error('Максимум 10 изображений');
      return;
    }
    setImages((prev) => [...prev, ...files]);
    const newPreviews = files.map((f) => URL.createObjectURL(f));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    setVideoFile(file);
    setVideoPreview(URL.createObjectURL(file));
  };

  const removeVideo = () => {
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    setVideoFile(null);
    setVideoPreview('');
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.content && images.length === 0 && !form.videoUrl && !videoFile) {
      toast.error('Добавьте контент к посту');
      return;
    }
    if (type === 'video' && !form.videoUrl && !videoFile) {
      toast.error('Добавьте ссылку или файл видео');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('type', type);
      Object.entries(form).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });
      images.forEach((img) => formData.append('images', img));
      if (videoFile) formData.append('video', videoFile);

      await postsAPI.create(formData);
      toast.success('Пост опубликован! 🚀');
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Ошибка при публикации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-white">Создать пост</h1>

      {/* Type selector */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setType('photo')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all ${
            type === 'photo'
              ? 'bg-primary-500 text-white'
              : 'bg-dark-800 text-dark-400 hover:text-white border border-dark-600'
          }`}
        >
          <Image className="w-5 h-5" /> Фото
        </button>
        <button
          onClick={() => setType('video')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all ${
            type === 'video'
              ? 'bg-primary-500 text-white'
              : 'bg-dark-800 text-dark-400 hover:text-white border border-dark-600'
          }`}
        >
          <Video className="w-5 h-5" /> Видео
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image upload */}
        {type === 'photo' && (
          <div className="card p-4">
            <label className="text-sm font-medium text-dark-300 mb-3 block">Фотографии (до 10)</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {previews.map((src, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-dark-800">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-primary-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {images.length < 10 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-dark-600 hover:border-primary-500 flex flex-col items-center justify-center text-dark-400 hover:text-primary-500 transition-colors"
                >
                  <Upload className="w-6 h-6 mb-1" />
                  <span className="text-xs">Загрузить</span>
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              className="hidden"
            />
          </div>
        )}

        {/* Video URL */}
        {type === 'video' && (
          <div className="card p-4">
            <label className="text-sm font-medium text-dark-300 mb-1.5 block">Ссылка на видео (mp4/webm или YouTube)</label>
            <input
              name="videoUrl"
              value={form.videoUrl}
              onChange={handleChange}
              className="input"
              placeholder="https://example.com/video.mp4"
            />
            <p className="text-xs text-dark-500 mt-2">Или загрузите файл напрямую</p>
            {videoPreview ? (
              <div className="mt-3 relative rounded-xl overflow-hidden bg-dark-900">
                <video src={videoPreview} controls className="w-full max-h-80" />
                <button
                  type="button"
                  onClick={removeVideo}
                  className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-primary-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="mt-3 w-full py-3 rounded-xl border-2 border-dashed border-dark-600 hover:border-primary-500 flex items-center justify-center gap-2 text-dark-400 hover:text-primary-500 transition-colors"
              >
                <Video className="w-5 h-5" /> Загрузить видео
              </button>
            )}
            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/x-msvideo"
              onChange={handleVideoSelect}
              className="hidden"
            />
          </div>
        )}

        {/* Content */}
        <div className="card p-4">
          <label className="text-sm font-medium text-dark-300 mb-1.5 block">Описание</label>
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            rows={4}
            maxLength={2000}
            className="input resize-none"
            placeholder="Расскажите о своём авто, тюнинге или опыте..."
          />
          <p className="text-xs text-dark-500 mt-1 text-right">{form.content.length}/2000</p>
        </div>

        {/* Car tags */}
        <div className="card p-4 space-y-4">
          <h3 className="flex items-center gap-2 font-semibold text-white">
            <Car className="w-5 h-5 text-primary-500" /> Тех. данные
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-dark-400 mb-1 block">Марка</label>
              <select name="make" value={form.make} onChange={handleChange} className="input text-sm">
                <option value="">Выберите марку</option>
                {CAR_MAKES.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-400 mb-1 block">Модель</label>
              <input name="carModel" value={form.carModel} onChange={handleChange} className="input text-sm" placeholder="E46 330i" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-400 mb-1 block">Год</label>
              <input name="year" type="number" value={form.year} onChange={handleChange} className="input text-sm" placeholder="2002" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-400 mb-1 block">Тип двигателя</label>
              <select name="engineType" value={form.engineType} onChange={handleChange} className="input text-sm">
                <option value="">Выберите</option>
                {ENGINE_TYPES.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-medium text-dark-400 mb-1">
              <Zap className="w-3 h-3" /> Мощность (л.с.)
            </label>
            <input name="horsepower" type="number" value={form.horsepower} onChange={handleChange} className="input text-sm" placeholder="310" />
          </div>
        </div>

        {/* Tuning type */}
        <div className="card p-4">
          <h3 className="flex items-center gap-2 font-semibold text-white mb-3">
            <Wrench className="w-5 h-5 text-accent-500" /> Тип тюнинга
          </h3>
          <div className="flex flex-wrap gap-2">
            {TUNING_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setForm({ ...form, tuningType: form.tuningType === t.value ? '' : t.value })}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  form.tuningType === t.value
                    ? 'bg-accent-500/20 text-accent-500 border border-accent-500/30'
                    : 'bg-dark-800 text-dark-400 border border-dark-600 hover:text-white'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Location */}
        <div className="card p-4">
          <label className="flex items-center gap-2 text-sm font-medium text-dark-300 mb-1.5">
            <MapPin className="w-4 h-4" /> Местоположение
          </label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            className="input"
            placeholder="Москва, Россия"
          />
        </div>

        {/* Submit */}
        <button type="submit" disabled={loading} className="btn-primary w-full text-lg py-3">
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Публикация...
            </span>
          ) : '🚀 Опубликовать'}
        </button>
      </form>
    </div>
  );
}
