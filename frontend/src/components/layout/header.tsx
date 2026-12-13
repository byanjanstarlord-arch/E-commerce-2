"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, UserRound, Heart, ShoppingBag, Menu } from "lucide-react";
import { useCart } from "@/hooks/use-commerce";
import { useUI } from "@/stores/ui";
const links = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "The Studio", href: "/studio/modular-desk-organizer" },
  { label: "Our Story", href: "/story" },
];
export function Header() {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const open = useUI((state) => state.setOverlay);
  const { data: cart } = useCart();
  return (
    <>
      <div className="announcement">
        A considered collection for your everyday.{" "}
        <Link href="/shop">
          Discover the workspace edit <span aria-hidden="true">↗</span>
        </Link>
        <span className="demo-note">Demonstration store</span>
      </div>
      <header className="header">
        <Link href="/" aria-label="Objectory Studio home" className="wordmark">
          OBJECTORY <span>STUDIO</span>
        </Link>
        <nav aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? "active" : ""}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="icon-button"
            aria-label="Search products"
            onClick={() => open("search")}
          >
            <Search size={19} strokeWidth={1.5} />
          </button>
          <Link href="/account" className="icon-button account-link" aria-label="Your account">
            <UserRound size={19} strokeWidth={1.5} />
          </Link>
          <Link href="/wishlist" className="icon-button" aria-label="Saved objects">
            <Heart size={19} strokeWidth={1.5} />
          </Link>
          <button
            className="bag-button"
            aria-label={`Open bag, ${cart?.count ?? 0} items`}
            onClick={() => open("cart")}
          >
            <ShoppingBag size={19} strokeWidth={1.5} />
            <span className="bag-label">Bag</span>{" "}
            <span className="bag-count">{cart?.count ?? 0}</span>
          </button>
          <button
            className="icon-button menu-button"
            aria-label="Open navigation menu"
            onClick={() => open("menu")}
          >
            <Menu size={22} strokeWidth={1.5} />
          </button>
        </div>
      </header>
    </>
  );
}
export { links };
