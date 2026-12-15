import { Check, Copy, Terminal } from 'lucide-react';
import { useState } from 'react';

interface CodeBlockProps {
  code: string;
  pipInstall?: string;
  filename?: string;
}

export function CodeBlock({
  code,
  pipInstall,
  filename = 'run_mlip_ase.py',
}: CodeBlockProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedPip, setCopiedPip] = useState(false);

  const handleCopy = async (text: string, which: 'code' | 'pip') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    if (which === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } else {
      setCopiedPip(true);
      setTimeout(() => setCopiedPip(false), 1800);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-zinc-100 dark:border-[#262e3e]">
      {pipInstall && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900/90 px-3.5 py-2 text-xs">
          <div className="flex items-center gap-2 font-mono text-zinc-300">
            <Terminal className="h-3.5 w-3.5 text-teal-400" />
            <span>{pipInstall}</span>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(pipInstall, 'pip')}
            className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800 px-2 py-1 font-mono text-[11px] text-zinc-200 transition-colors hover:bg-zinc-700"
          >
            {copiedPip ? (
              <>
                <Check className="h-3 w-3 text-teal-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy pip
              </>
            )}
          </button>
        </div>
      )}

      <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/50 px-3.5 py-2 text-xs">
        <span className="font-mono text-zinc-400">{filename}</span>
        <button
          type="button"
          onClick={() => handleCopy(code, 'code')}
          className="inline-flex items-center gap-1.5 rounded border border-zinc-700 bg-zinc-800/90 px-2.5 py-1 font-mono text-[11px] text-zinc-200 transition-colors hover:bg-zinc-700"
        >
          {copiedCode ? (
            <>
              <Check className="h-3.5 w-3.5 text-teal-400" />
              Copied script
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy script
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-zinc-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}
