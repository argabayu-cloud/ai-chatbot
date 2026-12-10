function resolveChatApiUrl() {
  if (typeof window !== 'undefined' && window.JK_CHATBOT_API_URL) {
    return window.JK_CHATBOT_API_URL;
  }
  return import.meta.env.VITE_CHAT_API_URL || 'http://localhost:3001/api/chat';
}

export async function sendChatMessage(message) {
  const response = await fetch(resolveChatApiUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message }),
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (payload?.reply) {
      return {
        reply: payload.reply,
        sources: payload.sources || [],
        suggestWhatsapp: Boolean(payload.suggestWhatsapp),
        whatsappUrl: payload.whatsappUrl || '',
      };
    }

    throw new Error(
      payload?.error || 'Tidak dapat terhubung ke server asisten saat ini.'
    );
  }

  return {
    reply: payload.reply,
    sources: payload.sources || [],
    suggestWhatsapp: Boolean(payload.suggestWhatsapp),
    whatsappUrl: payload.whatsappUrl || '',
  };
}
