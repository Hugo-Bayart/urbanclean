import { useState, useEffect, useRef } from 'react';
import { useChat } from '@/store/chat';
import { Send } from 'lucide-react';
import { Button } from '@/components/Button';
import { cn } from '@/lib/cn';
import type { Order } from '@/types';

interface ConversationProps {
  order: Order;
  role: 'client' | 'provider';
}

/**
 * Composant de chat réutilisable pour client et prestataire
 * Affiche les messages et permet d'envoyer de nouveaux messages
 */
export function Conversation({ order, role }: ConversationProps) {
  const { getMessages, addMessage } = useChat();
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const messages = getMessages(order.conversationId);

  // Auto-scroll vers le bas quand de nouveaux messages arrivent
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    
    addMessage({
      conversationId: order.conversationId,
      senderRole: role,
      text: inputText.trim(),
    });
    
    setInputText('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col">
      {/* Liste des messages */}
      <div className="py-4 space-y-4 min-h-[400px]">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            Aucun message pour le moment
          </div>
        ) : (
          messages.map((msg) => {
            const isOwnMessage = msg.senderRole === role;
            const isSystem = msg.senderRole === 'system';
            const timestamp = new Date(msg.createdAt).toLocaleTimeString('fr-FR', { 
              hour: '2-digit', 
              minute: '2-digit' 
            });

            if (isSystem) {
              return (
                <div key={msg.id} className="flex justify-center">
                  <div className="bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-2 text-sm text-gray-400 text-center max-w-[80%]">
                    <div className="whitespace-pre-line">{msg.text}</div>
                    <div className="text-xs text-gray-600 mt-1">{timestamp}</div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={cn(
                  'flex',
                  isOwnMessage ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    'rounded-2xl px-4 py-2 max-w-[75%]',
                    isOwnMessage
                      ? 'bg-accent text-white rounded-br-sm'
                      : 'bg-[#1a1a1a] text-white rounded-bl-sm'
                  )}
                >
                  <div className="whitespace-pre-line break-words">{msg.text}</div>
                  <div className={cn(
                    'text-xs mt-1',
                    isOwnMessage ? 'text-white/70' : 'text-gray-500'
                  )}>
                    {timestamp}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input en bas (sticky) */}
      <div className="sticky bottom-0 border-t border-white/10 py-4 bg-black/95 backdrop-blur-lg">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Écrivez un message..."
            className="flex-1 h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-4 focus:border-accent focus:outline-none"
          />
          <Button
            variant="primary"
            onClick={handleSend}
            disabled={!inputText.trim()}
            className="h-11 w-11 !p-0"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
