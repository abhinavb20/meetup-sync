export async function POST(request) {
  try {
    const response = await fetch(
      "http://backend:5000/api/auth/logout",
      {
        method: "POST",
        headers: {
          Cookie: request.headers.get("cookie") || "",
        },
      }
    );

    const data = await response.json();

    const result = Response.json(data, {
      status: response.status,
    });

    const setCookie = response.headers.get("set-cookie");

    if (setCookie) {
      result.headers.set("set-cookie", setCookie);
    }

    return result;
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