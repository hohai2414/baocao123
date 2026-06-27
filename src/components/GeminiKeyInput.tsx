import { useState, useEffect } from 'react';
import { Key, Eye, EyeOff, Check, Trash2 } from 'lucide-react';

interface GeminiKeyInputProps {
  onKeyChange: (key: string) => void;
}

export function GeminiKeyInput({ onKeyChange }: GeminiKeyInputProps) {
  const [key, setKey] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setKey(savedKey);
      onKeyChange(savedKey);
      setIsSaved(true);
    }
  }, [onKeyChange]);

  const handleSave = () => {
    if (key.trim()) {
      localStorage.setItem('gemini_api_key', key.trim());
      onKeyChange(key.trim());
      setIsSaved(true);
    }
  };

  const handleClear = () => {
    localStorage.removeItem('gemini_api_key');
    setKey('');
    onKeyChange('');
    setIsSaved(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
      <div className="flex items-center gap-2 mb-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
          <Key className="h-4 w-4 text-white" />
        </div>
        <h3 className="text-sm font-semibold text-white/80">Gemini API Key</h3>
        {isSaved && (
          <span className="ml-auto flex items-center gap-1 text-xs text-emerald-400">
            <Check className="h-3 w-3" /> Đã lưu
          </span>
        )}
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type={isVisible ? 'text' : 'password'}
            value={key}
            onChange={(e) => { setKey(e.target.value); setIsSaved(false); }}
            onKeyDown={handleKeyPress}
            placeholder="Nhập Gemini API Key..."
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 pr-10 text-sm text-white placeholder-white/30 outline-none transition-all focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/25"
          />
          <button
            onClick={() => setIsVisible(!isVisible)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
          >
            {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <button
          onClick={handleSave}
          disabled={!key.trim()}
          className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-cyan-500/25 transition-all hover:shadow-xl hover:shadow-cyan-500/30 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Lưu
        </button>
        {isSaved && (
          <button
            onClick={handleClear}
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-red-400 transition-colors hover:bg-red-500/20"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      <p className="mt-2 text-[11px] text-white/30">
        API key được lưu trong localStorage, không gửi lên server.
      </p>
    </div>
  );
}
