export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const response = await fetch(
      `http://backend:5000/api/events/${id}/rsvps`,
      {
        method: "GET",
        headers: {
          Cookie: request.headers.get("cookie") || "",
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return Response.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        message: "Failed to connect to backend",
      },
      {
        status: 500,
      }
    );
  }
}