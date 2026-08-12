"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const userResponse = await fetch("/api/auth/me", {
          credentials: "include",
        });

        if (!userResponse.ok) {
          router.push("/login");
          return;
        }

        const userData = await userResponse.json();

        const eventsResponse = await fetch("/api/events");
        const eventsData = await eventsResponse.json();

        setUser(userData.user);
        setEvents(eventsData.events || []);
      } catch (error) {
        console.error(error);
        setMessage("Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-lg text-gray-600">
          Loading dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            MeetupSync Dashboard
          </h1>

          <p className="mt-2 text-gray-600">
            Manage your meetups and discover upcoming events.
          </p>
        </div>

        {/* User Card */}
        {user && (
          <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold text-gray-900">
              Welcome, {user.name}
            </h2>

            <div className="grid gap-3 sm:grid-cols-1">
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  Email
                </p>

                <p className="font-medium text-gray-900">
                  {user.email}
                </p>
              </div>

            </div>
          </section>
        )}

        {/* Events */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            Upcoming Events
          </h2>

          <button
            type="button"
            onClick={() => router.push("/create-event")}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Create Event
          </button>
        </div>

        {events.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800">
              No events found
            </h3>

            <p className="mt-2 text-gray-500">
              Create your first meetup event.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="flex flex-col rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    {event.title}
                  </h3>

                  <p className="mt-2 text-gray-600">
                    {event.description}
                  </p>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <p>
                    <span className="font-semibold text-gray-800">
                      Location:
                    </span>{" "}
                    {event.location}
                  </p>

                  <p>
                    <span className="font-semibold text-gray-800">
                      Date:
                    </span>{" "}
                    {new Date(event.event_date).toLocaleString()}
                  </p>

                  <p>
                    <span className="font-semibold text-gray-800">
                      Capacity:
                    </span>{" "}
                    {event.capacity}
                  </p>

                  <p>
                    <span className="font-semibold text-gray-800">
                      Created by:
                    </span>{" "}
                    {event.creator_name}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    router.push(`/event/${event.id}`)
                  }
                  className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700"
                >
                  View Details
                </button>
              </article>
            ))}
          </div>
        )}

        {message && (
          <p className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}