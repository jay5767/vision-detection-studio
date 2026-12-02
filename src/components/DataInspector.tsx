import React, { useState } from 'react';
import { Terminal, Copy, Download, Check, ChevronDown, ChevronUp } from 'lucide-react';

interface DataInspectorProps {
  data: any;
  taskId: string;
}

export const DataInspector: React.FC<DataInspectorProps> = ({ data, taskId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const jsonString = React.useMemo(() => {
    try {
      return JSON.stringify(data || {}, null, 2);
    } catch {
      return '{}';
    }
  }, [data]);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mediapipe-${taskId}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      style={{
        borderRadius: '20px',
        backdropFilter: 'blur(12px)',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1.5px solid rgba(255, 255, 255, 0.1)',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="overflow-hidden shadow-xl"
    >
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/[0.04] transition"
      >
        <div className="flex items-center gap-2.5">
          <Terminal className="w-4 h-4 text-[#a855f7]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Raw Telemetry &amp; Detection Output
          </h3>
        </div>

        <div className="flex items-center gap-3">
          {isOpen && (
            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#2b2344] hover:bg-[#372d57] text-white border border-white/10 transition"
                title="Copy JSON to clipboard"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#7b39fc] hover:brightness-110 text-white transition shadow-sm"
                title="Download JSON telemetry"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>
          )}
          {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {isOpen && (
        <div className="p-4 bg-black/80 border-t border-white/10">
          <pre
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="text-[11px] text-[#c084fc] max-h-56 overflow-y-auto whitespace-pre-wrap break-all leading-relaxed"
          >
            {jsonString}
          </pre>
        </div>
      )}
    </div>
  );
};
