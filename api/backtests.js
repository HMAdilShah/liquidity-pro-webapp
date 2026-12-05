import { handle } from "../lib/observer.js";

export async function POST(request) {
  const url = new URL(request.url);
  const body = await request.text();
  return handle(new Request(new URL("/api/backtests", url.origin), { method: "POST", headers: request.headers, body }));
}
