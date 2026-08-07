import Link from "next/link";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-72 border-r bg-zinc-950 text-white">
        <div className="p-6">
          <h1 className="text-xl font-bold">
            AI Chatbot
          </h1>
        </div>

        <nav className="space-y-1 px-4">
          <Link href="/dashboard" className="block rounded-lg p-3 hover:bg-zinc-800">
            Dashboard
          </Link>

          <Link href="/dashboard/chatbots" className="block rounded-lg p-3 hover:bg-zinc-800">
            Chatbots
          </Link>

          <Link href="/dashboard/settings" className="block rounded-lg p-3 hover:bg-zinc-800">
            Settings
          </Link>
        </nav>
      </aside>

      <main className="flex-1 bg-zinc-50">
        {children}
      </main>
    </div>
  );
}