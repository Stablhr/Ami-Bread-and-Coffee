'use client';

import {useEffect, useRef, useState} from 'react';
import {cn} from '@/lib/utils';

/**
 * Category tabs that stay under the site header while you scroll the menu and
 * light up the section you are reading, like a tabbed index on a printed menu.
 */
export function MenuTabs({categories}: {categories: {slug: string; name: string}[]}) {
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(categories[0]?.slug);
  // After a tab click, keep that tab lit until the visitor scrolls by hand
  // (in the two-column menu a neighbouring section is on screen too).
  const pinned = useRef(false);

  // Stick right under the header, whatever height it has at this screen size.
  useEffect(() => {
    const header = document.querySelector('header');
    const nav = navRef.current;
    if (!header || !nav) return;
    const place = () => {
      nav.style.top = `${header.offsetHeight}px`;
      document.documentElement.style.setProperty('--menu-tabs-offset', `${header.offsetHeight + nav.offsetHeight + 12}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(header);
    observer.observe(nav);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty('--menu-tabs-offset');
    };
  }, []);

  // Highlight the section in the upper part of the screen.
  useEffect(() => {
    const sections = categories
      .map(category => document.getElementById(category.slug))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      entries => {
        if (pinned.current) return;
        const visible = entries.find(entry => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      {rootMargin: '-35% 0px -60% 0px'}
    );
    sections.forEach(section => observer.observe(section));
    const unpin = () => (pinned.current = false);
    const events = ['wheel', 'touchstart', 'keydown'] as const;
    events.forEach(name => window.addEventListener(name, unpin, {passive: true}));
    return () => {
      observer.disconnect();
      events.forEach(name => window.removeEventListener(name, unpin));
    };
  }, [categories]);

  // Keep the active tab visible in the sideways-scrolling row on phones.
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>(`[data-slug="${active}"]`);
    if (!list || !tab) return;
    list.scrollTo({left: tab.offsetLeft - list.clientWidth / 2 + tab.offsetWidth / 2, behavior: 'smooth'});
  }, [active]);

  return (
    <nav
      ref={navRef}
      aria-label="Menu sections"
      className="sticky z-30 -mx-4 mt-8 border-y-2 border-ink/15 bg-paper/95 px-4 py-2.5 backdrop-blur md:-mx-8 md:px-8"
    >
      <ul ref={listRef} className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none]">
        {categories.map(category => {
          const isActive = category.slug === active;
          return (
            <li key={category.slug} className="shrink-0 first:ml-auto last:mr-auto" data-slug={category.slug}>
              <a
                href={`#${category.slug}`}
                onClick={() => {
                  pinned.current = true;
                  setActive(category.slug);
                }}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 font-hand text-lg transition-colors',
                  isActive ? 'bg-cocoa text-cream shadow-[3px_3px_0_0_var(--ink)]' : 'bg-linen text-ink hover:bg-paper-deep'
                )}
              >
                {category.name}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
