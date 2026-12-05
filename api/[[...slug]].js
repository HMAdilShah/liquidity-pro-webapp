import { handle } from "../lib/observer.js";

export async function GET(request) {
  return handle(request);
}

export async function POST(request) {
  return handle(request);
}
