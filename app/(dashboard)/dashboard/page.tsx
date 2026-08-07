import Link from "next/link";

export default function Dashboard() {
  return (
    <div>

      <div className="mb-10 flex items-center justify-between">

        <div>

          <h1 className="text-4xl font-bold">
            Welcome Back 👋
          </h1>

          <p className="text-gray-500">
            Manage your AI chatbots
          </p>

        </div>

        <Link
          href="/chatbots/new"
          className="rounded-xl bg-black px-6 py-3 text-white"
        >
          + Create Chatbot
        </Link>

      </div>

      <div className="grid grid-cols-4 gap-6">

        <div className="rounded-xl border bg-white p-6">
          <h3 className="text-gray-500">
            Chatbots
          </h3>

          <p className="mt-3 text-4xl font-bold">
            0
          </p>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <h3 className="text-gray-500">
            Conversations
          </h3>

          <p className="mt-3 text-4xl font-bold">
            0
          </p>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <h3 className="text-gray-500">
            Leads
          </h3>

          <p className="mt-3 text-4xl font-bold">
            0
          </p>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <h3 className="text-gray-500">
            Messages
          </h3>

          <p className="mt-3 text-4xl font-bold">
            0
          </p>
        </div>

      </div>

    </div>
  );
}