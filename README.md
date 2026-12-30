# LazyDroidHostDemo

A small [Astro](https://astro.build) site that publishes itself as a GitHub release. It is the demo and
the test site for [LazyDroidHost](https://github.com/LazyDroidHost/lazy-droid-host), an Android app
that serves websites from a phone and installs each new release by itself.

You can use it as a starting point for your own site.

## Release a new version

```sh
git tag v1.0.0
git push origin v1.0.0
```

The [release workflow](.github/workflows/release.yml) builds the site and publishes a release with two files:

| File | What it is |
| --- | --- |
| `site.zip` | The built site, with `index.html` at the top of the zip |
| `SHA256SUMS.txt` | Its checksum |

The newest full release is always at
`https://github.com/LazyDroidHost/demo-static-generic/releases/latest/download/site.zip`.
A tag with a hyphen, such as `v1.1.0-beta.1`, becomes a pre-release, which isn't "latest".

You can also create the release on github.com with a new tag. The workflow then adds the files to it a
minute or so later.

## Use it for your own Astro site

1. Copy `.github/workflows/release.yml` and `scripts/package.sh` into your repository.
2. Add `"package": "scripts/package.sh"` to the `scripts` in your `package.json`.
3. Remove the "Check the files in the zip" step, which tests this demo's own pages.
4. Push a `v*` tag.

Any other static site generator works too. [Bring your own](https://github.com/LazyDroidHost/lazy-droid-host/blob/main/docs/BRING-YOUR-OWN.md)
says what fits, and has a text for AI agents. The rules for the zip are in
[Site package format](https://github.com/LazyDroidHost/lazy-droid-host/blob/main/docs/SITE-PACKAGE.md).

## Development

Needs Node.js 22.23.4 or newer.

```sh
npm ci
npm run dev                # http://localhost:4321
npm run build              # builds dist/
npm run package            # packs dist/ into release/site.zip
npm run test-package       # unpacks the zip, serves it, and checks it
```

## Check a server

The site's **Checks** page tests the server it came from: 404 pages, content types, `304` answers,
partial downloads and more. The same checks run from a terminal:

```sh
npm run check-host -- https://demo.example.com
```

## License

[0BSD](LICENSE): copy anything here, no credit needed.
