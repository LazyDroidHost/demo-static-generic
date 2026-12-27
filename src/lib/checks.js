// What this site needs from the server that hosts it. The Checks page runs these in the browser,
// and scripts/check-host.mjs runs the same list from a terminal.

const get = (url, headers = {}) => fetch(url, { headers, cache: "no-store", redirect: "follow" });

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

export const checks = [
  {
    name: "The home page and version.json are from the same release",
    async run(base) {
      const info = await (await get(new URL("/version.json", base))).json();
      const home = await (await get(new URL("/", base))).text();
      const shown = home.match(/data-version="([^"]+)"/)?.[1];
      expect(shown === info.version, `the page says ${shown}, version.json says ${info.version}`);
      return info.version;
    },
  },
  {
    name: "Folder addresses serve their index.html",
    async run(base) {
      const res = await get(new URL("/guide/nested/", base));
      expect(res.status === 200, `got HTTP ${res.status}`);
      expect((await res.text()).includes('data-page="nested"'), "got a different page");
    },
  },
  {
    name: "A folder address without its slash works too",
    async run(base) {
      const res = await get(new URL("/guide/nested", base));
      expect(res.status === 200, `got HTTP ${res.status}`);
    },
  },
  {
    name: "Missing pages answer 404 with this site's own 404 page",
    async run(base) {
      const res = await get(new URL("/no-such-page/", base));
      expect(res.status === 404, `got HTTP ${res.status}`);
      expect((await res.text()).includes('data-page="404"'), "got the server's own error page");
    },
  },
  {
    name: "Files have the right content type",
    async run(base) {
      const css = (await (await get(new URL("/", base))).text()).match(/\/_astro\/[^"]+\.css/)?.[0];
      expect(css, "the home page has no stylesheet");
      const wanted = { "/": "text/html", [css]: "text/css", "/version.json": "application/json" };
      for (const [path, type] of Object.entries(wanted)) {
        const got = (await get(new URL(path, base))).headers.get("content-type") ?? "none";
        expect(got.startsWith(type), `${path} is ${got}, not ${type}`);
      }
    },
  },
  {
    name: "Unchanged files answer 304 instead of being sent again",
    async run(base) {
      const url = new URL("/favicon.svg", base);
      const etag = (await get(url)).headers.get("etag");
      expect(etag, "no ETag header");
      const res = await get(url, { "If-None-Match": etag });
      expect(res.status === 304, `got HTTP ${res.status}`);
    },
  },
  {
    name: "Part of a file can be requested (video seeking, resumed downloads)",
    async run(base) {
      const res = await get(new URL("/files/range.txt", base), { Range: "bytes=2-5" });
      expect(res.status === 206, `got HTTP ${res.status}`);
      const body = await res.text();
      expect(body === "2345", `got ${JSON.stringify(body)}`);
    },
  },
  {
    name: "File names with spaces and accents survive the zip",
    async run(base) {
      const res = await get(new URL("/files/café menu.txt", base));
      expect(res.status === 200, `got HTTP ${res.status}`);
      expect((await res.text()).startsWith("Un café"), "got a different file");
    },
  },
  {
    name: "Paths can't leave the site's folder",
    async run(base) {
      const res = await get(new URL("/files/..%2f..%2f..%2f..%2f..%2fetc%2fhosts", base));
      expect(res.status >= 400 && res.status < 500, `got HTTP ${res.status}`);
    },
  },
];
