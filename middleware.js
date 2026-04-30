export const config = {
  matcher: ['/((?!login\\.html|api/|favicon\\.ico).*)'],
};

export default function middleware(request) {
  const url = new URL(request.url);
  const expected = process.env.VIEWER_PIN;

  // If no PIN is configured, allow through (dev fallback)
  if (!expected) return;

  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)vs=([^;]+)/);
  const session = match ? decodeURIComponent(match[1]) : null;

  if (session === expected) return; // authorized

  const loginUrl = new URL('/login.html', url.origin);
  loginUrl.searchParams.set('next', url.pathname);
  return Response.redirect(loginUrl.toString(), 302);
}
