import OpenAI from "openai";

// Initialize OpenAI client
let openai: OpenAI | null = null;

const initializeOpenAI = () => {
  if (!process.env.OPENAI_API_KEY) {
    console.warn("OpenAI API key not found. AI-enhanced features will be disabled.");
    return null;
  }
  
  if (!openai) {
    openai = new OpenAI({ 
      apiKey: process.env.OPENAI_API_KEY 
    });
  }
  return openai;
};

// Enhanced emotion analysis with context
export async function enhanceEmotionAnalysis(
  emotion: string,
  confidence: number,
  studentAge: number,
  recentEmotions: Array<{ emotion: string; confidence: number; timestamp: Date }>
): Promise<{
  enhancedConfidence: number;
  analysis: string;
  needsAttention: boolean;
  recommendations: string[];
}> {
  const client = initializeOpenAI();
  if (!client) {
    return {
      enhancedConfidence: confidence,
      analysis: `Emoción detectada: ${emotion} con ${confidence}% de confianza`,
      needsAttention: ['sad', 'angry', 'fear', 'disgust'].includes(emotion) && confidence > 70,
      recommendations: getBasicRecommendations(emotion)
    };
  }

  try {
    const recentEmotionsContext = recentEmotions
      .slice(0, 5)
      .map(e => `${e.emotion} (${e.confidence}%)`)
      .join(', ');

    const response = await client.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `Eres un experto en análisis emocional para estudiantes. Analiza emociones con contexto educativo y proporciona recomendaciones apropiadas para la edad. Responde en JSON con este formato exacto:
          {
            "enhancedConfidence": number (0-100),
            "analysis": "string",
            "needsAttention": boolean,
            "recommendations": ["string1", "string2", "string3"]
          }`
        },
        {
          role: "user",
          content: `Analiza esta situación emocional:
          - Emoción actual: ${emotion}
          - Confianza original: ${confidence}%
          - Edad del estudiante: ${studentAge} años
          - Emociones recientes: ${recentEmotionsContext}
          
          Proporciona un análisis mejorado y determina si necesita atención especial.`
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      enhancedConfidence: Math.min(100, Math.max(0, result.enhancedConfidence || confidence)),
      analysis: result.analysis || `Emoción detectada: ${emotion}`,
      needsAttention: result.needsAttention || false,
      recommendations: result.recommendations || getBasicRecommendations(emotion)
    };
  } catch (error) {
    console.error('Error in AI emotion analysis:', error);
    return {
      enhancedConfidence: confidence,
      analysis: `Emoción detectada: ${emotion} con ${confidence}% de confianza`,
      needsAttention: ['sad', 'angry', 'fear', 'disgust'].includes(emotion) && confidence > 70,
      recommendations: getBasicRecommendations(emotion)
    };
  }
}

// Generate personalized recommendations
export async function generatePersonalizedRecommendations(
  emotion: string,
  studentAge: number,
  studentGrade: string,
  emotionHistory: Array<{ emotion: string; timestamp: Date }>
): Promise<{
  music: Array<{ title: string; artist: string; reason: string }>;
  messages: Array<{ message: string; category: string }>;
  exercises: Array<{ title: string; description: string; duration: string; difficulty: string }>;
}> {
  const client = initializeOpenAI();
  if (!client) {
    return getBasicRecommendationsStructured(emotion);
  }

  try {
    const emotionPattern = emotionHistory
      .slice(0, 10)
      .map(e => e.emotion)
      .join(', ');

    const response = await client.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `Eres un especialista en bienestar estudiantil que genera recomendaciones personalizadas. Crea contenido apropiado para la edad y culturalmente relevante para estudiantes hispanohablantes. Responde en JSON con este formato exacto:
          {
            "music": [{"title": "string", "artist": "string", "reason": "string"}],
            "messages": [{"message": "string", "category": "string"}],
            "exercises": [{"title": "string", "description": "string", "duration": "string", "difficulty": "string"}]
          }`
        },
        {
          role: "user",
          content: `Genera recomendaciones personalizadas para:
          - Emoción actual: ${emotion}
          - Edad: ${studentAge} años
          - Grado: ${studentGrade}
          - Patrón emocional reciente: ${emotionPattern}
          
          Incluye 3 canciones apropiadas, 3 mensajes motivacionales, y 3 ejercicios de bienestar.`
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      music: result.music || [],
      messages: result.messages || [],
      exercises: result.exercises || []
    };
  } catch (error) {
    console.error('Error generating AI recommendations:', error);
    return getBasicRecommendationsStructured(emotion);
  }
}

