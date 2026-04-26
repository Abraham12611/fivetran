"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  House,
  Microphone,
  Bell,
  ShieldCheck,
  Gear,
  Monitor,
  SignOut,
  CaretLeft,
  CaretRight,
  Waveform,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: House },
  { href: "/recordings", label: "Recordings", icon: Microphone },
  { href: "/alerts", label: "Alerts Center", icon: Bell },
  { href: "/compliance", label: "Compliance", icon: ShieldCheck },
  { href: "/settings", label: "Settings", icon: Gear },
];

const bottomItems = [
  { href: "/guide", label: "Guide", icon: Monitor },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <aside
      className={cn(
        "fixed top-0 left-0 h-screen bg-bg-sidebar border-r border-border-subtle flex flex-col transition-[width] duration-[180ms] z-40",
        collapsed ? "w-[52px]" : "w-[200px]"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-3">
        <Link href="/dashboard" className="flex items-center gap-2 min-w-0">
          <div className="w-5 h-5 rounded-[4px] bg-accent-cta flex items-center justify-center flex-shrink-0">
            <Waveform size={12} weight="bold" className="text-white" />
          </div>
          {!collapsed && (
            <span className="text-[14px] font-semibold text-text-primary truncate">
              FiveTran
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-[5px] hover:bg-bg-hover transition-colors duration-[120ms] text-text-tertiary flex-shrink-0"
        >
          {collapsed ? <CaretRight size={14} /> : <CaretLeft size={14} />}
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 px-2 py-1 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-2 py-[5px] rounded-[6px] transition-colors duration-[120ms] group",
                isActive
                  ? "bg-bg-selected text-text-primary font-medium"
                  : "text-text-primary hover:bg-bg-hover"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon
                size={16}
                weight={isActive ? "fill" : "regular"}
                className={cn(
                  "flex-shrink-0",
                  isActive ? "opacity-100" : "opacity-70"
                )}
              />
              {!collapsed && (
                <span className="text-[13.5px] truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="px-2 py-2 border-t border-border-subtle space-y-0.5">
        {bottomItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-2 py-[5px] rounded-[6px] transition-colors duration-[120ms]",
                isActive
                  ? "bg-bg-selected text-text-primary font-medium"
                  : "text-text-primary hover:bg-bg-hover"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={16} weight="regular" className="opacity-70 flex-shrink-0" />
              {!collapsed && (
                <span className="text-[13.5px] truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 px-2 py-[5px] rounded-[6px] transition-colors duration-[120ms] text-text-primary hover:bg-bg-hover w-full"
          title={collapsed ? "Sign Out" : undefined}
        >
          <SignOut size={16} weight="regular" className="opacity-70 flex-shrink-0" />
          {!collapsed && (
            <span className="text-[13.5px] truncate">Sign Out</span>
          )}
        </button>
      </div>
    </aside>
  );
}
