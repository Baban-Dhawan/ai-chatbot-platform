import Link from "next/link";

export default function Dashboard() {
  return (
    <div className="p-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">
            Dashboard
          </h1>

          <p className="mt-2 text-zinc-500">
            Welcome back 👋
          </p>
        </div>

        <Link
          href="/dashboard/chatbots/new"
          className="rounded-lg bg-black px-6 py-3 text-white"
        >
          Create Chatbot
        </Link>
      </div>
    </div>
  );
}