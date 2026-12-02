import type { Game } from '@/domain/game';
import type { LibraryFilters } from '@/domain/library';
import { CATEGORY_OPTIONS, DURATION_OPTIONS, MATERIAL_OPTIONS, MONTH_OPTIONS, SOURCE_OPTIONS } from '@/domain/libraryOptions';
import { EmptyState } from '@/components/EmptyState';
import { FilterRow } from '@/components/FilterRow';
import { LibraryCard } from '@/components/LibraryCard';

type LibraryViewProps = {
  games: Game[];
  results: Game[];
  filters: LibraryFilters;
  active: boolean;
  onSelect: (group: keyof LibraryFilters, value: string) => void;
  onSelectSingle: (group: keyof LibraryFilters, value: string) => void;
  onClear: () => void;
};

export function LibraryView({ games, results, filters, active, onSelect, onSelectSingle, onClear }: LibraryViewProps) {
  return (
    <div data-testid="library-view" className="mt-5 pb-4">
      <section className="rounded-3xl border border-[#f0e4d6] bg-white/80 px-4 py-3">
        <FilterRow
          label="月龄"
          group="month"
          mode="single"
          options={MONTH_OPTIONS}
          values={filters.month}
          onSelect={(value) => {
            onSelectSingle('month', value);
          }}
        />
        <FilterRow
          label="类型"
          group="category"
          mode="single"
          options={CATEGORY_OPTIONS}
          values={filters.category}
          onSelect={(value) => {
            onSelectSingle('category', value);
          }}
        />
        <details data-testid="more-filters" className="group mt-3 border-t border-dashed border-[#f0e4d6] pt-1">
          <summary
            data-testid="more-filters-toggle"
            className="flex min-h-[44px] cursor-pointer list-none items-center justify-between text-[12px] font-medium text-[#8f7b6b]"
          >
            更多筛选：来源 / 道具 / 时长
            <span aria-hidden="true" className="transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>
          <div className="pb-1">
            <FilterRow
              label="来源"
              group="source"
              mode="multi"
              options={SOURCE_OPTIONS}
              values={filters.source}
              onSelect={(value) => {
                onSelect('source', value);
              }}
            />
            <FilterRow
              label="道具"
              group="material"
              mode="multi"
              options={MATERIAL_OPTIONS}
              values={filters.material}
              onSelect={(value) => {
                onSelect('material', value);
              }}
            />
            <FilterRow
              label="时长"
              group="duration"
              mode="multi"
              options={DURATION_OPTIONS}
              values={filters.duration}
              onSelect={(value) => {
                onSelect('duration', value);
              }}
            />
          </div>
        </details>

        <div className="mt-2 flex items-center justify-between gap-3 px-1">
          <p data-testid="lib-count" aria-live="polite" className="text-[12px] text-[#8f7b6b]">
            共 {results.length} 个游戏
          </p>
          {active ? (
            <button
              type="button"
              data-testid="lib-clear"
              onClick={onClear}
              className="inline-flex h-9 items-center rounded-full bg-[#f6efe6] px-3 text-[12px] font-medium text-[#5d4a3b]"
            >
              清除筛选
            </button>
          ) : null}
        </div>
      </section>

      {results.length === 0 ? (
        <EmptyState
          title="没有符合条件的游戏"
          text="换个条件试试，或清除筛选查看全部。"
          actionLabel="清除筛选"
          onAction={onClear}
          testId="lib-empty"
          actionTestId="btn-lib-empty-clear"
        />
      ) : (
        <div className="mt-4 space-y-3">
          {results.map((game) => (
            <LibraryCard key={game.id} game={game} />
          ))}
        </div>
      )}

      <p className="mt-5 px-2 text-center text-[11px] leading-relaxed text-[#b09a88]">共收录 {games.length} 条游戏，来源均为权威机构或权威出版物。</p>
    </div>
  );
}
