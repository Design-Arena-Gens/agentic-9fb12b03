import { useDroppable } from '@dnd-kit/core';
import { WatchlistItem } from '../App';
import ItemCard from './ItemCard';

type FilterType = 'all' | 'movie' | 'tv';

type CategorySectionProps = {
  title: string;
  category: string;
  items: WatchlistItem[];
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  onItemClick: (item: WatchlistItem) => void;
};

export default function CategorySection({
  title,
  category,
  items,
  filter,
  onFilterChange,
  onItemClick
}: CategorySectionProps) {
  const { setNodeRef } = useDroppable({
    id: `category-${category}`,
  });

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6 flex flex-col min-h-[400px]">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">{title}</h2>
        <div className="flex gap-1 bg-white/5 rounded-lg p-1">
          <button
            onClick={() => onFilterChange('all')}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              filter === 'all' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            All
          </button>
          <button
            onClick={() => onFilterChange('movie')}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              filter === 'movie' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            Movies
          </button>
          <button
            onClick={() => onFilterChange('tv')}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              filter === 'tv' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            TV
          </button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className="grid grid-cols-4 gap-4 flex-1 content-start"
      >
        {items.map((item) => (
          <ItemCard key={item.id} item={item} onClick={onItemClick} />
        ))}
      </div>
    </div>
  );
}
