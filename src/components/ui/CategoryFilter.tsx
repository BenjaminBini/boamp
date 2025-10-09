interface CategoryFilterProps {
  categories: Array<{
    id: string;
    label: string;
    count: number;
  }>;
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

/**
 * CategoryFilter - Modern category filter component
 * Inspired by the category tags in the design
 */
export default function CategoryFilter({
  categories,
  activeCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <span className="text-neutral-500 text-sm font-medium">Catégorie:</span>
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={`
              px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
              ${
                activeCategory === category.id
                  ? "bg-primary-500 text-neutral-950 shadow-lg shadow-primary-500/25"
                  : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700 hover:text-white border border-neutral-700"
              }
            `}
          >
            {category.label}
            {category.count > 0 && (
              <span
                className={`ml-2 ${
                  activeCategory === category.id
                    ? "text-neutral-950/70"
                    : "text-neutral-500"
                }`}
              >
                ({category.count})
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
