export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-card py-4">
      <div className="container px-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-muted-foreground">
          <p>&copy; {currentYear} AURA AESTHETICS. All rights reserved.</p>
          <p>店家管理後台 v1.0</p>
        </div>
      </div>
    </footer>
  );
}
