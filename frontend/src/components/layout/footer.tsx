import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="wordmark" href="/">
            OBJECTORY<span>STUDIO</span>
          </Link>
          <p>
            Discover objects.
            <br />
            Make them yours.
          </p>
        </div>
        <div>
          <h3>Explore</h3>
          <Link href="/shop">All objects</Link>
          <Link href="/collections">The Workspace Edit</Link>
          <Link href="/studio/modular-desk-organizer">
            The Studio <ArrowUpRight size={12} />
          </Link>
          <Link href="/story">Our story</Link>
        </div>
        <div>
          <h3>Here to help</h3>
          <Link href="/contact">Contact the studio</Link>
          <Link href="/policies/shipping">Shipping</Link>
          <Link href="/policies/returns">Returns & care</Link>
          <Link href="/account">Your account</Link>
        </div>
        <div>
          <h3>Stay connected</h3>
          <Link href="/#newsletter">Studio letters</Link>
          <Link href="/wishlist">Your saved objects</Link>
          <p className="subtle">
            Social channels will be linked
            <br />
            when the studio launches.
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Objectory Studio. A demonstration experience.</span>
        <div>
          <Link href="/policies/privacy">Privacy</Link>
          <Link href="/policies/terms">Terms</Link>
        </div>
        <span>Considered in India. Made for everyday.</span>
      </div>
    </footer>
  );
}
