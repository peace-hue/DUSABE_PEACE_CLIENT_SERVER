
async function proxyRequest(request, context) {
  const { path } = await context.params;

  const search = new URL(request.url).search;
  const target = `http://127.0.0.1:8001/api/${path.join("/")}/${search}`;

  const options = {
    method: request.method,
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    options.body = await request.text();
  }

  try {
    const response = await fetch(target, options);
    const data = await response.text();

    return new Response(data, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") || "application/json",
      },
    });
  } catch (error) {
    return Response.json(
      { detail: "Could not connect to the Django backend." },
      { status: 502 }
    );
  }
}

export {
  proxyRequest as GET,
  proxyRequest as POST,
  proxyRequest as PATCH,
  proxyRequest as DELETE,
};
