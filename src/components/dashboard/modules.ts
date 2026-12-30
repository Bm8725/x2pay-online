// PUNE IN: src/components/dashboard/modules.ts
import { Home, Settings, Cpu, Bell, Wallet, Users, UserRound, FileText, type LucideIcon } from "lucide-react";

export type Role = "SUPER_ADMIN" | "ORG_ADMIN" | "OPERATOR" | "USER";

type Module = { href: string; key: string; icon: LucideIcon; roles: Role[] };

const ALL: Role[] = ["SUPER_ADMIN", "ORG_ADMIN", "OPERATOR", "USER"];

// 
export const MODULES: Module[] = [
  { href: "/dashboard", key: "overview", icon: Home, roles: ALL },
  { href: "/dashboard/devices", key: "devices", icon: Cpu, roles: ["SUPER_ADMIN", "ORG_ADMIN", "OPERATOR"] },
  {
  href: "/dashboard/firmware",
  key: "firmware",
  icon: Cpu,
  roles: ["SUPER_ADMIN"],
},

  { href: "/dashboard/alerts", key: "alerts", icon: Bell, roles: ["SUPER_ADMIN", "ORG_ADMIN", "OPERATOR"] },
  { href: "/dashboard/billing", key: "billing", icon: Wallet, roles: ["SUPER_ADMIN", "ORG_ADMIN"] },
  { href: "/dashboard/users", key: "users", icon: Users, roles: ["SUPER_ADMIN"] },
  { href: "/dashboard/settings", key: "settings", icon: Settings, roles: ["SUPER_ADMIN", "ORG_ADMIN"] },
  { href: "/dashboard/profile", key: "profile", icon: UserRound, roles: ALL },
    { href: "/dashboard/legal", key: "legal", icon: FileText, roles: ["SUPER_ADMIN"] },
];