import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { chatAPI } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { Send, ArrowLeft, Loader2, User } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function ConversationPage() {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [otherUser, setOtherUser] = useState<any>(null);
  const messagesEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!conversationId) return;

    // Загружаем сообщения + определяем собеседника из списка диалогов
    Promise.all([
      chatAPI.getMessages(conversationId),
      chatAPI.getConversations(),
    ])
      .then(([msgRes, convRes]) => {
        setMessages(msgRes.data);
        // Находим текущий диалог и достаём собеседника
        const conv = convRes.data.find((c: any) => c.id === conversationId);
        if (conv) {
          setOtherUser(conv.otherUser);
        } else if (msgRes.data.length > 0) {
          // Fallback — берём из первого сообщения
          const firstMsg = msgRes.data[0];
          const sender = firstMsg.sender;
          if (sender && sender.id !== user?.id) {
            setOtherUser(sender);
          }
        }
        setTimeout(() => messagesEnd.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [conversationId, user?.id]);

  const handleSend = async () => {
    if (!newMessage.trim() || !conversationId) return;
    setSending(true);
    try {
      const res = await chatAPI.sendMessage(conversationId, newMessage);
      setMessages((prev) => [...prev, res.data]);
      setNewMessage('');
      setTimeout(() => messagesEnd.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch {
      // silence
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] lg:h-[calc(100vh-48px)]">
      {/* Header с инфой о собеседнике */}
      <div className="flex items-center gap-3 pb-4 border-b border-dark-700/50">
        <Link to="/chat" className="text-dark-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>

        {otherUser ? (
          <Link to={`/profile/${otherUser.username}`} className="flex items-center gap-3 group">
            {otherUser.avatar ? (
              <img src={otherUser.avatar} alt="" className="w-9 h-9 avatar" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 font-bold text-sm">
                {otherUser.displayName?.[0]}
              </div>
            )}
            <div>
              <h2 className="font-semibold text-white group-hover:text-primary-500 transition-colors text-sm">
                {otherUser.displayName}
              </h2>
              <p className="text-xs text-dark-400">@{otherUser.username}</p>
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-dark-700 flex items-center justify-center">
              <User className="w-4 h-4 text-dark-400" />
            </div>
            <h2 className="font-semibold text-white text-sm">Чат</h2>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-3">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 text-primary-500 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-dark-500 text-sm">
              {otherUser
                ? `Напишите первое сообщение для ${otherUser.displayName}!`
                : 'Начните переписку'
              }
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender?.id === user?.id || msg.senderId === user?.id;
            return (
              <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                {/* Аватар собеседника слева */}
                {!isMine && (
                  <div className="flex-shrink-0 mr-2 self-end">
                    {otherUser?.avatar ? (
                      <img src={otherUser.avatar} alt="" className="w-7 h-7 avatar" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-dark-700 flex items-center justify-center text-dark-400 text-[10px] font-bold">
                        {otherUser?.displayName?.[0] || '?'}
                      </div>
                    )}
                  </div>
                )}
                <div className={`max-w-[75%]`}>
                  <div
                    className={`px-4 py-2.5 rounded-2xl ${
                      isMine
                        ? 'bg-primary-500 text-white rounded-tr-sm'
                        : 'bg-dark-800 text-dark-200 rounded-tl-sm'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                  </div>
                  <p className={`text-[10px] mt-1 ${isMine ? 'text-right' : 'text-left'} text-dark-500`}>
                    {format(new Date(msg.createdAt), 'HH:mm', { locale: ru })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEnd} />
      </div>

      {/* Input */}
      <div className="flex gap-2 pt-3 border-t border-dark-700/50">
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          className="input flex-1"
          placeholder={otherUser ? `Сообщение для ${otherUser.displayName}...` : 'Написать сообщение...'}
        />
        <button
          onClick={handleSend}
          disabled={!newMessage.trim() || sending}
          className="btn-primary px-4"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
