"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Search, Heart, Clock, LogOut, ChevronDown } from "lucide-react";
import clsx from "clsx";
import Logo from "./Logo";
import type { Book } from "@/lib/types";
import type { RecentEntry } from "./AppShell";

interface SidebarProps {
  userEmail?: string | null;
  favorites: Book[];
  recents: RecentEntry[];
}

const PREVIEW_LIMIT = 8;

export default function Sidebar({
  userEmail,
  favorites,
  recents,
}: SidebarProps) {
  const pathname = usePathname() ?? "/";
  const [favOpen, setFavOpen] = useState<boolean>(favorites.length > 0);
  const [recentsOpen, setRecentsOpen] = useState<boolean>(recents.length > 0);

  const searchActive = pathname === "/";
  const favActive = pathname === "/favorites";
  const recentsActive = pathname === "/recents";
  const currentBookId = pathname.startsWith("/book/")
    ? pathname.split("/")[2]
    : null;

  const visibleFavs = favorites.slice(0, PREVIEW_LIMIT);
  const favOverflow = favorites.length - visibleFavs.length;
  const visibleRecents = recents.slice(0, PREVIEW_LIMIT);
  const recentOverflow = recents.length - visibleRecents.length;

  const avatarLetter = (userEmail ?? "?").charAt(0).toUpperCase();

  return (
    <>
      {/* Desktop rail */}
      <aside
        className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 lg:w-72 flex-col bg-ink-900 border-r border-ink-800 z-20"
        aria-label="Primary"
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center border-b border-ink-800/60">
          <Link
            href="/"
            aria-label="Booktalk home"
            className="inline-flex items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            <Logo size={28} withWordmark />
          </Link>
        </div>

        {/* Nav */}
        <nav
          className="flex-1 overflow-y-auto no-scrollbar px-2 py-3"
          aria-label="Main"
        >
          <ul className="space-y-0.5">
            <li>
              <NavItem
                href="/"
                label="Search"
                icon={<Search className="w-[18px] h-[18px]" aria-hidden />}
                active={searchActive}
              />
            </li>

            <li>
              <ExpandableRow
                href="/recents"
                label="Recents"
                icon={
                  <Clock
                    aria-hidden
                    className={clsx(
                      "w-[18px] h-[18px] flex-shrink-0 transition-colors",
                      recentsActive
                        ? "text-accent"
                        : "text-text-muted group-hover/row:text-text-primary"
                    )}
                  />
                }
                active={recentsActive}
                count={recents.length}
                open={recentsOpen}
                onToggle={() => setRecentsOpen((o) => !o)}
                menuId="recents-menu"
                expandLabel="recents"
              />

              {recentsOpen && (
                <div
                  id="recents-menu"
                  className="mt-0.5 pl-3 pr-1 pb-1"
                  role="group"
                  aria-label="Recent books"
                >
                  {recents.length === 0 ? (
                    <p className="px-2 py-2.5 text-[12px] leading-relaxed text-text-muted">
                      No conversations yet. Start one and it&apos;ll land here.
                    </p>
                  ) : (
                    <ul className="space-y-0.5 border-l border-ink-800/80 pl-2">
                      {visibleRecents.map((r) => (
                        <li key={r.book.id}>
                          <BookTreeItem
                            book={r.book}
                            active={currentBookId === r.book.id}
                          />
                        </li>
                      ))}
                      {recentOverflow > 0 && (
                        <li>
                          <ShowAllLink href="/recents" count={recents.length} />
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              )}
            </li>

            <li>
              <ExpandableRow
                href="/favorites"
                label="Favorites"
                icon={
                  <Heart
                    aria-hidden
                    className={clsx(
                      "w-[18px] h-[18px] flex-shrink-0 transition-colors",
                      favActive
                        ? "text-accent fill-accent/25"
                        : "text-text-muted group-hover/row:text-text-primary"
                    )}
                  />
                }
                active={favActive}
                count={favorites.length}
                open={favOpen}
                onToggle={() => setFavOpen((o) => !o)}
                menuId="favorites-menu"
                expandLabel="favorites"
              />

              {favOpen && (
                <div
                  id="favorites-menu"
                  className="mt-0.5 pl-3 pr-1 pb-1"
                  role="group"
                  aria-label="Favorite books"
                >
                  {favorites.length === 0 ? (
                    <p className="px-2 py-2.5 text-[12px] leading-relaxed text-text-muted">
                      Open a book and tap the heart — it&apos;ll show up here.
                    </p>
                  ) : (
                    <ul className="space-y-0.5 border-l border-ink-800/80 pl-2">
                      {visibleFavs.map((b) => (
                        <li key={b.id}>
                          <BookTreeItem
                            book={b}
                            active={currentBookId === b.id}
                          />
                        </li>
                      ))}
                      {favOverflow > 0 && (
                        <li>
                          <ShowAllLink
                            href="/favorites"
                            count={favorites.length}
                          />
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              )}
            </li>
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-ink-800/60 p-2 space-y-0.5">
          {userEmail && (
            <div
              className="flex items-center gap-2.5 h-10 px-2.5 rounded-md"
              title={userEmail}
            >
              <div
                aria-hidden
                className="w-7 h-7 rounded-full bg-accent/15 border border-accent/30 flex items-center justify-center text-[11px] font-semibold text-accent flex-shrink-0"
              >
                {avatarLetter}
              </div>
              <span className="text-[12px] text-text-secondary truncate flex-1">
                {userEmail}
              </span>
            </div>
          )}
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="group w-full flex items-center gap-3 h-10 px-3 rounded-md text-sm font-medium text-text-secondary hover:text-accent hover:bg-ink-800/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <LogOut
                className="w-[18px] h-[18px] text-text-muted group-hover:text-accent transition-colors flex-shrink-0"
                aria-hidden
              />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header
        className="md:hidden sticky top-0 z-20 bg-ink-900/95 backdrop-blur border-b border-ink-800 h-14 flex items-center justify-between px-3"
        aria-label="Primary"
      >
        <Link
          href="/"
          aria-label="Booktalk home"
          className="inline-flex items-center px-2 h-10 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          <Logo size={24} withWordmark />
        </Link>
        <nav className="flex items-center gap-0.5" aria-label="Main">
          <MobileIconLink
            href="/"
            label="Search"
            icon={<Search className="w-5 h-5" aria-hidden />}
            active={searchActive}
          />
          <MobileIconLink
            href="/recents"
            label="Recents"
            icon={<Clock className="w-5 h-5" aria-hidden />}
            active={recentsActive}
            badge={recents.length || undefined}
          />
          <MobileIconLink
            href="/favorites"
            label="Favorites"
            icon={<Heart className="w-5 h-5" aria-hidden />}
            active={favActive}
            badge={favorites.length || undefined}
          />
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              aria-label="Sign out"
              className="w-11 h-11 flex items-center justify-center rounded-md text-text-secondary hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <LogOut className="w-5 h-5" aria-hidden />
            </button>
          </form>
        </nav>
      </header>
    </>
  );
}

/* --------------------------------- parts --------------------------------- */

function NavItem({
  href,
  icon,
  label,
  active,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={clsx(
        "group flex items-center gap-3 h-10 px-3 rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        active
          ? "bg-ink-800 text-text-primary"
          : "text-text-secondary hover:text-text-primary hover:bg-ink-800/60"
      )}
    >
      <span
        className={clsx(
          "flex-shrink-0 transition-colors",
          active
            ? "text-accent"
            : "text-text-muted group-hover:text-text-primary"
        )}
      >
        {icon}
      </span>
      <span className="truncate">{label}</span>
    </Link>
  );
}

function ExpandableRow({
  href,
  label,
  icon,
  active,
  count,
  open,
  onToggle,
  menuId,
  expandLabel,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  active: boolean;
  count: number;
  open: boolean;
  onToggle: () => void;
  menuId: string;
  expandLabel: string;
}) {
  return (
    <div
      className={clsx(
        "group/row flex items-center rounded-lg transition-colors",
        active ? "bg-ink-800" : "hover:bg-ink-800/60"
      )}
    >
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className="flex-1 flex items-center gap-3 h-10 pl-3 pr-2 rounded-l-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        {icon}
        <span
          className={clsx(
            "truncate flex-1",
            active
              ? "text-text-primary"
              : "text-text-secondary group-hover/row:text-text-primary"
          )}
        >
          {label}
        </span>
        {count > 0 && (
          <span
            aria-hidden
            className={clsx(
              "text-[11px] tabular-nums font-medium",
              active ? "text-accent" : "text-text-muted"
            )}
          >
            {count}
          </span>
        )}
      </Link>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? `Collapse ${expandLabel} list` : `Expand ${expandLabel} list`}
        className="flex items-center justify-center w-9 h-10 rounded-r-lg text-text-muted hover:text-text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <ChevronDown
          aria-hidden
          className={clsx(
            "w-4 h-4 transition-transform duration-200",
            !open && "-rotate-90"
          )}
        />
      </button>
    </div>
  );
}

function BookTreeItem({ book, active }: { book: Book; active: boolean }) {
  return (
    <Link
      href={`/book/${book.id}`}
      aria-current={active ? "page" : undefined}
      title={`${book.title} — ${book.author}`}
      className={clsx(
        "flex items-center gap-2.5 h-9 pl-2 pr-2 rounded-md text-[13px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        active
          ? "bg-ink-800/80 text-text-primary"
          : "text-text-secondary hover:text-text-primary hover:bg-ink-800/50"
      )}
    >
      <div
        aria-hidden
        className="relative w-5 h-7 rounded-sm overflow-hidden flex-shrink-0 bg-ink-950"
      >
        <Image
          src={book.coverUrl}
          alt=""
          fill
          unoptimized
          sizes="20px"
          className="object-cover"
        />
      </div>
      <span className="truncate">{book.title}</span>
    </Link>
  );
}

function ShowAllLink({ href, count }: { href: string; count: number }) {
  return (
    <Link
      href={href}
      className="flex items-center h-8 px-2 text-[12px] text-accent/90 hover:text-accent hover:bg-ink-800/50 rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      Show all {count}
    </Link>
  );
}

function MobileIconLink({
  href,
  label,
  icon,
  active,
  badge,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  active: boolean;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={clsx(
        "relative w-11 h-11 flex items-center justify-center rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        active ? "text-accent" : "text-text-secondary hover:text-text-primary"
      )}
    >
      {icon}
      {badge !== undefined && badge > 0 && (
        <span
          aria-hidden
          className="absolute top-1 right-1 bg-accent text-ink-950 text-[10px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1 leading-none"
        >
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </Link>
  );
}