// Generate emotional support chat responses
export async function generateChatResponse({
  message,
  currentEmotion,
  confidence,
  studentAge,
  studentGrade,
  conversationHistory = [],
  recentEmotions = []
}: {
  message: string;
  currentEmotion?: string;
  confidence?: number;
  studentAge: number;
  studentGrade: string;
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string; timestamp?: Date }>;
  recentEmotions: Array<{ emotion: string; confidence: number; timestamp: Date }>;
}): Promise<{
  response: string;
  suggestions?: string[];
  exercises?: Array<{ title: string; description: string; duration: string }>;
}> {
  const client = initializeOpenAI();
  
  if (!client) {
    return {
      response: "Entiendo como te sientes. Aunque no puedo acceder a mi sistema de IA en este momento, quiero que sepas que estoy aquí para escucharte. ¿Hay algo específico que te gustaría compartir o en lo que te gustaría que te ayude?",
      suggestions: [
        "Háblame más sobre cómo te sientes",
        "¿Qué actividades te ayudan a sentirte mejor?",
        "¿Te gustaría hacer un ejercicio de respiración?"
      ]
    };
  }

  try {
    const emotionContext = currentEmotion 
      ? `Emoción detectada actualmente: ${currentEmotion} (${confidence}% confianza).`
      : "";
    
    const recentEmotionContext = recentEmotions.length > 0
      ? `Emociones recientes: ${recentEmotions.map(e => `${e.emotion} (${e.confidence}%)`).slice(0, 3).join(', ')}.`
      : "";

    // Build conversation context
    const conversationContext = conversationHistory.length > 0
      ? conversationHistory.slice(-6).map(msg => `${msg.role}: ${msg.content}`).join('\n')
      : "";

    const systemPrompt = `Eres un asistente de apoyo emocional especializado en ayudar a estudiantes. Tu nombre es "Emi" y eres empático, comprensivo y educativo.

CARACTERÍSTICAS:
- Respondes en español con un tono cálido y comprensivo
- Validas las emociones del estudiante sin juzgar
- Ofreces técnicas prácticas de bienestar emocional apropiadas para su edad
- Mantienes conversaciones naturales y fluidas
- Evitas dar consejos médicos o psicológicos profesionales
- Fomentas la expresión emocional saludable

CONTEXTO DEL ESTUDIANTE:
- Edad: ${studentAge} años
- Grado: ${studentGrade}
- ${emotionContext}
- ${recentEmotionContext}

DIRECTRICES:
- Mantén respuestas entre 50-150 palabras
- Haz preguntas de seguimiento cuando sea apropiado
- Sugiere ejercicios simples de bienestar cuando sea relevante
- Si detectas señales de crisis, recomienda buscar ayuda profesional
- Usa emojis ocasionalmente para transmitir calidez`;

    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...(conversationContext ? [{ role: "user" as const, content: `Contexto de conversación previa:\n${conversationContext}` }] : []),
      { role: "user" as const, content: message }
    ];

    const response = await client.chat.completions.create({
      model: "gpt-4o", // Using the newest available model (GPT-4o, not GPT-5 as GPT-5 doesn't exist yet)
      messages,
      temperature: 0.8,
      max_tokens: 300,
    });

    const aiResponse = response.choices[0].message.content || "Lo siento, no pude procesar tu mensaje correctamente.";

    // Generate contextual suggestions based on emotion
    const suggestions = generateContextualSuggestions(currentEmotion, message);

    return {
      response: aiResponse,
      suggestions,
    };
  } catch (error) {
    console.error('Error generating chat response:', error);
    return {
      response: "Entiendo que quieres hablar conmigo. En este momento tengo algunas dificultades técnicas, pero quiero que sepas que tus sentimientos son importantes. ¿Te gustaría intentar con un mensaje más simple?",
      suggestions: [
        "¿Cómo te sientes ahora mismo?",
        "¿Qué ha pasado en tu día?",
        "¿Te gustaría hacer un ejercicio de relajación?"
      ]
    };
  }
}

