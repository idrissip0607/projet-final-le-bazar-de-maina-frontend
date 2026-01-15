'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageCircle, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/lib/axios';

// Type pour un message
interface Message {
  role: 'user' | 'model';
  parts: string;
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', parts: 'Bonjour ! Je suis Maina, votre assistante virtuelle. Comment puis-je vous aider aujourd\'hui ? 😊' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll automatique vers le bas
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  // Envoyer un message
  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue(''); // Vider l'input tout de suite

    // Ajouter le message utilisateur
    const newMessages = [
      ...messages, 
      { role: 'user' as const, parts: userMessage }
    ];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Appel API backend
      const response = await api.post('/ai/chat', {
        message: userMessage,
        history: messages.map(m => ({ role: m.role, parts: m.parts })) // Envoi de l'historique
      });

      // Ajouter la réponse de l'IA
      if (response.data.success) {
        setMessages(prev => [
          ...prev,
          { role: 'model', parts: response.data.data.response }
        ]);
      }
    } catch (error) {
      console.error('Erreur chat:', error);
      setMessages(prev => [
        ...prev,
        { role: 'model', parts: "Désolée, j'ai eu un petit problème de connexion. Pouvez-vous répéter ? 😓" }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Bouton Flottant d'ouverture */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Button 
              onClick={() => setIsOpen(true)}
              className="h-14 w-14 rounded-full bg-amber-600 shadow-lg hover:bg-amber-700 transition-transform hover:scale-105"
            >
              <MessageCircle className="h-8 w-8 text-white" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fenêtre de Chat */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ y: 50, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 50, opacity: 0, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 flex h-[500px] w-[350px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:w-[380px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-amber-600 px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold leading-tight">Maina</h3>
                  <p className="text-xs text-amber-100 flex items-center gap-1">
                    <span className="inline-block h-2 w-2 rounded-full bg-green-400"></span>
                    En ligne
                  </p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsOpen(false)}
                className="hover:bg-amber-700 text-white hover:text-white rounded-full h-8 w-8"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Zone de Messages */}
            <div className="flex-1 overflow-y-auto bg-gray-50 p-4">
              <div className="space-y-4">
                {messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex items-start gap-2.5 ${
                      msg.role === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      msg.role === 'user' ? 'bg-amber-100' : 'bg-amber-600'
                    }`}>
                      {msg.role === 'user' ? (
                        <User className="h-4 w-4 text-amber-700" />
                      ) : (
                        <Bot className="h-4 w-4 text-white" />
                      )}
                    </div>
                    
                    <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-amber-600 text-white rounded-tr-sm' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-sm'
                    }`}>
                      {msg.parts}
                    </div>
                  </div>
                ))}
                
                {/* Indicateur de frappe */}
                {isLoading && (
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-600">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-gray-100 bg-white px-3 py-3 shadow-sm">
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1] }} 
                        transition={{ repeat: Infinity, duration: 1 }} 
                        className="h-2 w-2 rounded-full bg-amber-400" 
                      />
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1] }} 
                        transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} 
                        className="h-2 w-2 rounded-full bg-amber-400" 
                      />
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1] }} 
                        transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} 
                        className="h-2 w-2 rounded-full bg-amber-400" 
                      />
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Zone */}
            <div className="bg-white p-3 border-t border-gray-100">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Posez votre question..."
                  className="bg-gray-50 border-gray-200 focus-visible:ring-amber-500"
                  disabled={isLoading}
                />
                <Button 
                  type="submit" 
                  disabled={!inputValue.trim() || isLoading}
                  className="bg-amber-600 hover:bg-amber-700 shrink-0 px-3"
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
