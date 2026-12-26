export default function MediaSlot({
  caption,
  subcaption,
  aspectRatio = '4 / 3',
  tone = 'forest',
  badge,
  imageSrc,
  imageWidth,
  imageHeight,
  imageFit = 'cover',
  imageBg,
  lightOverlay = false,
  imageObjectPosition = 'center',
  imageLoading = 'lazy',
  alt,
  accentOutline = false,
  showCaption = true,
  className = '',
  style = {},
}) {
  const tones = {
    forest: {
      bg: 'linear-gradient(145deg, #161B15 0%, #263B2B 55%, #3C5A3F 100%)',
      fg: '#F6F6F0',
      muted: 'rgba(246, 246, 240, 0.74)',
      border: 'rgba(200, 255, 46, 0.28)',
      watermark: 'rgba(200, 255, 46, 0.14)',
    },
    meadow: {
      bg: 'linear-gradient(145deg, #D9E6E4 0%, #E8F0E1 52%, #C5DEC0 100%)',
      fg: '#0E0F0C',
      muted: 'rgba(14, 15, 12, 0.72)',
      border: 'rgba(14, 15, 12, 0.22)',
      watermark: 'rgba(14, 15, 12, 0.1)',
    },
    sunset: {
      bg: 'linear-gradient(145deg, #E9C98B 0%, #F4E3D7 55%, #DFBF9B 100%)',
      fg: '#0E0F0C',
      muted: 'rgba(14, 15, 12, 0.74)',
      border: 'rgba(14, 15, 12, 0.22)',
      watermark: 'rgba(14, 15, 12, 0.11)',
    },
    twilight: {
      bg: 'linear-gradient(145deg, #D6D4E5 0%, #E5E4F0 58%, #C0C4DC 100%)',
      fg: '#0E0F0C',
      muted: 'rgba(14, 15, 12, 0.74)',
      border: 'rgba(14, 15, 12, 0.22)',
      watermark: 'rgba(14, 15, 12, 0.1)',
    },
    night: {
      bg: 'linear-gradient(145deg, #0E0F0C 0%, #1C201B 60%, #263B2B 100%)',
      fg: '#F6F6F0',
      muted: 'rgba(246, 246, 240, 0.74)',
      border: 'rgba(200, 255, 46, 0.3)',
      watermark: 'rgba(200, 255, 46, 0.14)',
    },
    lime: {
      bg: 'linear-gradient(145deg, #C8FF2E 0%, #A9E61E 60%, #8ACC10 100%)',
      fg: '#0E0F0C',
      muted: 'rgba(14, 15, 12, 0.78)',
      border: '#0E0F0C',
      watermark: 'rgba(14, 15, 12, 0.12)',
    },
    'celebrate-plum': {
      bg: 'linear-gradient(145deg, var(--celebrate-plum-dark, #32114A) 0%, var(--celebrate-plum, #4A1B6B) 62%, #6C2B9C 100%)',
      fg: 'var(--celebrate-ivory, #FAFAF9)',
      muted: 'rgba(250, 250, 249, 0.82)',
      border: 'var(--celebrate-gold, #E5B869)',
      watermark: 'rgba(229, 184, 105, 0.18)',
    },
    'celebrate-gold': {
      bg: 'linear-gradient(145deg, #D4A352 0%, var(--celebrate-gold, #E5B869) 55%, #F4D99B 100%)',
      fg: '#1A1A1A',
      muted: 'rgba(26, 26, 26, 0.78)',
      border: 'var(--celebrate-plum, #4A1B6B)',
      watermark: 'rgba(74, 27, 107, 0.14)',
    },
    'celebrate-ivory': {
      bg: 'linear-gradient(145deg, var(--celebrate-ivory, #FAFAF9) 0%, #F4D5D9 65%, #E8DCE8 100%)',
      fg: 'var(--celebrate-plum, #4A1B6B)',
      muted: 'rgba(74, 27, 107, 0.78)',
      border: 'var(--celebrate-plum, #4A1B6B)',
      watermark: 'rgba(74, 27, 107, 0.12)',
    },
  };

  const theme = tones[tone] || tones.forest;
  const watermarkText =
    badge && badge.length <= 3
      ? badge
      : (caption || 'SV')
          .replace(/[^A-Za-z0-9]/g, '')
          .slice(0, 2)
          .toUpperCase() || 'SV';

  const boxClasses = [
    'media-slot-box',
    imageSrc ? 'media-slot-box--photo' : '',
    imageSrc && imageFit === 'contain' ? 'media-slot-box--contain' : '',
    imageSrc && lightOverlay ? 'media-slot-box--light-overlay' : '',
    accentOutline ? 'media-slot-box--accent' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const metaColor = imageSrc ? (lightOverlay ? '#0E0F0C' : '#F6F6F0') : theme.fg;
  const subColor = imageSrc
    ? lightOverlay
      ? 'rgba(14, 15, 12, 0.72)'
      : 'rgba(246, 246, 240, 0.84)'
    : theme.muted;

  return (
    <figure className={`media-slot ${className}`.trim()} style={style}>
      <div
        className={boxClasses}
        style={{
          aspectRatio,
          background: imageBg || theme.bg,
          color: metaColor,
          borderColor: accentOutline ? 'var(--color-accent)' : theme.border,
        }}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            width={imageWidth}
            height={imageHeight}
            alt={alt || caption || 'Project visual'}
            className="media-slot-img"
            style={{ objectFit: imageFit, objectPosition: imageObjectPosition }}
            loading={imageLoading}
            decoding={imageLoading === 'eager' ? 'sync' : 'async'}
          />
        ) : (
          <>
            <div className="media-slot-grid" aria-hidden="true" />
            <span
              className="media-slot-watermark"
              aria-hidden="true"
              style={{ color: theme.watermark }}
            >
              {watermarkText}
            </span>
          </>
        )}
        <div className="media-slot-meta">
          {badge && <span className="media-slot-badge">{badge}</span>}
          <span className="media-slot-label">{caption || 'Featured Visual'}</span>
          {subcaption && (
            <span className="media-slot-sub" style={{ color: subColor }}>
              {subcaption}
            </span>
          )}
        </div>
      </div>
      {showCaption && caption && (
        <figcaption className="media-slot-caption">
          <span>{caption}</span>
          {subcaption && <span className="media-slot-caption-sub">{subcaption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
