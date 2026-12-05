import { handle } from "../../lib/observer.js";

export async function GET(request) {
  return handle(request);
}
