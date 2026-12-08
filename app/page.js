import { redirect } from 'next/navigation';

// Fallback only: next.config.js already redirects "/" to the portal.
export default function Home() {
  redirect('/opgg-bri-portal.html');
}
