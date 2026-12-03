import { useEffect, useMemo, useRef, useState } from "react";
import { Check, LayoutGrid, Search, SlidersHorizontal } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import type { Category } from "@/api-services/menu.service";

/**
 * Space-efficient menu category picker for phones:
 *  - one sticky, horizontally scrolling row of compact chips (never wraps),
 *  - edge fades hint that the row scrolls,
 *  - the active chip is always scrolled into view,
 *  - a "browse all" button opens a bottom sheet listing every category with
 *    dish counts (plus search when the list is long).
 */

interface CategoryBarProps {
  categories: Category[];
  /** dishes per category id; categories with no dishes are hidden. */
  counts: Record<number, number>;
  totalCount: number;
  selected: number | null;
  onSelect: (id: number | null) => void;
}

/** Show the search box in the sheet once the list gets long. */
const SEARCH_THRESHOLD = 10;

const hideScrollbar =
  "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";

export function CategoryBar({
  categories,
  counts,
  totalCount,
  selected,
  onSelect,
}: CategoryBarProps) {
  const visible = useMemo(
    () => categories.filter((c) => (counts[c.id] ?? 0) > 0),
    [categories, counts]
  );

  const rowRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef(new Map<string, HTMLButtonElement>());
  const [fade, setFade] = useState({ left: false, right: false });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState("");

  const updateFade = () => {
    const el = rowRef.current;
    if (!el) return;
    setFade({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  };

  useEffect(() => {
    updateFade();
    window.addEventListener("resize", updateFade);
    return () => window.removeEventListener("resize", updateFade);
  }, [visible.length]);

  // Keep the active chip in view (also when picked from the sheet). Scroll the
  // row itself, not scrollIntoView, so the page never jumps vertically.
  useEffect(() => {
    const row = rowRef.current;
    const chip = chipRefs.current.get(String(selected ?? "all"));
    if (!row || !chip) return;
    const target = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [selected]);

  const pick = (id: number | null) => {
    onSelect(id);
    setSheetOpen(false);
    setQuery("");
  };

  const filtered = query.trim()
    ? visible.filter((c) =>
        c.name.toLowerCase().includes(query.trim().toLowerCase())
      )
    : visible;

  const setChipRef = (key: string) => (el: HTMLButtonElement | null) => {
    if (el) chipRefs.current.set(key, el);
    else chipRefs.current.delete(key);
  };

  return (
    <>
      {/* Sticky flush under the fixed app header (which publishes its height
          as --app-header-h). The -1px tucks the bar under the header's bottom
          border so sub-pixel rounding can never open a see-through seam. */}
      <div className="sticky top-[calc(var(--app-header-h,69px)-1px)] z-[5] -mx-4 mb-4 border-b border-gray-100 bg-gray-50">
        <div className="relative flex items-center">
          <div
            ref={rowRef}
            onScroll={updateFade}
            role="tablist"
            aria-label="Menu categories"
            className={`flex flex-1 snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 py-2.5 ${hideScrollbar}`}
          >
            <Chip
              ref={setChipRef("all")}
              label="All"
              count={totalCount}
              active={selected === null}
              onClick={() => onSelect(null)}
              icon={<LayoutGrid className="h-3.5 w-3.5" />}
            />
            {visible.map((cat) => (
              <Chip
                key={cat.id}
                ref={setChipRef(String(cat.id))}
                label={cat.name}
                count={counts[cat.id]}
                active={selected === cat.id}
                onClick={() => onSelect(cat.id)}
                image={cat.image}
              />
            ))}
            {/* Spacer so the last chip can scroll clear of the browse button. */}
            <span aria-hidden className="w-10 shrink-0" />
          </div>

          {/* Edge fades */}
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-gray-50 to-transparent transition-opacity ${fade.left ? "opacity-100" : "opacity-0"}`}
          />
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-y-0 right-12 w-8 bg-gradient-to-l from-gray-50 to-transparent transition-opacity ${fade.right ? "opacity-100" : "opacity-0"}`}
          />

          {/* Browse all */}
          <div className="absolute inset-y-0 right-0 flex items-center bg-gray-50 pr-3 pl-1">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-label="Browse all categories"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm ring-1 ring-gray-200 transition active:scale-95"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <Sheet
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setQuery("");
        }}
      >
        <SheetContent
          side="bottom"
          className="flex max-h-[80vh] flex-col gap-0 rounded-t-3xl p-0"
        >
          <div className="mx-auto mt-3 h-1.5 w-10 shrink-0 rounded-full bg-gray-200" />
          <SheetHeader className="px-5 pt-3 pb-3 text-left">
            <SheetTitle>Categories</SheetTitle>
            <SheetDescription>
              {visible.length} categories · {totalCount} dishes
            </SheetDescription>
          </SheetHeader>

          {visible.length >= SEARCH_THRESHOLD && (
            <div className="relative px-5 pb-3">
              <Search className="pointer-events-none absolute top-1/2 left-8 h-4 w-4 -translate-y-[calc(50%+6px)] text-gray-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search categories"
                className="h-11 rounded-xl pl-9"
              />
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-3 pb-6">
            {!query.trim() && (
              <SheetRow
                label="All dishes"
                count={totalCount}
                active={selected === null}
                onClick={() => pick(null)}
                icon={<LayoutGrid className="h-4 w-4" />}
              />
            )}
            {filtered.map((cat) => (
              <SheetRow
                key={cat.id}
                label={cat.name}
                count={counts[cat.id]}
                active={selected === cat.id}
                onClick={() => pick(cat.id)}
                image={cat.image}
              />
            ))}
            {filtered.length === 0 && (
              <p className="py-8 text-center text-sm text-gray-400">
                No category matches “{query}”.
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

// ─── pieces ──────────────────────────────────────────────────────────────

function Thumb({
  image,
  label,
  icon,
  size,
}: {
  image?: string;
  label: string;
  icon?: React.ReactNode;
  size: string;
}) {
  const [failed, setFailed] = useState(false);
  if (icon) {
    return (
      <span className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-gray-100`}>
        {icon}
      </span>
    );
  }
  if (!image || failed) {
    return (
      <span className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-gray-200 text-[11px] font-semibold text-gray-600 uppercase`}>
        {label.charAt(0)}
      </span>
    );
  }
  return (
    <img
      src={image}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={`${size} shrink-0 rounded-full object-cover`}
    />
  );
}

interface ChipProps {
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
  image?: string;
  icon?: React.ReactNode;
  ref?: React.Ref<HTMLButtonElement>;
}

function Chip({ label, count, active, onClick, image, icon, ref }: ChipProps) {
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex h-9 shrink-0 snap-start items-center gap-1.5 rounded-full py-1 pr-3 pl-1 text-[13px] font-medium whitespace-nowrap transition active:scale-95 ${
        active
          ? "bg-gray-900 text-white"
          : "bg-white text-gray-700 ring-1 ring-gray-200"
      }`}
    >
      <Thumb image={image} label={label} icon={icon} size="h-7 w-7" />
      <span className="max-w-[9rem] truncate">{label}</span>
      {count !== undefined && (
        <span className={active ? "text-white/60" : "text-gray-400"}>
          {count}
        </span>
      )}
    </button>
  );
}

function SheetRow({
  label,
  count,
  active,
  onClick,
  image,
  icon,
}: Omit<ChipProps, "ref">) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition active:scale-[0.99] ${
        active ? "bg-gray-100" : "hover:bg-gray-50"
      }`}
    >
      <Thumb image={image} label={label} icon={icon} size="h-10 w-10" />
      <span className="flex-1 truncate text-[15px] font-medium text-gray-900">
        {label}
      </span>
      <span className="text-sm text-gray-400">{count}</span>
      <Check
        className={`h-4 w-4 text-gray-900 ${active ? "opacity-100" : "opacity-0"}`}
      />
    </button>
  );
}
