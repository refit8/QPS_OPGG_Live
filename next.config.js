/** @type {import('next').NextConfig} */
module.exports = {
  // The portal is plain HTML/JS/CSS served from public/. Next.js has no page at "/",
  // so send the bare address to the portal page (same job index.html did on static hosting).
  async redirects() {
    return [{ source: '/', destination: '/opgg-bri-portal.html', permanent: true }];
  },
};
