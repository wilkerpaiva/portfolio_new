import { ImageResponse } from 'next/og';
import { WILKER_PROFILE } from '@/data/profile';
import {
  WILKER_WORDMARK_PATHS,
  WILKER_WORDMARK_VIEWBOX,
} from '@/components/ui/WilkerWordmark';

export const alt = `${WILKER_PROFILE.name} — ${WILKER_PROFILE.role}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0A0A0A',
          backgroundImage:
            'radial-gradient(circle at 50% 44%, rgba(247, 246, 242, 0.14) 0%, rgba(10, 10, 10, 0) 62%)',
          color: '#F7F6F2',
          padding: '52px 64px',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Top editorial bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 255, 255, 0.16)',
            paddingBottom: '20px',
            fontSize: '15px',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'rgba(247, 246, 242, 0.66)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '9999px',
                backgroundColor: '#E85D2A',
                display: 'flex',
              }}
            />
            <span>PORTFÓLIO AUDIOVISUAL · SHOWREEL</span>
          </div>
          <span>[ {WILKER_PROFILE.locationFull} ]</span>
        </div>

        {/* Center Monumental WILKER Vector Wordmark */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            padding: '28px 0',
          }}
        >
          <svg
            viewBox={WILKER_WORDMARK_VIEWBOX}
            width="920"
            height="177"
            fill="#FFFFFF"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d={WILKER_WORDMARK_PATHS.W} />
            <path d={WILKER_WORDMARK_PATHS.I} />
            <path d={WILKER_WORDMARK_PATHS.L} />
            <path d={WILKER_WORDMARK_PATHS.KStem} />
            <path d={WILKER_WORDMARK_PATHS.KChevron} />
            <path d={WILKER_WORDMARK_PATHS.E} />
            <path fillRule="evenodd" d={WILKER_WORDMARK_PATHS.R} />
          </svg>
        </div>

        {/* Bottom HUD */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255, 255, 255, 0.16)',
            paddingTop: '24px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span
              style={{
                fontSize: '14px',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'rgba(247, 246, 242, 0.66)',
              }}
            >
              {WILKER_PROFILE.roleUpper}
            </span>
            <span style={{ fontSize: '22px', color: '#F7F6F2', fontWeight: 500 }}>
              {WILKER_PROFILE.tagline}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: '6px',
            }}
          >
            <span
              style={{
                fontSize: '14px',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'rgba(247, 246, 242, 0.66)',
              }}
            >
              {WILKER_PROFILE.locationShort}
            </span>
            <span style={{ fontSize: '20px', color: '#F7F6F2' }}>
              {WILKER_PROFILE.experienceSummary}
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
