"use client";

import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        router.push("/login");
      }
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <nav className="flex items-center gap-3 bg-gray-900 px-6 py-4 text-white shadow-md">
      <h2 className="mr-auto text-xl font-bold">
        MeetupSync
      </h2>

      <button
        type="button"
        onClick={() => router.push("/dashboard")}
        className="rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-700"
      >
        Dashboard
      </button>

      <button
        type="button"
        onClick={() => router.push("/create-event")}
        className="rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-700"
      >
        Create Event
      </button>

      <button
        type="button"
        onClick={handleLogout}
        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium hover:bg-red-700"
      >
        Logout
      </button>
    </nav>
  );
}