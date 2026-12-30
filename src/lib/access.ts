import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getCurrentUser() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return null;

  return prisma.user.findUnique({
    where: { email },
    include: {
      organization: true,
      assignedDevices: { select: { id: true, serialNumber: true } },
    },
  });
}

export async function requireSuperAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") return null;
  return user;
}

export async function canAccessDevice(serialNumber: string) {
  const user = await getCurrentUser();
  if (!user) return { allowed: false, user: null, device: null };

  const device = await prisma.device.findUnique({
    where: { serialNumber },
  });

  if (!device) return { allowed: false, user, device: null };

  if (user.role === "SUPER_ADMIN") {
    return { allowed: true, user, device };
  }

  if (user.role === "ORG_ADMIN" && user.organizationId === device.organizationId) {
    return { allowed: true, user, device };
  }

  if (
    user.role === "OPERATOR" &&
    user.assignedDevices.some((d) => d.id === device.id)
  ) {
    return { allowed: true, user, device };
  }

  return { allowed: false, user, device };
}
