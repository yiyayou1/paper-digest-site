import worker from "../worker/index.js";

export const config = { runtime: "edge" };

export default function handler(request) {
  return worker.fetch(request);
}
