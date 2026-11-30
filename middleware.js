// Show the email gate until the visitor has entered an email.
export const config = { matcher: ['/', '/index.html', '/Culvay-Sales-Deck.pdf'] };

export default function middleware(request) {
  const cookie = request.headers.get('cookie') || '';
  if (/(?:^|;\s*)culvay_access=1(?:;|$)/.test(cookie)) {
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }
  const url = new URL('/gate.html', request.url);
  return new Response(null, { headers: { 'x-middleware-rewrite': url.toString() } });
}
