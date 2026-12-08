import { NextResponse } from 'next/server';

// Next.js's production server cannot match a plain comma in a request path to a file in public/
// (it can when the comma is written as %2C). Browsers send plain commas, so photos with a comma
// in the filename 404. Rewrite plain commas to %2C so those files are found.
export function proxy(request) {
  const url = request.nextUrl.clone();
  url.pathname = url.pathname.replace(/,/g, '%2C');
  return NextResponse.rewrite(url);
}

export const config = { matcher: '/data/:path*' };
