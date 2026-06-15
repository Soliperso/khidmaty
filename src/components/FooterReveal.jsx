/**
 * Sticky footer reveal: `bottom: 0` sticky pins this group at the viewport
 * bottom (behind `main`, which paints above it), so the page lifts away like
 * a sheet and reveals the footer beneath as you reach the end.
 */
export default function FooterReveal({ children }) {
  return <div className="footer-reveal-sticky">{children}</div>;
}
