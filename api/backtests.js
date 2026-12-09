import { handle } from "../lib/observer.js";

export default {
  fetch(request) {
    return handle(new Request(new URL("/api/backtests", request.url), request));
  },
};
