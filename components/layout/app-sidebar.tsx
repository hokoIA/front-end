"use client";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NavLinks } from "./nav-links";

type AppSidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
};

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollFurther, setCanScrollFurther] = useState(false);
  const width = collapsed
    ? "var(--hk-sidebar-collapsed)"
    : "var(--hk-sidebar-width)";

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const update = () => {
      setCanScrollFurther(element.scrollTop + element.clientHeight < element.scrollHeight - 4);
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    const mutations = new MutationObserver(update);
    mutations.observe(element, { childList: true, subtree: true });
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
      mutations.disconnect();
    };
  }, [collapsed]);

  return (
    <aside
      className={cn(
        "hk-print-hide fixed inset-y-0 left-0 z-40 hidden flex-col hk-sidebar-surface md:flex",
        "border-r border-white/10",
        "shadow-[inset_-1px_0_0_rgba(255,255,255,0.025)]",
        "transition-[width] duration-200 ease-out",
      )}
      style={{ width }}
      aria-label="Navegação principal"
    >
      <div
        className={cn(
          "flex h-[3.35rem] shrink-0 items-center border-b border-white/10 px-3 lg:h-14 lg:px-4",
          collapsed && "justify-center px-2",
        )}
      >
        <Logo collapsed={collapsed} inverted />
      </div>

      <nav className="relative flex flex-1 overflow-hidden">
        <div ref={scrollRef} className="hk-sidebar-scroll -mr-5 flex-1 overflow-y-scroll overflow-x-hidden py-3 pl-2.5 pr-[1.875rem]">
          <NavLinks collapsed={collapsed} />
        </div>
        {canScrollFurther ? (
          <button
            type="button"
            className={cn(
              "absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-[var(--hk-sidebar-bg)] px-2.5 py-1 text-[10px] font-semibold text-white/70 shadow-lg hover:text-white",
              collapsed && "size-7 justify-center px-0",
            )}
            onClick={() => scrollRef.current?.scrollBy({ top: 180, behavior: "smooth" })}
            aria-label="Mostrar mais opções do menu"
          >
            {!collapsed ? <span>Mais opções</span> : null}
            <ChevronDown aria-hidden className="size-3.5" />
          </button>
        ) : null}
      </nav>

      <div
        className={cn(
          "shrink-0 border-t border-white/10 p-2.5",
          collapsed && "flex justify-center",
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size={collapsed ? "icon" : "default"}
          className={cn(
            "w-full text-white/60 hover:bg-white/[0.08] hover:text-white",
            !collapsed && "justify-start gap-2 px-2.5",
          )}
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
        >
          {collapsed ? (
            <ChevronRight className="size-4" />
          ) : (
            <>
              <ChevronLeft className="size-4" />
              <span className="text-xs font-medium">Recolher</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
