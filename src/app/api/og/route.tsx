import { ImageResponse } from 'next/og'

export const runtime = 'edge'

const siteUrl = 'https://mapmytimes.com'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const title = searchParams.get('title') || 'MapMyTimes'
  const subtitle = searchParams.get('subtitle') || "India's Voice, Your Story"

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 64,
          background: '#0E0E0E',
          color: '#F5F3EE',
        }}
      >
        <div style={{ fontSize: 18, letterSpacing: 3, textTransform: 'uppercase', opacity: 0.8 }}>
          {siteUrl.replace('https://', '')}
        </div>
        <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1, marginTop: 20 }}>
          {title}
        </div>
        <div style={{ fontSize: 28, marginTop: 24, opacity: 0.85 }}>
          {subtitle}
        </div>
        <div style={{ marginTop: 40, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 10, height: 10, borderRadius: 999, background: '#D9231B' }} />
          <div style={{ fontSize: 18, opacity: 0.9 }}>mapmytimes.com</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  )
}
