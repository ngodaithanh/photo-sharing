export default async function fetchModel(url, options = {}) {
  const { body, ...request } = options;
  const init = { credentials: "same-origin", ...request };
  if (body instanceof FormData) {
    init.body = body;
  } else if (body !== undefined) {
    init.body = JSON.stringify(body);
    init.headers = { ...init.headers, "Content-Type": "application/json" };
  }
  const response = await fetch(`/api${url}`, init);
  if (!response.ok) {
    const error = new Error((await response.text()) || response.statusText);
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

export const imageUrl = (fileName) => `/api/images/${encodeURIComponent(fileName)}`;
