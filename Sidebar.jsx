"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { label: "Utama",   items: [
    { href: "/",           icon: "📊", text: "Dashboard" },
    { href: "/fundamental",icon: "🌐", text: "Fundamental" },
    { href: "/kalender",   icon: "📅", text: "Kalender" },
    { href: "/berita",     icon: "📰", text: "Berita" },
    { href: "/risiko",     icon: "🧮", text: "Kalkulator Risiko" },
  ]},
  { label: "AI",      items: [
    { href: "/chat",       icon: "🤖", text: "DEXTER AI Chat" },
  ]},
];

export default function Sidebar() {
  const path = usePathname();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🍌</div>
        <div>
          <div className="sidebar-logo-text">DEXTER</div>
          <div className="sidebar-logo-sub">FOREX AI</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {NAV.map(group => (
          <div key={group.label}>
            <div className="nav-label">{group.label}</div>
            {group.items.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${path === item.href ? " active" : ""}`}
              >
                <span className="icon">{item.icon}</span>
                {item.text}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      {/* Live indicator */}
      <div className="sidebar-live">
        <div className="live-dot" />
        <span style={{ fontSize: 11, color: "#16A34A", fontWeight: 600 }}>Harga Langsung</span>
      </div>
    </aside>
  );
}