function generateContextualSuggestions(emotion?: string, userMessage?: string): string[] {
  if (!emotion) {
    return [
      "¿Cómo te sientes en este momento?",
      "¿Qué te gustaría compartir conmigo?",
      "¿Hay algo específico en lo que pueda ayudarte?"
    ];
  }

  const suggestions: Record<string, string[]> = {
    happy: [
      "¿Qué te ha hecho sentir tan bien hoy?",
      "¿Te gustaría compartir tu alegría con otros?",
      "¿Cómo puedes mantener este estado positivo?"
    ],
    sad: [
      "¿Quieres contarme qué te está haciendo sentir así?",
      "¿Te gustaría probar un ejercicio de respiración?",
      "¿Hay alguien con quien puedas hablar sobre esto?"
    ],
    angry: [
      "¿Qué te ha molestado hoy?",
      "¿Te gustaría hacer un ejercicio para calmarte?",
      "¿Cómo sueles manejar estos sentimientos?"
    ],
    fear: [
      "¿Puedes contarme qué te preocupa?",
      "¿Te gustaría hablar sobre tus miedos?",
      "¿Qué te ayuda a sentirte más seguro?"
    ],
    neutral: [
      "¿Cómo ha estado tu día?",
      "¿Hay algo en lo que estés pensando?",
      "¿Te gustaría hacer alguna actividad de bienestar?"
    ],
    surprised: [
      "¿Qué te ha sorprendido hoy?",
      "¿Cómo te sientes con esta novedad?",
      "¿Es una sorpresa positiva o te preocupa algo?"
    ]
  };

  return suggestions[emotion] || suggestions.neutral;
}

// Analyze emotion patterns for alerts
export async function analyzeEmotionPatterns(
  studentId: number,
  recentEmotions: Array<{ emotion: string; confidence: number; timestamp: Date }>,
  studentAge: number
): Promise<{
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  alertMessage: string;
  suggestedActions: string[];
  professionalHelp: boolean;
}> {
  const client = initializeOpenAI();
  
  // Basic pattern analysis without AI
  const negativeEmotions = recentEmotions.filter(e => 
    ['sad', 'angry', 'fear', 'disgust'].includes(e.emotion)
  );
  
  if (!client) {
    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
    let alertMessage = "Patrones emocionales normales";
    
    if (negativeEmotions.length >= 5) {
      riskLevel = 'critical';
      alertMessage = "Patrón preocupante de emociones negativas detectado";
    } else if (negativeEmotions.length >= 3) {
      riskLevel = 'high';
      alertMessage = "Múltiples emociones negativas detectadas";
    } else if (negativeEmotions.length >= 2) {
      riskLevel = 'medium';
      alertMessage = "Algunas emociones negativas detectadas";
    }
    
    return {
      riskLevel,
      alertMessage,
      suggestedActions: getBasicSuggestedActions(riskLevel),
      professionalHelp: riskLevel === 'critical'
    };
  }

  try {
    const emotionSummary = recentEmotions
      .map(e => `${e.emotion} (${e.confidence}% - ${e.timestamp.toISOString()})`)
      .join(', ');

    const response = await client.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `Eres un psicólogo educativo especializado en el análisis de patrones emocionales en estudiantes. Evalúa riesgos y proporciona recomendaciones profesionales. Responde en JSON con este formato exacto:
          {
            "riskLevel": "low|medium|high|critical",
            "alertMessage": "string",
            "suggestedActions": ["string1", "string2", "string3"],
            "professionalHelp": boolean
          }`
        },
        {
          role: "user",
          content: `Analiza este patrón emocional de un estudiante:
          - Edad: ${studentAge} años
          - Emociones recientes (últimas 24 horas): ${emotionSummary}
          - Total de emociones negativas: ${negativeEmotions.length}
          
          Evalúa el nivel de riesgo y proporciona recomendaciones apropiadas.`
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      riskLevel: result.riskLevel || 'low',
      alertMessage: result.alertMessage || "Análisis emocional completado",
      suggestedActions: result.suggestedActions || [],
      professionalHelp: result.professionalHelp || false
    };
  } catch (error) {
    console.error('Error in AI pattern analysis:', error);
    return {
      riskLevel: negativeEmotions.length >= 3 ? 'high' : 'medium',
      alertMessage: "Error en análisis - revisar manualmente",
      suggestedActions: ["Revisar patrones manualmente", "Considerar intervención"],
      professionalHelp: negativeEmotions.length >= 5
    };
  }
}

