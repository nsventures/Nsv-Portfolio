# Virtual tour access control

## The problem this fixes

Every tour was world-readable. `https://nsventures.in/<Tour>/` returned 200
to anyone, with no `noindex`. The access gate on the portfolio only ever hid
the *address* — it never protected the tour. Anyone given a link once kept
it forever and could pass it on, and search engines were free to index all
312 of them.

## What this does, and what it does not

**Does:** a tour opens only from a link the portfolio signed, the link stops
working after two hours, a tour folder cannot be browsed or crawled from
outside, and tours are marked `noindex` so search engines drop them.

**Does not:** stop someone who is already inside a tour from saving the
panorama tiles. Their browser has to fetch those files to show the tour, and
preventing it on shared hosting would mean proxying every tile through PHP,
which would make the tours crawl. The aim is that tours are not public, not
indexed and not shareable forever — not that the images become uncopyable.

## Files

| File | Goes |
|---|---|
| `nsv-vr-guard.php` | document root of each tour host |
| `.htaccess` | merged into the existing root `.htaccess` |
| `robots-additions.txt` | appended to `robots.txt` — **but read the ordering note below** |

Hosts: `nsventures.in`, `nsventures.tech`, `nsventures.online`,
`nsventures.link`.

## Install, in the order that is safe

Do this on **`nsventures.link` first** — it has 23 tours and no WordPress —
then `.online`, `.tech`, and `nsventures.in` last, because that one is the
live marketing site.

1. **Set the secret.** The guard and Supabase must agree. In Supabase set
   `NSV_VR_SECRET` to a long random string:
   `npx supabase secrets set NSV_VR_SECRET="$(openssl rand -hex 32)"`
   Put the same value in the host's environment, or failing that into
   `$SECRET` at the top of `nsv-vr-guard.php` and `chmod 600` the file.
   If the secret is missing on either side the portfolio keeps handing out
   plain links, so a half-finished install degrades to today's behaviour
   rather than breaking the tours.

2. **Upload `nsv-vr-guard.php`** to the document root.

3. **Merge the `.htaccess`.** On a WordPress host these rules must sit
   **above** the `# BEGIN WordPress` block. The rules only fire for folders
   containing `pano2vr_player.js`, so WordPress directories are untouched —
   that test is the reason this is safe to put at the root at all.

4. **Test one tour before moving on.** Open a tour from the portfolio: it
   should load. Open the same address with the `?e=&s=` stripped: it should
   say the link has expired. Open a tile directly in a private window, e.g.
   `/<Tour>/pano2vr_player.js`: it should be forbidden.

5. **Deploy the `portfolio-viewer` function** so links come out signed:
   `npx supabase functions deploy portfolio-viewer`

6. **robots.txt last, and only after Google has recrawled.** `Disallow`
   stops a crawler fetching the page, which also stops it seeing the
   `noindex` header — so adding it now would freeze already-indexed tours in
   the index. Ship the header, wait for them to drop out of search, then
   append these lines.

## Rollback

Remove the rules from `.htaccess`. Tours go back to being public
immediately; nothing about the tours themselves is modified, and no file
inside a tour folder is touched.

## Not tested against the live hosts

Written against what the hosts report — PHP 8.1–8.3 behind Hostinger's CDN,
Pano2VR tours in top-level folders — but not run there, because that needs
hosting access. Step 4 exists for that reason: prove it on one tour on the
quietest domain before it goes near `nsventures.in`.
