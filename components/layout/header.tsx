"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "@/components/ui/StoreLink";
import ThemeToggle from "./ThemeToggle";
import BrandLogo from "./BrandLogo";
import HeartIcon from "@/components/Product/HeartIcon";
import { useDialogFocus } from "@/lib/use-dialog-focus";
import { usePathname, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toast } from "@/lib/toast";
import { logoutUser } from "@/store/user-slice";
import { Menu } from "@/utils/menu-data";
import type { CartItem } from "@/types/cart";
import { readGuestCart as readStoredCart } from "@/lib/guest-cart";
import { useCart } from "@/app/context/cartContext";

interface HeaderProps {
  userInfo: {
    email: string;
    id: string;
    name: string;
    role: "CUSTOMER" | "ADMIN";
  } | null;
}

const formatCategory = (value: string): string =>
  String(value || "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, char => char.toUpperCase());

// Header only needs the quantity; the storage helper validates the complete item.
function readGuestCart(): Pick<CartItem, "quantity">[] {
  return readStoredCart();
}

const categories = [...new Set(Menu.flatMap(group => group.sub))];

const Header = ({ userInfo }: HeaderProps) => {
  const isLoggedIn = Boolean(userInfo);
  const dispatch = useAppDispatch();
  const wishlistCount = useAppSelector(state => state.wishlist.length);
  const router = useRouter();
  const [navigationPending, startNavigation] = useTransition();
  const pathname = usePathname();

  const [guestCart, setGuestCart] = useState<Pick<CartItem, "quantity">[]>([]);
  const [guestHydrated, setGuestHydrated] = useState(false);
  const [query, setQuery] = useState("");
  const [searchActive, setSearchActive] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const searchRef = useRef<HTMLFormElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  // Single source of truth for the badge:
  //  - logged in: server initialCount, changed only by explicit actions
  //    (add / remove / logout) through incrementCartCount / setCartCount
  //  - guest: derived from localStorage below
  const { cartCount, setCartCount } = useCart();

  const closeDrawer = useCallback(() => setMobileOpen(false), []);
  useDialogFocus(mobileOpen, drawerRef, closeDrawer);

  const suggestions = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return categories
      .filter(name => formatCategory(name).toLowerCase().includes(term))
      .slice(0, 7);
  }, [query]);

  // Guest cart: read from localStorage and keep in sync.
  useEffect(() => {
    const refresh = () => setGuestCart(readGuestCart());
    refresh();
    setGuestHydrated(true);
    window.addEventListener("khareedo:cart-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("khareedo:cart-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const guestCount = useMemo(
    () => guestCart.reduce((n, item) => n + (Number(item.quantity) || 1), 0),
    [guestCart]
  );

  // Guests only: derive the count from localStorage once it has been read.
  // Logged-in users are never overwritten here, which prevents the
  // "5 then 0" blink on refresh.
  useEffect(() => {
    if (isLoggedIn || !guestHydrated) return;
    setCartCount(guestCount);
  }, [isLoggedIn, guestHydrated, guestCount, setCartCount]);

  // Close everything on route change.
  useEffect(() => {
    setMobileOpen(false);
    setActiveGroup(null);
    setAccountOpen(false);
    setSearchActive(false);
  }, [pathname]);

  // Lock body scroll while the mobile drawer is open.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onEscape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onEscape);
    };
  }, [mobileOpen]);

  // Close popovers on outside click / Escape.
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;

      if (
        !(event.target instanceof Element && event.target.closest(".kh-search")) &&
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setSearchActive(false);
      }

      if (navigationRef.current && !navigationRef.current.contains(event.target)) {
        setActiveGroup(null);
        setAccountOpen(false);
      }
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveGroup(null);
        setAccountOpen(false);
        setSearchActive(false);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, []);

  const search = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = query.trim().slice(0, 100);
    if (!term) return;
    startNavigation(() => router.push("/search?q=" + encodeURIComponent(term)));
    setQuery("");
    setSearchActive(false);
    setMobileOpen(false);
  };

  const logout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("Logout failed");

      dispatch(logoutUser()); // clear Redux user + myCart
      setCartCount(0);
      setAccountOpen(false);
      setMobileOpen(false);

      toast.success("Signed out successfully");
      router.refresh();
      router.push("/");
    } catch {
      toast.error("Could not sign out. Try again.");
    }
  };

  const searchForm = (compact: boolean) => (
    <form
      className={"kh-search " + (compact ? "kh-search-mobile" : "")}
      ref={compact ? undefined : searchRef}
      onSubmit={search}
      role="search"
    >
      <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
      <input
        type="search"
        autoComplete="off"
        aria-label="Search products"
        aria-expanded={Boolean(searchActive && suggestions.length)}
        aria-controls={compact ? "kh-mobile-suggest" : "kh-desktop-suggest"}
        placeholder="Search products or collections..."
        value={query}
        onFocus={() => setSearchActive(true)}
        onChange={event => {
          setQuery(event.target.value);
          setSearchActive(true);
        }}
      />
      <button type="submit" aria-label="Search products">
        <i className="fa-solid fa-arrow-right" aria-hidden="true" />
      </button>
      {searchActive && query.trim() && (
        <div className="kh-suggest" id={compact ? "kh-mobile-suggest" : "kh-desktop-suggest"}>
          <div className="kh-suggest-title">Matching categories</div>
          {suggestions.length ? (
            suggestions.map(item => (
              <Link
                key={item}
                href={"/productCategory/" + encodeURIComponent(item)}
                onClick={() => {
                  setQuery("");
                  setMobileOpen(false);
                  setSearchActive(false);
                }}
              >
                <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                {formatCategory(item)}
              </Link>
            ))
          ) : (
            <p>Press Enter to search products.</p>
          )}
        </div>
      )}
    </form>
  );

  return (
    <div className="kh-header">
      {navigationPending && <span hidden className="kh-navigation-pending" aria-hidden="true" />}
      <div className="kh-portfolio-strip">
        Discover electronics, fashion, home &amp; beauty <Link href="/products">Shop the collections →</Link>
      </div>
      <header className="kh-premium-header" ref={navigationRef}>
        <div className="container mx-auto px-5 kh-header-main">
          <BrandLogo />
          <div className="kh-desktop-search">{searchForm(false)}</div>
          <nav className="kh-header-actions" aria-label="Account and cart">
            <ThemeToggle />
            <div className="kh-account-area">
              <button
                className="kh-icon-button"
                type="button"
                aria-label="Account menu"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen(open => !open)}
              >
                <i className="fa-regular fa-user" aria-hidden="true" />
              </button>
              {accountOpen && (
                <div className="kh-account-popover">
                  <strong>{isLoggedIn ? userInfo?.name || "Your account" : "Welcome to Khareedo"}</strong>
                  <span>{isLoggedIn ? "Your account" : "Explore your account"}</span>
                  {isLoggedIn ? (
                    <>
                      <Link href="/order">
                        Your orders <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                      </Link>
                      <button type="button" onClick={logout}>
                        Sign out <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <>
                      <Link href="/login">
                        Sign in <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                      </Link>
                      <Link href="/register">
                        Create account <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
            <Link href="/wishlist" className="kh-icon-button" aria-label={`Wishlist with ${wishlistCount} items`}>
              <HeartIcon />
              <span>{wishlistCount}</span>
            </Link>
            <Link href="/cart" className="kh-icon-button kh-cart-icon" aria-label={`Shopping bag with ${cartCount} items`}>
              <i className="fa-solid fa-bag-shopping" aria-hidden="true" />
              {cartCount > 0 && <span className="kh-bag-count">{cartCount > 99 ? "99+" : cartCount}</span>}
            </Link>
            <button
              className="kh-icon-button kh-mobile-trigger"
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <i className="fa-solid fa-bars-staggered" aria-hidden="true" />
            </button>
          </nav>
        </div>
        <nav className="kh-category-nav" aria-label="Shop departments">
          <div className="container mx-auto px-5 kh-category-nav-inner">
            <Link href="/" className="kh-nav-featured">
              Discover
            </Link>
            {Menu.map(group => (
              <div
                className="kh-category-menu"
                key={group.main}
                onBlur={event => {
                  // Allow keyboard users to tab from the trigger into the menu.
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setActiveGroup(current => (current === group.main ? null : current));
                  }
                }}
              >
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={activeGroup === group.main}
                  onClick={() => setActiveGroup(current => (current === group.main ? null : group.main))}
                >
                  {group.main.trim()} <i className="fa-solid fa-chevron-down" aria-hidden="true" />
                </button>
                {activeGroup === group.main && (
                  <div className="kh-category-popover" aria-label={group.main.trim() + " collections"}>
                    <span>Explore {group.main.trim()}</span>
                    {group.sub.map(item => (
                      <Link
                        href={"/productCategory/" + encodeURIComponent(item)}
                        key={item}
                        onClick={() => setActiveGroup(null)}
                      >
                        {formatCategory(item)} <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <Link className="kh-department-orders" href="/order">
              Orders <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
            </Link>
          </div>
        </nav>
        <div className="kh-mobile-search-entry container mx-auto px-5">
          <Link href="/search">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" /> Search products <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="kh-mobile-overlay"
          role="presentation"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <aside
            ref={drawerRef}
            tabIndex={-1}
            className="kh-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className="kh-mobile-drawer-head">
              <strong>Shop Khareedo</strong>
              <button className="kh-icon-button" type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>
            <div className="kh-mobile-drawer-body">
              {searchForm(true)}
              <Link className="kh-mobile-home" href="/" onClick={() => setMobileOpen(false)}>
                Explore homepage <span>↗</span>
              </Link>
              {Menu.map(group => (
                <div className="kh-mobile-department" key={group.main}>
                  <button
                    type="button"
                    aria-expanded={mobileGroup === group.main}
                    onClick={() => setMobileGroup(active => (active === group.main ? null : group.main))}
                  >
                    {group.main.trim()}{" "}
                    <i
                      className={"fa-solid fa-chevron-down " + (mobileGroup === group.main ? "kh-flipped" : "")}
                      aria-hidden="true"
                    />
                  </button>
                  {mobileGroup === group.main && (
                    <div className="kh-mobile-subcategories">
                      {group.sub.map(item => (
                        <Link
                          key={item}
                          href={"/productCategory/" + encodeURIComponent(item)}
                          onClick={() => setMobileOpen(false)}
                        >
                          {formatCategory(item)}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="kh-mobile-drawer-foot">
              <Link href="/wishlist" onClick={() => setMobileOpen(false)}>
                Wishlist ({wishlistCount})
              </Link>
              <Link href="/cart" onClick={() => setMobileOpen(false)}>
                <i className="fa-solid fa-bag-shopping" aria-hidden="true" /> Bag ({cartCount})
              </Link>
              {isLoggedIn ? (
                <button type="button" onClick={logout}>
                  Sign out
                </button>
              ) : (
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  Sign in
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}

      <nav className="kh-mobile-bottom" aria-label="Quick navigation">
        {[
          { href: "/", label: "Home", icon: "fa-house" },
          { href: "/products", label: "Shop", icon: "fa-border-all" },
          { href: "/wishlist", label: "Saved", icon: "fa-heart" },
          { href: "/cart", label: "Bag", icon: "fa-bag-shopping" },
        ].map(item => (
          <Link
            href={item.href}
            key={item.href}
            aria-current={
              pathname === item.href || (item.href === "/products" && pathname.startsWith("/productCategory/"))
                ? "page"
                : undefined
            }
          >
            {item.icon === "fa-heart" ? <HeartIcon /> : <i className={"fa-solid " + item.icon} aria-hidden="true" />}
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Header;