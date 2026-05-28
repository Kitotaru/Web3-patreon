// src/components/layout/Layout.jsx
import { Link, useLocation } from "react-router-dom";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";

const NAV_LINKS = [
  { to: "/",          label: "Home"      },
  { to: "/explore",   label: "Explore"   },
  { to: "/dashboard", label: "Dashboard" },
];

export function Layout({ children }) {
  const { pathname } = useLocation();
  const { isConnected } = useAccount();

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-gray-950/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center text-xs font-bold">W3</span>
            <span className="font-semibold text-sm">Patreon</span>
            <span className="hidden sm:block text-xs bg-violet-500/15 text-violet-300 px-2 py-0.5 rounded-full border border-violet-500/25">Web3</span>
          </Link>

          <div className="flex items-center gap-1">
            {NAV_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  pathname === to
                    ? "bg-white/10 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isConnected && (
              <Link
                to="/register"
                className="hidden sm:block text-xs px-3 py-1.5 rounded-lg border border-violet-500/40 text-violet-300 hover:bg-violet-500/10"
              >
                + Become Creator
              </Link>
            )}
            <ConnectButton showBalance={false} accountStatus="avatar" chainStatus="icon" />
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>

      <footer className="border-t border-white/5 py-6 mt-16">
        <div className="max-w-6xl mx-auto px-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          <span>© 2025 Web3 Patreon</span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Hardhat Local
            </span>
            <span>95% to creators</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
