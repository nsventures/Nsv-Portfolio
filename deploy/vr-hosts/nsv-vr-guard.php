<?php
/**
 * Gatekeeper for the virtual tours.
 *
 * Until now every tour was world-readable: nsventures.in/<Tour>/ returned
 * 200 to anyone, so the access gate on the portfolio only hid the address,
 * not the tour. Anybody who had been given a link once could keep it, pass
 * it on, and search engines were free to index the lot.
 *
 * A tour is now reached with a link the portfolio signs and that stops
 * working after a while. The signature is an HMAC over the tour folder and
 * an expiry, so a link cannot be edited into a different tour or a later
 * date without the secret.
 *
 * What this does NOT do, stated plainly: once a visitor is inside, the
 * panorama tiles are ordinary files their browser can fetch, and a
 * determined person can save them. Shared hosting cannot prevent that
 * without proxying every tile through PHP, which would make the tours
 * crawl. The goal here is that tours are not publicly browsable, not
 * indexable, and not shareable forever — not that the images become
 * impossible to copy.
 *
 * Install: see README.md in this folder.
 */

// Must match ACCESS_TOKEN_SECRET (or OTP_HASH_SECRET) in Supabase.
$SECRET = getenv('NSV_VR_SECRET');
if (!$SECRET) {
    // Fallback for hosts with no env support — replace, then chmod 600.
    $SECRET = '';
}

$GRACE_SECONDS = 60 * 60 * 6;  // how long a tour stays open once entered

function deny($code, $message) {
    http_response_code($code);
    header('Content-Type: text/html; charset=utf-8');
    header('X-Robots-Tag: noindex, nofollow');
    echo '<!doctype html><meta name="robots" content="noindex,nofollow">';
    echo '<title>Tour unavailable</title>';
    echo '<div style="font:16px/1.6 system-ui;max-width:34rem;margin:18vh auto;padding:0 1.5rem;text-align:center">';
    echo '<h1 style="font-size:1.4rem">' . htmlspecialchars($message) . '</h1>';
    echo '<p style="color:#555">Ask for a fresh link, or browse the work at ';
    echo '<a href="https://www.nsventures.in/vr">nsventures.in</a>.</p></div>';
    exit;
}

function valid_signature($tour, $exp, $sig, $secret) {
    if (!$secret) return false;
    if (!ctype_digit((string) $exp)) return false;
    if ((int) $exp < time()) return false;
    $expected = hash_hmac('sha256', $tour . '|' . $exp, $secret);
    // Constant time: a fast reject leaks where the comparison failed.
    return hash_equals($expected, (string) $sig);
}

$tour = isset($_GET['tour']) ? basename((string) $_GET['tour']) : '';
if ($tour === '' || !is_dir(__DIR__ . '/' . $tour)) {
    deny(404, 'That tour does not exist.');
}

$cookieName = 'nsv_vr_' . substr(hash('sha256', $tour), 0, 12);
$authorised = false;

// A freshly signed link.
if (isset($_GET['e'], $_GET['s']) && valid_signature($tour, $_GET['e'], $_GET['s'], $SECRET)) {
    $authorised = true;
    $until = min((int) $_GET['e'], time() + $GRACE_SECONDS);
    setcookie($cookieName, (string) $until . '.' . hash_hmac('sha256', $tour . '|' . $until, $SECRET), [
        'expires'  => $until,
        'path'     => '/' . $tour . '/',
        'secure'   => true,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
} elseif (isset($_COOKIE[$cookieName])) {
    // Already inside: a reload or a deep link within the same tour.
    $parts = explode('.', (string) $_COOKIE[$cookieName], 2);
    if (count($parts) === 2 && valid_signature($tour, $parts[0], $parts[1], $SECRET)) {
        $authorised = true;
    }
}

if (!$authorised) {
    deny(403, 'This tour link has expired.');
}

$index = __DIR__ . '/' . $tour . '/index.html';
if (!is_file($index)) {
    deny(404, 'That tour does not exist.');
}

header('Content-Type: text/html; charset=utf-8');
header('X-Robots-Tag: noindex, nofollow, noarchive');
header('Cache-Control: private, no-store');
readfile($index);
