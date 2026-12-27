// What this build is. The release workflow sets SITE_VERSION to the tag.
export const build = {
  version: process.env.SITE_VERSION || "dev",
  commit: (process.env.GITHUB_SHA || "").slice(0, 7) || "local",
  builtAt: new Date().toISOString(),
};
