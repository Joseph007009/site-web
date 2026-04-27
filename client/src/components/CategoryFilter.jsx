export default function CategoryFilter({ categories, selected, onSelect }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect('')}
        className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 ${
          !selected
            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
            : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
        }`}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat._id}
          onClick={() => onSelect(cat._id === selected ? '' : cat._id)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all duration-200`}
          style={
            cat._id === selected
              ? { backgroundColor: `${cat.color}20`, borderColor: cat.color, color: cat.color }
              : { backgroundColor: 'transparent', borderColor: '#374151', color: '#9ca3af' }
          }
          onMouseEnter={(e) => {
            if (cat._id !== selected) {
              e.currentTarget.style.borderColor = cat.color;
              e.currentTarget.style.color = cat.color;
            }
          }}
          onMouseLeave={(e) => {
            if (cat._id !== selected) {
              e.currentTarget.style.borderColor = '#374151';
              e.currentTarget.style.color = '#9ca3af';
            }
          }}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}
