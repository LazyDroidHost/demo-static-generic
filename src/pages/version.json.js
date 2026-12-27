import { build } from "../lib/build.js";

export const GET = () => new Response(JSON.stringify(build), { headers: { "Content-Type": "application/json" } });
