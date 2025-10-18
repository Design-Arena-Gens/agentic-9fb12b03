import { useState } from 'react';
import { Search, Download, Upload } from 'lucide-react';
import { WatchlistItem } from '../App';

type SidebarProps = {
  onAddItem: (item: Omit<WatchlistItem, 'id'>) => void;
  onExport: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isOpen: boolean;
};

type SearchResult = {
  title: string;
  poster: string;
  type: 'movie' | 'tv';
};

export default function Sidebar({ onAddItem, onExport, onImport, isOpen }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualPoster, setManualPoster] = useState('');
  const [manualType, setManualType] = useState<'movie' | 'tv'>('movie');
  const [selectedCategory, setSelectedCategory] = useState<WatchlistItem['category']>('planning');

  const searchContent = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const results: SearchResult[] = [];

      const itunesResponse = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=movie&limit=5`
      );
      const itunesData = await itunesResponse.json();
      
      if (itunesData.results) {
        results.push(...itunesData.results.map((item: any) => ({
          title: item.trackName,
          poster: item.artworkUrl100?.replace('100x100', '500x500') || '',
          type: 'movie' as const
        })));
      }

      const tvmazeResponse = await fetch(
        `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`
      );
      const tvmazeData = await tvmazeResponse.json();
      
      if (tvmazeData) {
        results.push(...tvmazeData.slice(0, 5).map((item: any) => ({
          title: item.show.name,
          poster: item.show.image?.medium || item.show.image?.original || '',
          type: 'tv' as const
        })));
      }

      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setSearching(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    if (value.trim()) {
      searchContent(value);
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectResult = (result: SearchResult) => {
    onAddItem({
      title: result.title,
      poster: result.poster,
      type: result.type,
      category: selectedCategory
    });
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleManualAdd = () => {
    if (manualTitle.trim()) {
      onAddItem({
        title: manualTitle,
        poster: manualPoster || 'https://via.placeholder.com/500x750/333/fff?text=No+Poster',
        type: manualType,
        category: selectedCategory
      });
      setManualTitle('');
      setManualPoster('');
      setManualMode(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="h-full bg-white/5 backdrop-blur-md border-r border-white/10 p-6 flex flex-col gap-6 overflow-y-auto">
      <div className="space-y-4">
        <h2 className="text-xl font-bold">Add Content</h2>

        <div className="space-y-3">
          <label className="text-sm text-gray-400">Add to</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as WatchlistItem['category'])}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
          >
            <option value="watching">Currently Watching</option>
            <option value="planning">Planning to Watch</option>
            <option value="watched">Watched</option>
            <option value="dropped">Dropped</option>
          </select>
        </div>

        {!manualMode ? (
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search movies & TV shows"
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
              />
            </div>

            {searching && (
              <div className="text-sm text-gray-400 text-center py-2">Searching...</div>
            )}

            {searchResults.length > 0 && (
              <div className="bg-white/5 border border-white/10 rounded-lg max-h-80 overflow-y-auto">
                {searchResults.map((result, index) => (
                  <button
                    key={index}
                    onClick={() => handleSelectResult(result)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-white/10 transition-colors text-left border-b border-white/5 last:border-b-0"
                  >
                    {result.poster && (
                      <img src={result.poster} alt={result.title} className="w-12 h-16 object-cover rounded" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{result.title}</div>
                      <div className="text-xs text-gray-400 capitalize">{result.type}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={() => setManualMode(true)}
              className="w-full py-2 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-colors"
            >
              Add Manually
            </button>
          </>
        ) : (
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Title"
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
            />
            <input
              type="text"
              placeholder="Poster URL (optional)"
              value={manualPoster}
              onChange={(e) => setManualPoster(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
            />
            <select
              value={manualType}
              onChange={(e) => setManualType(e.target.value as 'movie' | 'tv')}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
            >
              <option value="movie">Movie</option>
              <option value="tv">TV Show</option>
            </select>
            <div className="flex gap-2">
              <button
                onClick={handleManualAdd}
                className="flex-1 py-2 px-4 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-sm transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setManualMode(false);
                  setManualTitle('');
                  setManualPoster('');
                }}
                className="flex-1 py-2 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-white/10 pt-6 space-y-3 mt-auto">
        <button
          onClick={onExport}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-colors"
        >
          <Download size={16} />
          Export
        </button>
        <label className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-colors cursor-pointer">
          <Upload size={16} />
          Import
          <input
            type="file"
            accept=".json"
            onChange={onImport}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
