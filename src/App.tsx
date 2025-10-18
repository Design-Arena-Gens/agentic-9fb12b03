import { useState, useEffect } from 'react';
import { DndContext, closestCenter, DragEndEvent, DragOverlay, DragStartEvent } from '@dnd-kit/core';
import { Menu, X } from 'lucide-react';
import Sidebar from './components/Sidebar';
import CategorySection from './components/CategorySection';
import ItemCard from './components/ItemCard';
import EditPanel from './components/EditPanel';

export type WatchlistItem = {
  id: string;
  title: string;
  poster: string;
  type: 'movie' | 'tv';
  score?: number;
  notes?: string;
  category: 'watching' | 'planning' | 'watched' | 'dropped';
};

type FilterType = 'all' | 'movie' | 'tv';

const sampleItems: WatchlistItem[] = [
  {
    id: '1',
    title: 'Inception',
    poster: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
    type: 'movie',
    score: 9,
    notes: 'Mind-bending masterpiece',
    category: 'watched'
  },
  {
    id: '2',
    title: 'Breaking Bad',
    poster: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
    type: 'tv',
    score: 10,
    notes: 'Best show ever',
    category: 'watched'
  },
  {
    id: '3',
    title: 'The Dark Knight',
    poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    type: 'movie',
    score: 10,
    category: 'watched'
  },
  {
    id: '4',
    title: 'Stranger Things',
    poster: 'https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg',
    type: 'tv',
    score: 8,
    notes: 'Season 4 in progress',
    category: 'watching'
  },
  {
    id: '5',
    title: 'The Last of Us',
    poster: 'https://image.tmdb.org/t/p/w500/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg',
    type: 'tv',
    score: 9,
    category: 'watching'
  },
  {
    id: '6',
    title: 'Oppenheimer',
    poster: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    type: 'movie',
    category: 'watching'
  },
  {
    id: '7',
    title: 'Dune: Part Two',
    poster: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    type: 'movie',
    category: 'planning'
  },
  {
    id: '8',
    title: 'The Boys',
    poster: 'https://image.tmdb.org/t/p/w500/stTEycfG9928HYGEISBFaG1ngjM.jpg',
    type: 'tv',
    category: 'planning'
  },
  {
    id: '9',
    title: 'House of the Dragon',
    poster: 'https://image.tmdb.org/t/p/w500/7QMsOTMUswlwxJP0rTTZfmz2tX2.jpg',
    type: 'tv',
    category: 'planning'
  },
  {
    id: '10',
    title: 'The Walking Dead',
    poster: 'https://image.tmdb.org/t/p/w500/n7PVu0hSz9L0lqYYWZGN8iPlgRb.jpg',
    type: 'tv',
    score: 4,
    notes: 'Too slow after season 5',
    category: 'dropped'
  },
  {
    id: '11',
    title: 'Iron Fist',
    poster: 'https://image.tmdb.org/t/p/w500/4l6KD9HhtD6nCDEfg10Lp6C6zah.jpg',
    type: 'tv',
    score: 3,
    category: 'dropped'
  },
  {
    id: '12',
    title: 'The Eternals',
    poster: 'https://image.tmdb.org/t/p/w500/6AdXwFTRTAzggD2QUTt5B7JFGKL.jpg',
    type: 'movie',
    score: 5,
    category: 'dropped'
  }
];

function App() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingItem, setEditingItem] = useState<WatchlistItem | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Record<string, FilterType>>({
    watching: 'all',
    planning: 'all',
    watched: 'all',
    dropped: 'all'
  });

  useEffect(() => {
    const saved = localStorage.getItem('watchlist-items');
    if (saved) {
      setItems(JSON.parse(saved));
    } else {
      setItems(sampleItems);
    }
  }, []);

  useEffect(() => {
    if (items.length > 0) {
      localStorage.setItem('watchlist-items', JSON.stringify(items));
    }
  }, [items]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const categories = ['watching', 'planning', 'watched', 'dropped'];
    const targetCategory = categories.find(cat => overId.startsWith(`category-${cat}`));

    if (targetCategory) {
      setItems(items.map(item =>
        item.id === activeId
          ? { ...item, category: targetCategory as WatchlistItem['category'] }
          : item
      ));
    }
  };

  const addItem = (item: Omit<WatchlistItem, 'id'>) => {
    const newItem = {
      ...item,
      id: Date.now().toString()
    };
    setItems([...items, newItem]);
  };

  const updateItem = (id: string, updates: Partial<WatchlistItem>) => {
    setItems(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const deleteItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
    setEditingItem(null);
  };

  const exportData = () => {
    const dataStr = JSON.stringify(items, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'watchlist-export.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target?.result as string);
          setItems(imported);
        } catch (error) {
          alert('Invalid file format');
        }
      };
      reader.readAsText(file);
    }
  };

  const getFilteredItems = (category: string) => {
    const categoryItems = items.filter(item => item.category === category);
    const filter = filters[category];
    if (filter === 'all') return categoryItems;
    return categoryItems.filter(item => item.type === filter);
  };

  const activeItem = items.find(item => item.id === activeId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
      <DndContext
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <div
            className={`transition-all duration-300 ease-in-out ${
              sidebarOpen ? 'w-80' : 'w-0'
            } overflow-hidden`}
          >
            <Sidebar
              onAddItem={addItem}
              onExport={exportData}
              onImport={importData}
              isOpen={sidebarOpen}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Toggle Button */}
            <div className="p-4 flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 transition-all"
              >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Watchlist
              </h1>
            </div>

            {/* Categories Grid */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-2 gap-6 max-w-[1800px] mx-auto">
                <CategorySection
                  title="Currently Watching"
                  category="watching"
                  items={getFilteredItems('watching')}
                  filter={filters.watching}
                  onFilterChange={(filter) => setFilters({ ...filters, watching: filter })}
                  onItemClick={setEditingItem}
                />
                <CategorySection
                  title="Planning to Watch"
                  category="planning"
                  items={getFilteredItems('planning')}
                  filter={filters.planning}
                  onFilterChange={(filter) => setFilters({ ...filters, planning: filter })}
                  onItemClick={setEditingItem}
                />
                <CategorySection
                  title="Watched"
                  category="watched"
                  items={getFilteredItems('watched')}
                  filter={filters.watched}
                  onFilterChange={(filter) => setFilters({ ...filters, watched: filter })}
                  onItemClick={setEditingItem}
                />
                <CategorySection
                  title="Dropped"
                  category="dropped"
                  items={getFilteredItems('dropped')}
                  filter={filters.dropped}
                  onFilterChange={(filter) => setFilters({ ...filters, dropped: filter })}
                  onItemClick={setEditingItem}
                />
              </div>
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeItem ? (
            <div className="opacity-50">
              <ItemCard item={activeItem} onClick={() => {}} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Edit Panel */}
      {editingItem && (
        <EditPanel
          item={editingItem}
          onUpdate={(updates) => updateItem(editingItem.id, updates)}
          onDelete={() => deleteItem(editingItem.id)}
          onClose={() => setEditingItem(null)}
        />
      )}
    </div>
  );
}

export default App
