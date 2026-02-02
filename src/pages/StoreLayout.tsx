import StoreNavbar from '@/components/layout/StoreNavbar';
import Footer from '@/components/layout/Footer';

interface StoreLayoutProps {
  children: React.ReactNode;
}

export default function StoreLayout({ children }: StoreLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <StoreNavbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
