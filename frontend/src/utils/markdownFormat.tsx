import React from 'react';

function formatInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*.*?\*\*|\*.*?\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#233D32]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-white border border-[#E8E6DE] font-mono text-xs text-[#233D32]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return token;
  });
}

/**
 * Renders lightweight markdown (code blocks, bullets, bold/italic, inline code)
 * consistently across AI Study Coach surfaces.
 */
export function renderFormattedContent(content: string): React.ReactNode {
  const blocks = content.split(/```/);
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {blocks.map((block, bIdx) => {
        if (bIdx % 2 === 1) {
          const cleanCode = block.replace(/^[a-zA-Z0-9_-]+\n/, '').trim();
          return (
            <pre
              key={bIdx}
              className="my-2 p-3 bg-white/95 border border-[#D1DFD4] rounded-xl font-mono text-xs text-[#233D32] overflow-x-auto leading-relaxed"
            >
              <code>{cleanCode}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        return lines.map((line, lIdx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={`${bIdx}-${lIdx}`} className="h-1" />;

          if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            return (
              <div key={`${bIdx}-${lIdx}`} className="flex items-start gap-2 pl-2">
                <span className="text-[#233D32] font-bold mt-0.5">&bull;</span>
                <span>{formatInlineMarkdown(trimmed.slice(2))}</span>
              </div>
            );
          }

          return <p key={`${bIdx}-${lIdx}`}>{formatInlineMarkdown(line)}</p>;
        });
      })}
    </div>
  );
}
