import { Home, Cpu, Bell, Wallet, Users, Settings, UserRound, type LucideIcon } from "lucide-react";

export type Role = "SUPER_ADMIN" | "ORG_ADMIN" | "OPERATOR" | "USER";

type Module = { href: string; label: string; icon: LucideIcon; roles: Role[] };

const ALL: Role[] = ["SUPER_ADMIN", "ORG_ADMIN", "OPERATOR", "USER"];

export const MODULES: Module[] = [
  { href: "/dashboard", label: "Prezentare", icon: Home, roles: ALL },
  { href: "/dashboard/devices", label: "Aparate", icon: Cpu, roles: ["SUPER_ADMIN", "ORG_ADMIN", "OPERATOR"] },
  { href: "/dashboard/alerts", label: "Alerte", icon: Bell, roles: ["SUPER_ADMIN", "ORG_ADMIN", "OPERATOR"] },
  { href: "/dashboard/billing", label: "Plăți", icon: Wallet, roles: ["SUPER_ADMIN", "ORG_ADMIN"] },
  { href: "/dashboard/users", label: "Utilizatori", icon: Users, roles: ["SUPER_ADMIN"] },
  { href: "/dashboard/settings", label: "Setări", icon: Settings, roles: ["SUPER_ADMIN", "ORG_ADMIN"] },
  { href: "/dashboard/profile", label: "Profil", icon: UserRound, roles: ALL },
];