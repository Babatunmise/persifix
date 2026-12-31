"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { supabase } from "@/supabase";

export default function BottomNav() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) setVisible(Boolean(data.user && !data.user.is_anonymous));
    });
    return () => { active = false; };
  }, []);

  if (!visible) return null;

  const links = [
    { name: "Home", href: "/home", icon: "home" },
    { name: "Kitchen Studio", href: "/kitchen/cooking", icon: "restaurant" },
    { name: "Profile", href: "/profile", icon: "person" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-md border-t border-[#20372C]/10 bg-[#F7F8F4]/95 pb-safe backdrop-blur-xl">
      <div className="flex h-20 items-center justify-around px-3">
        {links.map((link) => {
          const isActive = link.href === "/kitchen/cooking"
            ? pathname.startsWith("/kitchen")
            : pathname === link.href;
          return (
            <Link key={link.name} href={link.href} aria-current={isActive ? "page" : undefined}
              className={`flex min-h-[44px] min-w-[64px] flex-col items-center justify-center rounded-xl px-3 py-1 transition-colors ${isActive ? "font-semibold text-[#244737]" : "text-[#718176]"}`}>
              <span className="material-symbols-outlined text-[23px]">{link.icon}</span>
              <span className="mt-1 text-[10px] font-medium">{link.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
