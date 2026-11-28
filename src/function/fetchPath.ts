async function fetchPath(url: string): Promise<string | null> {
  const response = await fetch(url).catch(() => null);
  if (response?.ok !== true) {
    console.error(response == null ? error.unavailable.pathFetch(url) : error.upstream.pathFetch(url, response.status));
    return null;
  }
  return response.text();
}
