const TOKEN_REGEX =
  /(https?:\/\/[^\s)]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|\*\*[^*]+\*\*|\*[^*]+\*)/g;

function renderFormattedText(text) {
  const lines = String(text || '').split('\n');

  return lines.map((line, lineIndex) => {
    const parts = line.split(TOKEN_REGEX);

    return (
      <span key={lineIndex}>
        {parts.map((part, partIndex) => {
          if (!part) return null;

          if (/^https?:\/\//.test(part)) {
            const cleanUrl = part.replace(/[.,;!?]+$/, '');
            const trailing = part.slice(cleanUrl.length);
            return (
              <span key={partIndex}>
                <a
                  href={cleanUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium text-[#1D4ED8] hover:text-[#1E40AF] break-words"
                >
                  {cleanUrl}
                </a>
                {trailing}
              </span>
            );
          }

          if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(part)) {
            return (
              <a
                key={partIndex}
                href={`mailto:${part}`}
                className="underline font-medium text-[#1D4ED8] hover:text-[#1E40AF] break-words"
              >
                {part}
              </a>
            );
          }

          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={partIndex} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            );
          }

          if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return (
              <em key={partIndex} className="italic">
                {part.slice(1, -1)}
              </em>
            );
          }

          return <span key={partIndex}>{part}</span>;
        })}
        {lineIndex < lines.length - 1 && <br />}
      </span>
    );
  });
}

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] bg-[#1D4ED8] text-[#FFFFFF] text-sm leading-relaxed px-3.5 py-2.5 rounded-2xl rounded-br-sm shadow-xs break-words">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="max-w-[88%] bg-[#FFFFFF] text-[#0F172A] border border-[#E2E8F0] text-sm leading-relaxed px-3.5 py-2.5 rounded-2xl rounded-bl-sm shadow-xs break-words">
        <div>{renderFormattedText(message.content)}</div>

        {message.suggestWhatsapp && message.whatsappUrl && (
          <div className="mt-3 pt-2.5 border-t border-[#E2E8F0]">
            <a
              href={message.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-[#FFFFFF] text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors no-underline"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 shrink-0"
                aria-hidden="true"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>Lanjut via WhatsApp</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
