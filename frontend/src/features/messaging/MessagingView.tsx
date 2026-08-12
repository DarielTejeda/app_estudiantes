import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';
import { Conversation, Message } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Skeleton } from '../../components/ui/Skeleton';
import { Mail, Send, User as UserIcon } from 'lucide-react';

export const MessagingView: React.FC = () => {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/messaging/conversations/');
      const list = res.data.results || res.data;
      setConversations(list);
      if (list.length > 0 && !selectedConv) {
        setSelectedConv(list[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedConv) {
      apiClient.get(`/messaging/conversations/${selectedConv.id}/messages/`).then((res) => {
        setMessages(res.data.results || res.data);
      });
    }
  }, [selectedConv]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConv || !messageText.trim()) return;

    try {
      await apiClient.post('/messaging/messages/', {
        conversation: selectedConv.id,
        content: messageText,
      });
      setMessageText('');
      const res = await apiClient.get(`/messaging/conversations/${selectedConv.id}/messages/`);
      setMessages(res.data.results || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Skeleton variant="card" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">Mensajería Interna</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Chat privado entre estudiante y docente en tiempo real.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Left: Conversations List */}
        <Card padding="none" className="overflow-y-auto flex flex-col">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 font-bold text-sm">
            Bandeja de Entrada
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
            {conversations.map((conv) => {
              const otherUser = conv.participants.find((p) => p.id !== user?.id) || conv.participants[0];
              const isSelected = selectedConv?.id === conv.id;

              return (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConv(conv)}
                  className={`p-4 cursor-pointer transition-colors flex items-center space-x-3 ${
                    isSelected ? 'bg-brand-50/40 dark:bg-brand-950/20' : 'hover:bg-slate-50 dark:hover:bg-navy-950/40'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center shrink-0">
                    {otherUser?.first_name?.[0] || 'U'}
                  </div>
                  <div className="truncate flex-1">
                    <p className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">{otherUser?.full_name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{conv.last_message?.content || 'Sin mensajes'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Right: Messages Thread */}
        <Card padding="none" className="lg:col-span-2 flex flex-col h-full overflow-hidden">
          {selectedConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                  Conversación Privada
                </span>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50 dark:bg-navy-950/20">
                {messages.map((msg) => {
                  const isMe = msg.sender?.id === user?.id;

                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-xs sm:max-w-md p-3 rounded-2xl text-xs space-y-1 ${
                          isMe
                            ? 'bg-brand-600 text-white rounded-br-none'
                            : 'bg-white dark:bg-navy-800 text-slate-900 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700 shadow-sm'
                        }`}
                      >
                        <p className="font-bold">{msg.sender?.full_name}</p>
                        <p>{msg.content}</p>
                        <span className={`text-[9px] block text-right ${isMe ? 'text-brand-200' : 'text-slate-400'}`}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Input Box */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Escribe un mensaje privado..."
                  className="flex-1 px-4 py-2 bg-white dark:bg-navy-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
                <Button type="submit" variant="primary" size="sm" leftIcon={<Send className="w-4 h-4" />}>
                  Enviar
                </Button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
              Selecciona una conversación para abrir el chat.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
