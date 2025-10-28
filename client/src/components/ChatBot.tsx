import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Send, 
  MessageCircle, 
  Bot, 
  User, 
  Sparkles, 
  Heart, 
  X, 
  Minimize2,
  Maximize2
} from "lucide-react";

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

interface ChatBotProps {
  studentProfile: any;
  currentEmotion?: string;
  emotionConfidence?: number;
  onClose?: () => void;
  isOpen?: boolean;
}

export default function ChatBot({ 
  studentProfile, 
  currentEmotion, 
  emotionConfidence,
  onClose,
  isOpen = false 
}: ChatBotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Initialize with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage = getWelcomeMessage(currentEmotion);
      setMessages([{
        role: 'assistant',
        content: welcomeMessage.content,
        timestamp: new Date(),
        suggestions: welcomeMessage.suggestions
      }]);
    }
  }, [isOpen, messages.length, currentEmotion]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, isMinimized]);

  const chatMutation = useMutation({
    mutationFn: async (messageData: { 
      message: string; 
      emotion?: string; 
      confidence?: number; 
      conversationHistory: Array<{ role: 'user' | 'assistant'; content: string; timestamp?: Date }>;
    }) => {
      const response = await apiRequest("POST", "/api/chat/support", messageData);
      return response;
    },
    onSuccess: (data: any) => {
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.response || "Lo siento, no pude procesar tu mensaje.",
        timestamp: new Date(),
        suggestions: data.suggestions || []
      };
      setMessages(prev => [...prev, assistantMessage]);
    },
    onError: (error: any) => {
      console.error("Chat error:", error);
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: "Disculpa, tuve un problema técnico. ¿Podrías repetir tu mensaje? 😊",
        timestamp: new Date(),
        suggestions: [
          "Repite tu mensaje",
          "¿Cómo te sientes ahora?",
          "¿En qué puedo ayudarte?"
        ]
      };
      setMessages(prev => [...prev, errorMessage]);
      toast({
        title: "Error de conexión",
        description: "Hubo un problema al procesar tu mensaje. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = async () => {
    if (!input.trim() || chatMutation.isPending) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    
    const messageData = {
      message: input.trim(),
      emotion: currentEmotion,
      confidence: emotionConfidence,
      conversationHistory: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp
      }))
    };

    setInput("");
    chatMutation.mutate(messageData);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getWelcomeMessage = (emotion?: string) => {
    const baseWelcome = "¡Hola! Soy Emi, tu asistente de apoyo emocional 😊";
    
    if (!emotion) {
      return {
        content: `${baseWelcome} Estoy aquí para escucharte y ayudarte con lo que necesites. ¿Cómo te sientes hoy?`,
        suggestions: [
          "¿Cómo te sientes hoy?",
          "Quiero contarte sobre mi día",
          "¿Puedes ayudarme a relajarme?"
        ]
      };
    }

    const emotionMessages: Record<string, { content: string; suggestions: string[] }> = {
      happy: {
        content: `${baseWelcome} Veo que te sientes feliz, ¡qué maravilloso! Me encanta ver que estás radiante. ¿Quieres contarme qué te ha hecho sentir tan bien?`,
        suggestions: [
          "¿Qué me ha hecho sentir tan bien?",
          "¿Cómo puedo mantener esta alegría?",
          "Quiero compartir mi felicidad"
        ]
      },
      sad: {
        content: `${baseWelcome} Noto que tal vez te sientes un poco triste. Está bien sentirse así a veces, todos pasamos por momentos difíciles. ¿Te gustaría contarme qué está pasando?`,
        suggestions: [
          "Me siento triste hoy",
          "¿Qué me puede ayudar?",
          "Quiero hablar sobre mis sentimientos"
        ]
      },
      angry: {
        content: `${baseWelcome} Parece que podrías estar sintiendo algo de frustración o enojo. Es normal sentirse así, y estoy aquí para ayudarte a procesarlo. ¿Quieres compartir qué te ha molestado?`,
        suggestions: [
          "Estoy molesto por algo",
          "¿Cómo puedo calmarme?",
          "Ayúdame a manejar mi enojo"
        ]
      },
      fear: {
        content: `${baseWelcome} Siento que podrías estar preocupado o nervioso por algo. Es valiente hablar sobre nuestros miedos. ¿Te sientes cómodo compartiendo qué te inquieta?`,
        suggestions: [
          "Tengo miedo de algo",
          "Me siento ansioso",
          "¿Cómo puedo sentirme más seguro?"
        ]
      },
      neutral: {
        content: `${baseWelcome} Te veo tranquilo y centrado hoy, eso es genial. A veces estar en equilibrio es lo mejor que podemos sentir. ¿Hay algo en particular en lo que estés pensando?`,
        suggestions: [
          "¿Cómo ha estado mi día?",
          "Quiero mantener este equilibrio",
          "¿En qué puedes ayudarme?"
        ]
      },
      surprised: {
        content: `${baseWelcome} ¡Parece que algo te ha sorprendido! Las sorpresas pueden ser emocionantes o a veces un poco abrumadoras. ¿Te gustaría contarme qué ha pasado?`,
        suggestions: [
          "Algo me sorprendió hoy",
          "¿Cómo proceso esta sorpresa?",
          "Quiero contarte lo que pasó"
        ]
      }
    };

    return emotionMessages[emotion] || emotionMessages.neutral;
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojiMap: Record<string, string> = {
      happy: "😊",
      sad: "😢", 
      angry: "😠",
      fear: "😰",
      surprised: "😮",
      disgust: "🤢",
      neutral: "😐"
    };
    return emojiMap[emotion] || "😊";
  };

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end justify-center sm:items-center" data-testid="chatbot-overlay">
      <div className={`bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-md transition-all duration-300 ${
        isMinimized ? 'h-16' : 'h-[80vh] sm:h-[600px]'
      } flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700`}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Avatar className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600">
                <AvatarFallback className="bg-transparent text-white">
                  <Bot className="w-5 h-5" />
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center">
                Emi
                <Sparkles className="w-4 h-4 ml-1 text-indigo-500" />
              </h3>
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                Asistente Emocional
              </div>
            </div>
          </div>

          {/* Emotion Context */}
          {currentEmotion && (
            <Badge variant="secondary" className="hidden sm:flex items-center space-x-1" data-testid="emotion-badge">
              <span>{getEmotionEmoji(currentEmotion)}</span>
              <span className="capitalize">{currentEmotion}</span>
            </Badge>
          )}

          {/* Controls */}
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(!isMinimized)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              data-testid="button-minimize"
            >
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              data-testid="button-close"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* Messages Area */}
            <ScrollArea className="flex-1 p-4" data-testid="chat-messages">
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex items-start space-x-3 ${
                      message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                    }`}
                    data-testid={`message-${message.role}-${index}`}
                  >
                    <Avatar className={`w-8 h-8 flex-shrink-0 ${
                      message.role === 'user' 
                        ? 'bg-gradient-to-br from-blue-500 to-cyan-500' 
                        : 'bg-gradient-to-br from-indigo-500 to-purple-600'
                    }`}>
                      <AvatarFallback className="bg-transparent text-white text-xs">
                        {message.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                      </AvatarFallback>
                    </Avatar>

                    <div className={`flex-1 max-w-[80%] ${
                      message.role === 'user' ? 'text-right' : ''
                    }`}>
                      <div
                        className={`inline-block px-4 py-2 rounded-2xl text-sm ${
                          message.role === 'user'
                            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-tr-sm'
                            : 'bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-white rounded-tl-sm'
                        }`}
                      >
                        {message.content}
                      </div>
                      
                      <div className={`text-xs text-gray-500 dark:text-gray-400 mt-1 ${
                        message.role === 'user' ? 'text-right' : ''
                      }`}>
                        {formatTime(message.timestamp)}
                      </div>

                      {/* Suggestions */}
                      {message.suggestions && message.role === 'assistant' && (
                        <div className="mt-2 space-y-1">
                          {message.suggestions.map((suggestion, suggestionIndex) => (
                            <Button
                              key={suggestionIndex}
                              variant="outline"
                              size="sm"
                              onClick={() => handleSuggestionClick(suggestion)}
                              className="mr-2 mb-1 text-xs h-8 rounded-full hover:bg-indigo-50 hover:border-indigo-300 dark:hover:bg-indigo-900/30"
                              data-testid={`suggestion-${suggestionIndex}`}
                            >
                              {suggestion}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Loading indicator */}
                {chatMutation.isPending && (
                  <div className="flex items-start space-x-3" data-testid="loading-message">
                    <Avatar className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600">
                      <AvatarFallback className="bg-transparent text-white">
                        <Bot className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="bg-gray-100 dark:bg-slate-800 rounded-2xl rounded-tl-sm p-4 max-w-[80%]">
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900">
              <div className="flex items-end space-x-2">
                <div className="flex-1">
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Escribe tu mensaje..."
                    disabled={chatMutation.isPending}
                    className="rounded-2xl border-gray-300 dark:border-gray-600 focus:border-indigo-500 focus:ring-indigo-500"
                    data-testid="input-message"
                  />
                </div>
                <Button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || chatMutation.isPending}
                  size="sm"
                  className="rounded-2xl px-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                  data-testid="button-send"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="mt-2 text-center">
                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center">
                  <Heart className="w-3 h-3 mr-1 text-pink-500" />
                  Powered by AI para tu bienestar emocional
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}