# Keep virtual tours out of search results

## What this is, and is not

**Is:** an `X-Robots-Tag: noindex` header on virtual tour folders, so search
engines drop them from results.

**Is not:** access control. Links keep working forever and can be shared
freely — that is deliberate. Tours are marketing assets your clients want
forwarded, and an expiring link would break that daily for no real gain.

## Why bother

The portfolio asks visitors to verify before it shows them work. If tours
are also listed in Google, someone can search their way to one and never
see the site, the gate, or the enquiry form. This closes that route without
affecting anyone you send a link to.

## Install

Hosts: `nsventures.in`, `nsventures.tech`, `nsventures.online`,
`nsventures.link`.

1. Merge `.htaccess` into the existing root `.htaccess` on each host. On a
   WordPress host it must go **above** the `# BEGIN WordPress` block.

2. Check it took, on a tour you know exists:

   ```
   curl -sI https://nsventures.tech/LnTMahimislandcove_VR/ | grep -i x-robots
   ```

   Expect `x-robots-tag: noindex, nofollow, noarchive`.

3. Check it did **not** take anywhere else — the homepage and any real page
   must have no such header, or you will deindex the site:

   ```
   curl -sI https://nsventures.in/ | grep -i x-robots
   ```

   Expect no output.

Start with `nsventures.link` — 23 tours, no WordPress, least to break.
`nsventures.in` last.

## About robots.txt

Do **not** add `Disallow` lines for the tours. `Disallow` stops a crawler
fetching the page, which also stops it ever seeing the `noindex` header —
so anything already indexed would be frozen in the index rather than
removed. The header alone does the job. Once Search Console shows the tours
gone, you may add `Disallow` to save crawl budget, but it buys little.

## Rollback

Delete the two blocks. Tours return to being indexable; nothing else
changes, and no file inside any tour folder is ever touched.

## Not tested against the live hosts

Written against what they report — PHP 8.1–8.3 behind Hostinger's CDN,
Pano2VR tours in top-level folders — but not run there, which is why step 3
exists.