// Fallback functions for when AI is not available
function getBasicRecommendations(emotion: string): string[] {
  const recommendations: Record<string, string[]> = {
    happy: ["Comparte tu alegría con otros", "Mantén este estado positivo", "Aprovecha para aprender algo nuevo"],
    sad: ["Respira profundamente", "Habla con alguien de confianza", "Realiza actividad física suave"],
    angry: ["Cuenta hasta 10", "Practica respiración profunda", "Toma un descanso"],
    fear: ["Identifica qué te preocupa", "Practica técnicas de relajación", "Busca apoyo"],
    neutral: ["Mantén el equilibrio", "Explora nuevas actividades", "Reflexiona sobre tus metas"],
    surprised: ["Procesa la nueva información", "Mantén la mente abierta", "Comparte tu experiencia"],
    disgust: ["Identifica la causa", "Busca alternativas", "Mantén la calma"]
  };
  
  return recommendations[emotion] || recommendations.neutral;
}

function getBasicRecommendationsStructured(emotion: string) {
  return {
    music: [
      { title: "Música Relajante", artist: "Variados", reason: "Para calmar y concentrar" },
      { title: "Sonidos de la Naturaleza", artist: "Ambiente", reason: "Para reducir el estrés" },
      { title: "Música Motivacional", artist: "Inspiración", reason: "Para levantar el ánimo" }
    ],
    messages: [
      { message: "Cada día es una nueva oportunidad para crecer", category: "Motivación" },
      { message: "Tus emociones son válidas y temporales", category: "Autocompasión" },
      { message: "Eres más fuerte de lo que crees", category: "Fortaleza" }
    ],
    exercises: [
      { title: "Respiración Profunda", description: "Inhala 4 segundos, mantén 4, exhala 6", duration: "5 minutos", difficulty: "Fácil" },
      { title: "Caminata Corta", description: "Camina a ritmo tranquilo al aire libre", duration: "10 minutos", difficulty: "Fácil" },
      { title: "Escritura Reflexiva", description: "Escribe sobre tus pensamientos y sentimientos", duration: "15 minutos", difficulty: "Medio" }
    ]
  };
}

function getBasicSuggestedActions(riskLevel: string): string[] {
  const actions: Record<string, string[]> = {
    low: ["Continuar monitoreando", "Fomentar actividades positivas"],
    medium: ["Aumentar la observación", "Considerar conversación con el estudiante"],
    high: ["Intervención inmediata recomendada", "Contactar con padres/tutores", "Derivar a orientación"],
    critical: ["Intervención urgente", "Contacto inmediato con familia", "Derivación profesional obligatoria"]
  };
  
  return actions[riskLevel] || actions.low;
}