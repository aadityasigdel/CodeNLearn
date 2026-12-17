// Helpers for reading Set-Cookie headers off Supertest responses.

// Returns the full "name=value; Attr; Attr" string for the named cookie, or undefined.
export function findSetCookie(res, name) {
    const headers = [].concat(res.headers["set-cookie"] ?? []);
    return headers.find((header) => header.startsWith(`${name}=`));
}

// "refresh_token=abc; Path=/api/auth; HttpOnly" -> "refresh_token=abc" (what a browser sends back in `Cookie`).
export function cookiePair(setCookie) {
    return setCookie.split(";")[0];
}

// "refresh_token=abc; Path=/api/auth; HttpOnly" -> "abc"
export function cookieValue(setCookie) {
    const pair = cookiePair(setCookie);
    return pair.slice(pair.indexOf("=") + 1);
}
