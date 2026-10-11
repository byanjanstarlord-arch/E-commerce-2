"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useUI } from "@/stores/ui";
import { Dialog } from "@/components/ui/dialog";
import { CartContent } from "@/components/cart/cart-content";
import { links } from "./header";
import { Search, ArrowUpRight } from "lucide-react";

export function Overlays() {
  const { overlay, setOverlay, notice, notify } = useUI();
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => notify(""), 4500);
    return () => window.clearTimeout(timer);
  }, [notice, notify]);
  return (
    <>
      <Dialog title="Your bag" open={overlay === "cart"} onClose={() => setOverlay(null)} drawer>
        <CartContent />
      </Dialog>
      <Dialog
        title="Find your next everyday object."
        open={overlay === "search"}
        onClose={() => setOverlay(null)}
      >
        <form className="search-form" action="/shop" onSubmit={() => setOverlay(null)}>
          <label className="sr-only" htmlFor="overlay-search">
            Search the collection
          </label>
          <input
            id="overlay-search"
            name="q"
            placeholder="Try organizer, notebook, desk…"
            autoComplete="off"
            maxLength={100}
          />
          <button aria-label="Search collection" className="icon-button">
            <Search size={22} />
          </button>
        </form>
        <p className="subtle">A few places to start</p>
        <div className="search-suggestions">
          {["Desk Essentials", "Everyday Carry", "Curated Sets"].map((name) => (
            <Link
              key={name}
              href={`/shop?category=${name.toLowerCase().replaceAll(" ", "-")}`}
              onClick={() => setOverlay(null)}
            >
              {name}
              <ArrowUpRight size={17} />
            </Link>
          ))}
        </div>
      </Dialog>
      <Dialog
        title="Explore Objectory"
        open={overlay === "menu"}
        onClose={() => setOverlay(null)}
        drawer
      >
        <nav className="mobile-links" aria-label="Mobile navigation">
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOverlay(null)}>
              {link.label}
              <ArrowUpRight size={24} />
            </Link>
          ))}
          <Link href="/account" onClick={() => setOverlay(null)}>
            Your account
            <ArrowUpRight size={24} />
          </Link>
        </nav>
      </Dialog>
      <div className={`toast ${notice ? "visible" : ""}`} role="status" aria-live="polite">
        {notice}
      </div>
    </>
  );
}
