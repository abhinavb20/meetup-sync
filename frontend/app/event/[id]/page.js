"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EventDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [event, setEvent] = useState(null);
  const [user, setUser] = useState(null);
  const [rsvpStatus, setRsvpStatus] = useState(null);
  const [rsvps, setRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadPage() {
      try {
        const [eventResponse, userResponse, rsvpResponse] =
          await Promise.all([
            fetch(`/api/events/${params.id}`),

            fetch("/api/auth/me", {
              credentials: "include",
            }),

            fetch(`/api/events/${params.id}/rsvps`, {
              credentials: "include",
            }),
          ]);

        const eventData = await eventResponse.json();
        const userData = await userResponse.json();
        const rsvpData = await rsvpResponse.json();

        if (!eventResponse.ok) {
          throw new Error(
            eventData.message || "Failed to fetch event"
          );
        }

        setEvent(eventData.event);

        if (userResponse.ok) {
          setUser(userData.user);
        }

        if (rsvpResponse.ok) {
          setRsvps(rsvpData.rsvps || []);
        }

        if (rsvpResponse.ok && userResponse.ok) {
          const myRsvp = rsvpData.rsvps?.find(
            (rsvp) => rsvp.user_id === userData.user.id
          );

          if (myRsvp) {
            setRsvpStatus(myRsvp.status);
          }
        }
      } catch (error) {
        console.error(error);
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      loadPage();
    }
  }, [params.id]);

  async function createRSVP(status) {
    setMessage("Submitting RSVP...");

    try {
      const response = await fetch(
        `/api/events/${params.id}/rsvp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "RSVP failed");
        return;
      }

      setRsvpStatus(status);

      setMessage(
        data.message || "RSVP successful"
      );

      // Refresh RSVP list
      const rsvpResponse = await fetch(
        `/api/events/${params.id}/rsvps`,
        {
          credentials: "include",
        }
      );

      if (rsvpResponse.ok) {
        const rsvpData = await rsvpResponse.json();
        setRsvps(rsvpData.rsvps || []);
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to connect to backend");
    }
  }

  async function updateRSVP(status) {
    setMessage("Updating RSVP...");

    try {
      const response = await fetch(
        `/api/events/${params.id}/rsvp`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Failed to update RSVP"
        );
        return;
      }

      setRsvpStatus(status);

      setMessage(
        data.message ||
        "RSVP status updated successfully"
      );

      // Refresh RSVP list
      const rsvpResponse = await fetch(
        `/api/events/${params.id}/rsvps`,
        {
          credentials: "include",
        }
      );

      if (rsvpResponse.ok) {
        const rsvpData = await rsvpResponse.json();
        setRsvps(rsvpData.rsvps || []);
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to connect to backend");
    }
  }

  async function cancelRSVP() {
    setMessage("Cancelling RSVP...");

    try {
      const response = await fetch(
        `/api/events/${params.id}/rsvp`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Failed to cancel RSVP"
        );
        return;
      }

      setRsvpStatus(null);

      setMessage(
        data.message ||
        "RSVP cancelled successfully"
      );

      // Refresh RSVP list
      const rsvpResponse = await fetch(
        `/api/events/${params.id}/rsvps`,
        {
          credentials: "include",
        }
      );

      if (rsvpResponse.ok) {
        const rsvpData = await rsvpResponse.json();
        setRsvps(rsvpData.rsvps || []);
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to connect to backend");
    }
  }

  async function deleteEvent() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) {
      return;
    }

    setMessage("Deleting event...");

    try {
      const response = await fetch(
        `/api/events/${params.id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Failed to delete event"
        );
        return;
      }

      router.push("/dashboard");
    } catch (error) {
      console.error(error);
      setMessage("Failed to connect to backend");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
        <div className="rounded-xl bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600"></div>

          <p className="text-gray-600">
            Loading event...
          </p>
        </div>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
        <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-lg">
          <h1 className="text-2xl font-bold text-gray-900">
            Event Not Found
          </h1>

          <p className="mt-3 text-gray-600">
            {message ||
              "This event could not be found."}
          </p>

          <button
            type="button"
            onClick={() =>
              router.push("/dashboard")
            }
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  const isCreator =
    user && user.id === event.created_by;

  const goingRsvps = rsvps.filter(
    (rsvp) => rsvp.status === "going"
  );

  const maybeRsvps = rsvps.filter(
    (rsvp) => rsvp.status === "maybe"
  );

  const declinedRsvps = rsvps.filter(
    (rsvp) => rsvp.status === "declined"
  );

  function getUserName(rsvp) {
    return (
      rsvp.user_name ||
      rsvp.name ||
      rsvp.username ||
      "User"
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="mx-auto max-w-5xl">

        {/* Back Button */}
        <button
          type="button"
          onClick={() =>
            router.push("/dashboard")
          }
          className="mb-6 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
        >
          ← Back to Dashboard
        </button>

        {/* Main Event Card */}
        <section className="rounded-2xl bg-white p-6 shadow-lg sm:p-8">

          {/* Event Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              {event.title}
            </h1>

            <p className="mt-3 text-lg leading-relaxed text-gray-600">
              {event.description}
            </p>
          </div>

          {/* Event Information */}
          <div className="grid gap-4 sm:grid-cols-2">

            {/* Location */}
            <div className="rounded-xl bg-gray-50 p-5">
              <p className="text-sm font-medium text-gray-500">
                Location
              </p>

              <p className="mt-1 text-lg font-semibold text-gray-900">
                {event.location}
              </p>
            </div>

            {/* Date */}
            <div className="rounded-xl bg-gray-50 p-5">
              <p className="text-sm font-medium text-gray-500">
                Date
              </p>

              <p className="mt-1 text-lg font-semibold text-gray-900">
                {new Date(
                  event.event_date
                ).toLocaleString()}
              </p>
            </div>

            {/* Capacity */}
            <div className="rounded-xl bg-gray-50 p-5">
              <p className="text-sm font-medium text-gray-500">
                Capacity
              </p>

              <p className="mt-1 text-lg font-semibold text-gray-900">
                {event.capacity} people
              </p>
            </div>

            {/* Creator */}
            <div className="rounded-xl bg-gray-50 p-5">
              <p className="text-sm font-medium text-gray-500">
                Created By
              </p>

              <p className="mt-1 text-lg font-semibold text-gray-900">
                {event.creator_name}
              </p>
            </div>
          </div>

          {/* Event Management */}
          {isCreator && (
            <div className="mt-8 rounded-xl border border-yellow-200 bg-yellow-50 p-6">

              <h2 className="text-xl font-bold text-gray-900">
                Event Management
              </h2>

              <p className="mt-1 text-sm text-gray-600">
                You created this event.
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">

                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/edit-event/${event.id}`
                    )
                  }
                  className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  Edit Event
                </button>

                <button
                  type="button"
                  onClick={deleteEvent}
                  className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700"
                >
                  Delete Event
                </button>
              </div>
            </div>
          )}

          {/* RSVP Section */}
          <div className="mt-8 border-t border-gray-200 pt-8">

            <h2 className="text-2xl font-bold text-gray-900">
              RSVP
            </h2>

            {!rsvpStatus ? (
              <>
                <p className="mt-2 text-gray-600">
                  Would you like to attend this meetup?
                </p>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">

                  <button
                    type="button"
                    onClick={() =>
                      createRSVP("going")
                    }
                    className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
                  >
                    Going
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      createRSVP("maybe")
                    }
                    className="rounded-lg bg-yellow-500 px-6 py-3 font-semibold text-white transition hover:bg-yellow-600"
                  >
                    Maybe
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      createRSVP("declined")
                    }
                    className="rounded-lg bg-gray-600 px-6 py-3 font-semibold text-white transition hover:bg-gray-700"
                  >
                    Declined
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-5 rounded-xl bg-blue-50 p-6">

                <p className="text-sm font-medium text-gray-500">
                  Your current RSVP
                </p>

                <p className="mt-1 text-2xl font-bold capitalize text-blue-700">
                  {rsvpStatus}
                </p>

                <h3 className="mt-6 font-semibold text-gray-900">
                  Change RSVP
                </h3>

                <div className="mt-3 flex flex-col gap-3 sm:flex-row">

                  <button
                    type="button"
                    onClick={() =>
                      updateRSVP("going")
                    }
                    className="rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white transition hover:bg-green-700"
                  >
                    Going
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateRSVP("maybe")
                    }
                    className="rounded-lg bg-yellow-500 px-5 py-2.5 font-semibold text-white transition hover:bg-yellow-600"
                  >
                    Maybe
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateRSVP("declined")
                    }
                    className="rounded-lg bg-gray-600 px-5 py-2.5 font-semibold text-white transition hover:bg-gray-700"
                  >
                    Declined
                  </button>
                </div>

                <button
                  type="button"
                  onClick={cancelRSVP}
                  className="mt-4 rounded-lg border border-red-300 px-5 py-2.5 font-semibold text-red-600 transition hover:bg-red-50"
                >
                  Cancel RSVP
                </button>
              </div>
            )}
          </div>

          {/* Who's Attending */}
          <div className="mt-8 border-t border-gray-200 pt-8">

            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Who`s Attending</h2>

                <p className="mt-1 text-sm text-gray-500">
                  See everyone`s RSVP response for this event.
                </p>
              </div>

              <div className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700">
                {rsvps.length} response
                {rsvps.length !== 1 ? "s" : ""}
              </div>
            </div>

            {rsvps.length === 0 ? (
              <div className="mt-5 rounded-xl bg-gray-50 p-8 text-center">
                <p className="font-medium text-gray-700">
                  No one has RSVP`d yet.
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Be the first person to respond.
                </p>
              </div>
            ) : (
              <div className="mt-6 grid gap-5 md:grid-cols-3">

                {/* Going */}
                <div className="rounded-xl border border-green-200 bg-green-50 p-5">

                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-green-700">
                      Going
                    </h3>

                    <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700">
                      {goingRsvps.length}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    {goingRsvps.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No attendees
                      </p>
                    ) : (
                      goingRsvps.map((rsvp) => (
                        <div
                          key={rsvp.id}
                          className="rounded-lg bg-white px-4 py-3 shadow-sm"
                        >
                          <p className="font-medium text-gray-900">
                            {getUserName(rsvp)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Maybe */}
                <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5">

                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-yellow-700">
                      Maybe
                    </h3>

                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-bold text-yellow-700">
                      {maybeRsvps.length}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    {maybeRsvps.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No responses
                      </p>
                    ) : (
                      maybeRsvps.map((rsvp) => (
                        <div
                          key={rsvp.id}
                          className="rounded-lg bg-white px-4 py-3 shadow-sm"
                        >
                          <p className="font-medium text-gray-900">
                            {getUserName(rsvp)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Declined */}
                <div className="rounded-xl border border-gray-200 bg-gray-100 p-5">

                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-gray-700">
                      Declined
                    </h3>

                    <span className="rounded-full bg-gray-200 px-3 py-1 text-sm font-bold text-gray-700">
                      {declinedRsvps.length}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    {declinedRsvps.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No responses
                      </p>
                    ) : (
                      declinedRsvps.map((rsvp) => (
                        <div
                          key={rsvp.id}
                          className="rounded-lg bg-white px-4 py-3 shadow-sm"
                        >
                          <p className="font-medium text-gray-900">
                            {getUserName(rsvp)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* Message */}
          {message && (
            <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-4 text-center text-sm font-medium text-gray-700">
              {message}
            </div>
          )}

        </section>
      </div>
    </main>
  );
}