import Sidebar from "@/components/layout/Sidebar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg-app">
      <Sidebar />
      <main className="ml-[200px] min-h-screen bg-bg-content">
        <div className="px-12 py-8 max-w-[960px]">
          {children}
        </div>
      </main>
    </div>
  );
}
