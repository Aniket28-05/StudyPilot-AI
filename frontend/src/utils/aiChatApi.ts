import type { ChatMessage } from '../mockFirebase';

export type ChatPersona = 'coach' | 'buddy' | 'scholar';

interface ChatApiRequest {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  persona: ChatPersona;
}

interface ChatApiResponse {
  reply?: string;
  persona?: ChatPersona;
  model?: string;
  detail?: string;
}

const MAX_HISTORY_TURNS = 16;

function getChatEndpointUrl(): string {
  const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
  const normalizedBaseUrl = configuredBaseUrl.replace(/\/+$/, '');
  return normalizedBaseUrl ? `${normalizedBaseUrl}/api/chat` : '/api/chat';
}

/**
 * Sends a student chat prompt and recent conversation context to the FastAPI Gemini endpoint.
 */
export async function requestAIChatReply(params: {
  message: string;
  history: Pick<ChatMessage, 'role' | 'content'>[];
  persona: ChatPersona;
}): Promise<string> {
  const trimmedMessage = params.message.trim();
  if (!trimmedMessage) {
    throw new Error('Please enter a message before sending.');
  }

  const payload: ChatApiRequest = {
    message: trimmedMessage,
    history: params.history
      .filter((item) => item.content.trim().length > 0)
      .slice(-MAX_HISTORY_TURNS)
      .map((item) => ({
        role: item.role,
        content: item.content,
      })),
    persona: params.persona,
  };

  let response: Response;
  try {
    response = await fetch(getChatEndpointUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      'Unable to reach the StudyPilot AI backend. Start the FastAPI server and try again.'
    );
  }

  let data: ChatApiResponse | null = null;
  try {
    data = (await response.json()) as ChatApiResponse;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const serverMessage =
      typeof data?.detail === 'string' && data.detail.trim()
        ? data.detail.trim()
        : `AI service returned an error (HTTP ${response.status}).`;
    throw new Error(serverMessage);
  }

  const reply = typeof data?.reply === 'string' ? data.reply.trim() : '';
  if (!reply) {
    throw new Error('The AI service returned an empty response. Please try again.');
  }

  return reply;
}
