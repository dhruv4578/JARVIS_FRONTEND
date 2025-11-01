export function createSocket(url) {
  const ws = new WebSocket(url);
  return ws;
}
