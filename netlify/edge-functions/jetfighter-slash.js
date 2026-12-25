// The game resolves assets and multiplayer requests relative to its page.
// Netlify redirect rules alone treat both trailing-slash variants alike.
export default function handler(request, context) {
  const url = new URL(request.url);
  if (url.pathname !== '/jetfighter') return context.next();
  url.pathname = '/jetfighter/';
  return Response.redirect(url, 307);
}

export const config = { path: '/jetfighter' };
