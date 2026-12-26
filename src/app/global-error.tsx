'use client';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeContent: 'center', padding: 24, background: '#071a33', color: '#fff', fontFamily: 'Arial, sans-serif' }}>
        <h1>This page did not load</h1>
        <p>Try again, or email <a href="mailto:info@al-maseer.com" style={{ color: '#97c356' }}>info@al-maseer.com</a>.</p>
        <button type="button" onClick={reset} style={{ padding: '12px 24px', font: 'inherit', justifySelf: 'start' }}>Try again</button>
      </body>
    </html>
  );
}
