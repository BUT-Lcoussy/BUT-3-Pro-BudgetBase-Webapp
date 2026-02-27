import { useRef, useEffect } from "react";

export default function YearSlider({ year, targetYear, onSelect }) {
  const allYears = Array.from({ length: 30 }, (_, i) =>
    String(Number(year) - 15 + i)
  );

  const scrollRef = useRef(null);
  const currentYearRef = useRef(null);
  const isDragging = useRef(false);
  const didDrag = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  useEffect(() => {
    if (currentYearRef.current && scrollRef.current) {
      const container = scrollRef.current;
      const el = currentYearRef.current;
      const offset = el.offsetLeft - container.offsetWidth / 2 + el.offsetWidth / 2;
      container.scrollLeft = offset;
    }
  }, []);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!isDragging.current) return;
      e.preventDefault();
      const x = e.pageX - scrollRef.current.offsetLeft;
      const walk = (x - startX.current) * 1.2;
      if (Math.abs(walk) > 3) didDrag.current = true;
      scrollRef.current.scrollLeft = scrollLeft.current - walk;
    };

    const onMouseUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      if (scrollRef.current) scrollRef.current.style.cursor = "grab";
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  const onMouseDown = (e) => {
    isDragging.current = true;
    didDrag.current = false;
    startX.current = e.pageX - scrollRef.current.offsetLeft;
    scrollLeft.current = scrollRef.current.scrollLeft;
    scrollRef.current.style.cursor = "grabbing";
  };

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 150, behavior: "smooth" });
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2">
      <button
        onClick={() => scroll(-1)}
        className="font-bold shrink-0 w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all text-lg font-bold"
      >
        ‹
      </button>

      <div className="relative flex-1 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-white to-transparent z-10" />

        <div
          ref={scrollRef}
          className="flex gap-1.5 overflow-x-auto no-scrollbar cursor-grab select-none py-0.5"
          style={{ scrollbarWidth: "none" }}
          onMouseDown={onMouseDown}
        >
          {allYears.map((y) => (
            <button
              key={y}
              ref={y === year ? currentYearRef : null}
              onClick={() => { if (!didDrag.current) onSelect(y); }}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-sm font-bold border transition-all
                ${targetYear === y
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : y === year
                    ? "border-indigo-200 text-indigo-400 bg-indigo-50"
                    : "border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50"
                }`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => scroll(1)}
        className="font-bold shrink-0 w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all text-lg font-bold"
      >
        ›
      </button>
    </div>
  );
}