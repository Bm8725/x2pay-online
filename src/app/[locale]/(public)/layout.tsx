import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { AiChatWidget } from "@/components/chat/AiChatWidget";


export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50/40 text-ink">
      <Header />
      <main className="flex-1 pb-24 md:pb-0">{children}</main>
      <Footer />
      <CookieConsent />
       <AiChatWidget />
      <MobileBottomNav />
    </div>
  );
}
