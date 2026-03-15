import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Search, X, MapPin } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { searchPlaces, type NominatimResult } from '@/services/api';

interface SearchBarProps {
  onSelect: (lat: number, lon: number, name: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSelect }) => {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const inputRef = useRef<HTMLInputElement>(null);

  const doSearch = useCallback(async (q: string) => {
    if (q.length < 2) { setResults([]); return; }
    setLoading(true);
    try {
      const r = await searchPlaces(q, lang);
      setResults(r);
      setOpen(r.length > 0);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [lang]);

  const handleChange = (val: string) => {
    setQuery(val);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => doSearch(val), 350);
  };

  const handleSelect = (r: NominatimResult) => {
    setQuery(r.display_name.split(',')[0]);
    setOpen(false);
    onSelect(parseFloat(r.lat), parseFloat(r.lon), r.display_name);
  };

  const clear = () => {
    setQuery('');
    setResults([]);
    setOpen(false);
    inputRef.current?.focus();
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.bando-search')) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="bando-search absolute top-4 left-4 z-20 w-80 max-w-[calc(100vw-2rem)]">
      <div className="flex items-center bg-card rounded-xl shadow-lg border border-border overflow-hidden">
        <Search className="w-4 h-4 ml-3 text-muted-foreground shrink-0" />
        <input
          ref={inputRef}
          value={query}
          onChange={e => handleChange(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="flex-1 px-3 py-2.5 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
        />
        {query && (
          <button onClick={clear} className="p-2 text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="mt-1 bg-card rounded-xl shadow-lg border border-border overflow-hidden max-h-72 overflow-y-auto">
          {results.map(r => (
            <button
              key={r.place_id}
              onClick={() => handleSelect(r)}
              className="w-full flex items-start gap-2 px-3 py-2.5 text-left hover:bg-muted transition-colors"
            >
              <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <span className="text-sm text-foreground line-clamp-2">{r.display_name}</span>
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="mt-1 bg-card rounded-xl shadow-lg border border-border px-3 py-2 text-sm text-muted-foreground">
          ...
        </div>
      )}
    </div>
  );
};

export default SearchBar;
