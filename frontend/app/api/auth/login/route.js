export async function POST(request) {
  try {
    const body = await request.json();

    const response = await fetch("http://backend:5000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    const headers = new Headers({
      "Content-Type": "application/json",
    });

    const setCookie = response.headers.get("set-cookie");

    if (setCookie) {
      headers.set("Set-Cookie", setCookie);
    }

    return new Response(JSON.stringify(data), {
      status: response.status,
      headers,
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