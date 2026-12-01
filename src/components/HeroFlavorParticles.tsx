import { CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_PARTICLE_COUNT,
  FlavorParticle,
  FlavorParticleKind,
  generateFlavorParticles,
} from '../utils/flavorParticles';

interface HeroFlavorParticlesProps {
  activeFlavorId: string;
  transitionKey: number;
}

function ParticleGlyph({ kind }: { kind: FlavorParticleKind }) {
  switch (kind) {
    case 'mint-leaf':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full block drop-shadow-[0_4px_7px_rgba(8,36,20,0.3)]">
          {/* Botanical peppermint leaf with crisp rim highlight and deep forest contrast */}
          <path
            d="M34 6 C22 5 11 11 7 23 C6 27 6.5 31 8 34 C12 34.5 18 33.5 23 29.5 C31 23 35.5 14 34 6 Z"
            fill="#144D2C"
            stroke="#C7FAD6"
            strokeWidth="1.15"
            strokeOpacity="0.65"
          />
          <path
            d="M33 7.5 C23 7 13.5 12.5 9.5 23 C8.8 26 9 29 10 31.5 C16 25 24.5 17 33 7.5 Z"
            fill="#277A48"
          />
          <path
            d="M8.5 33.5 C15 26.5 23.5 18 32 8.5"
            fill="none"
            stroke="#D6FFE2"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M16 25 L13.5 18.5 M21.5 19.5 L19.5 13.5 M21.5 19.5 L27.5 19"
            fill="none"
            stroke="#B9F7CC"
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.9"
          />
        </svg>
      );

    case 'choc-shard':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full block drop-shadow-[0_4px_6px_rgba(16,8,4,0.26)]">
          {/* Hand-shattered 70% dark chocolate flake with crisp bevel */}
          <polygon points="8,5 28,9 32,24 19,32 5,25 4,14" fill="#2A1710" />
          <polygon points="8,5 28,9 21,18 4,14" fill="#46281C" />
          <polygon points="28,9 32,24 21,18" fill="#371E14" />
          <path
            d="M9.5 7.5 L25 10.5"
            stroke="#7B503B"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      );

    case 'berry-slice':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full block drop-shadow-[0_4px_7px_rgba(88,12,30,0.24)]">
          {/* Fresh halved Nordic strawberry with ruby rim, pale blush core, seeds & green calyx */}
          <path
            d="M20 35 C12 31 6.5 22 8 14 C9.2 8.5 14.5 7 20 8.5 C25.5 7 30.8 8.5 32 14 C33.5 22 28 31 20 35 Z"
            fill="#9B1637"
          />
          <path
            d="M20 31 C14.5 27.5 11 21 12 15.2 C12.8 11.8 16.5 11 20 12.2 C23.5 11 27.2 11.8 28 15.2 C29 21 25.5 27.5 20 31 Z"
            fill="#E04268"
          />
          <path
            d="M20 26.5 C17 24.2 15.2 20 16 16.5 C16.6 14.5 18.4 14 20 14.8 C21.6 14 23.4 14.5 24 16.5 C24.8 20 23 24.2 20 26.5 Z"
            fill="#FDE3EA"
            opacity="0.88"
          />
          {/* Green leafy crown */}
          <path
            d="M14 9 C16 6.5 18.5 6.5 20 8.5 C21.5 6.5 24 6.5 26 9 C23.5 9.8 21.8 10.2 20 10.5 C18.2 10.2 16.5 9.8 14 9 Z"
            fill="#2E7D4A"
          />
          {/* Tiny golden strawberry seeds */}
          <g fill="#F8D88B">
            <ellipse cx="13.5" cy="18" rx="0.9" ry="1.3" transform="rotate(-14 13.5 18)" />
            <ellipse cx="26.5" cy="18" rx="0.9" ry="1.3" transform="rotate(14 26.5 18)" />
            <ellipse cx="15.5" cy="24.5" rx="0.9" ry="1.3" transform="rotate(-22 15.5 24.5)" />
            <ellipse cx="24.5" cy="24.5" rx="0.9" ry="1.3" transform="rotate(22 24.5 24.5)" />
            <ellipse cx="20" cy="29.5" rx="0.85" ry="1.2" />
          </g>
        </svg>
      );

    case 'berry-bit':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full block drop-shadow-[0_3px_6px_rgba(88,12,30,0.24)]">
          {/* Plump ruby berry compote jewel & bright sheen */}
          <path
            d="M16 4 C22 8.5 26 14 25 20.5 C24.2 25.5 20.4 28.5 16 28.5 C11.6 28.5 7.8 25.5 7 20.5 C6 14 10 8.5 16 4 Z"
            fill="#7D102C"
          />
          <path
            d="M16 6.5 C20.5 10.5 23 15 22.2 20 C21.6 23.6 19 25.8 16 25.8 C13 25.8 10.4 23.6 9.8 20 C9 15 11.5 10.5 16 6.5 Z"
            fill="#C12149"
          />
          <ellipse cx="13" cy="15.5" rx="2.1" ry="4.2" transform="rotate(-16 13 15.5)" fill="#FFD5E0" opacity="0.7" />
        </svg>
      );

    case 'caramel-drop':
      return (
        <svg viewBox="0 0 38 38" className="w-full h-full block drop-shadow-[0_4px_7px_rgba(68,36,10,0.26)]">
          {/* Glossy copper-kettle amber caramel droplet */}
          <path
            d="M19 4 C24 12.5 30 17.8 29.2 24.5 C28.5 30.2 24.2 34 19 34 C13.8 34 9.5 30.2 8.8 24.5 C8 17.8 14 12.5 19 4 Z"
            fill="#763A10"
          />
          <path
            d="M19 7.2 C22.8 14 27 18.5 26.4 24 C25.9 28.5 22.8 31.2 19 31.2 C15.2 31.2 12.1 28.5 11.6 24 C11 18.5 15.2 14 19 7.2 Z"
            fill="#B5621D"
          />
          <path
            d="M14.5 22.5 C14.5 18 16.5 14.2 18.2 11.8"
            fill="none"
            stroke="#FCE1AE"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.78"
          />
          <circle cx="22.8" cy="26.5" r="1.7" fill="#FAD496" opacity="0.6" />
        </svg>
      );

    case 'salt-crystal':
      return (
        <svg viewBox="0 0 34 34" className="w-full h-full block drop-shadow-[0_3px_6px_rgba(70,44,18,0.22)]">
          {/* Faceted Nordic Læsø sea salt pyramid flake */}
          <polygon points="17,4 29,14 24,29 9,27 5,13" fill="#FFFBF0" opacity="0.94" />
          <polygon points="17,4 29,14 17,17" fill="#F2E2C4" opacity="0.85" />
          <polygon points="17,17 29,14 24,29" fill="#E3CCA6" opacity="0.75" />
          <polygon points="17,4 5,13 17,17" fill="#FFFFFF" opacity="0.95" />
          <polygon
            points="17,4 29,14 24,29 9,27 5,13"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.1"
            opacity="0.8"
          />
        </svg>
      );

    case 'vanilla-blossom':
      return (
        <svg viewBox="0 0 42 42" className="w-full h-full block drop-shadow-[0_4px_7px_rgba(24,62,84,0.2)]">
          {/* Delicate five-petal Madagascar vanilla orchid blossom */}
          <g fill="#FFF8E7">
            <ellipse cx="21" cy="10.5" rx="4.6" ry="8.5" />
            <ellipse cx="30.5" cy="17.5" rx="4.6" ry="8.5" transform="rotate(72 30.5 17.5)" />
            <ellipse cx="27" cy="29" rx="4.6" ry="8.5" transform="rotate(144 27 29)" />
            <ellipse cx="15" cy="29" rx="4.6" ry="8.5" transform="rotate(-144 15 29)" />
            <ellipse cx="11.5" cy="17.5" rx="4.6" ry="8.5" transform="rotate(-72 11.5 17.5)" />
          </g>
          <g fill="#F6E3B4" opacity="0.7">
            <ellipse cx="21" cy="14" rx="2.1" ry="4.4" />
            <ellipse cx="27.2" cy="18.6" rx="2.1" ry="4.4" transform="rotate(72 27.2 18.6)" />
            <ellipse cx="24.8" cy="25.8" rx="2.1" ry="4.4" transform="rotate(144 24.8 25.8)" />
            <ellipse cx="17.2" cy="25.8" rx="2.1" ry="4.4" transform="rotate(-144 17.2 25.8)" />
            <ellipse cx="14.8" cy="18.6" rx="2.1" ry="4.4" transform="rotate(-72 14.8 18.6)" />
          </g>
          <circle cx="21" cy="20.5" r="3.8" fill="#E3A84B" />
          <circle cx="21" cy="20.5" r="1.6" fill="#FFF7DF" />
        </svg>
      );

    case 'vanilla-pod':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full block drop-shadow-[0_4px_6px_rgba(18,46,64,0.24)]">
          {/* Curved dark Madagascar vanilla bean pod + tiny scraped caviar specks */}
          <path
            d="M8 31 C11 21 19 12 31 7 C32.8 6.4 34 7.8 33 9.4 C24 16 17 23.5 11.5 32.5 C10.4 34 7.5 32.8 8 31 Z"
            fill="#3B2316"
          />
          <path
            d="M11 29 C15 21 21.5 14.5 30.5 9.2"
            fill="none"
            stroke="#8B5E42"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.75"
          />
          <circle cx="28" cy="23" r="1.6" fill="#3B2316" />
          <circle cx="24" cy="27.5" r="1.2" fill="#2A170D" />
          <circle cx="31.5" cy="27" r="1.1" fill="#4B2E1E" />
        </svg>
      );

    case 'cookie-chunk':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full block drop-shadow-[0_4px_7px_rgba(32,14,8,0.28)]">
          {/* Dark Dutch-process cocoa wafer cookie chunk with cream layer peeking out */}
          <polygon points="7,12 24,5 34,16 29,33 11,31 5,21" fill="#26140D" />
          <polygon points="10,14 23,8.5 30.5,16.5 26.5,29.5 13,28" fill="#3C2217" />
          {/* Cream edge stripe */}
          <path
            d="M11 31 L29 33 L31 29.5 L12.5 27.8 Z"
            fill="#FFF6E2"
            opacity="0.92"
          />
          {/* Subtle wafer biscuit indentations */}
          <g fill="#1B0E08" opacity="0.85">
            <circle cx="16.5" cy="16.5" r="1.4" />
            <circle cx="23.5" cy="14.5" r="1.4" />
            <circle cx="20.5" cy="21.5" r="1.4" />
            <circle cx="26.5" cy="22" r="1.2" />
            <circle cx="15" cy="23" r="1.2" />
          </g>
        </svg>
      );

    case 'cookie-crumb':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full block drop-shadow-[0_3px_5px_rgba(32,14,8,0.24)]">
          {/* Dark cocoa cookie crumble & sweet cream fleck */}
          <polygon points="9,7 21,6 26,15 19,25 8,22 6,13" fill="#2B170F" />
          <polygon points="11,9 20,8.5 23,15 17.5,21.5 10.5,19.5" fill="#44271B" />
          <circle cx="24.5" cy="23.5" r="2.7" fill="#FFF7E5" opacity="0.88" />
          <circle cx="8" cy="25.5" r="1.5" fill="#321B12" />
        </svg>
      );
  }
}

interface ParticleLayerProps {
  particles: FlavorParticle[];
  isExiting?: boolean;
  isEntering?: boolean;
  layerTestId?: string;
}

function ParticleLayer({
  particles,
  isExiting = false,
  isEntering = false,
  layerTestId,
}: ParticleLayerProps) {
  return (
    <div
      data-testid={layerTestId}
      data-particle-flavor={particles[0]?.flavorId ?? ''}
      data-particle-count={particles.length}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        isExiting ? 'anim-particles-fade-out' : isEntering ? 'anim-particles-fade-in' : 'opacity-100'
      }`}
    >
      {particles.map((particle) => {
        const style: CSSProperties & Record<`--${string}`, string | number> = {
          left: `${particle.leftPercent}%`,
          width: `${particle.sizePx}px`,
          height: `${particle.sizePx}px`,
          animationDuration: `${particle.durationSec}s`,
          animationDelay: `${particle.delaySec}s`,
          filter: particle.blurPx > 0 ? `blur(${particle.blurPx}px)` : undefined,
          '--p-opacity': particle.opacity,
          '--sway-x': `${particle.swayPx}px`,
          '--drift-x': `${particle.driftPx}px`,
          '--rot-start': `${particle.rotStartDeg}deg`,
          '--rot-end': `${particle.rotEndDeg}deg`,
        };

        return (
          <span
            key={particle.id}
            data-particle-kind={particle.kind}
            className="flavor-particle-item absolute -top-14 block will-change-transform"
            style={style}
          >
            <ParticleGlyph kind={particle.kind} />
          </span>
        );
      })}
    </div>
  );
}

export function HeroFlavorParticles({ activeFlavorId, transitionKey }: HeroFlavorParticlesProps) {
  const activeParticles = useMemo(
    () => generateFlavorParticles(activeFlavorId, transitionKey, DEFAULT_PARTICLE_COUNT),
    [activeFlavorId, transitionKey]
  );

  const [exitingLayer, setExitingLayer] = useState<{
    key: string;
    particles: FlavorParticle[];
  } | null>(null);

  const prevRef = useRef<{ flavorId: string; key: number; particles: FlavorParticle[] }>({
    flavorId: activeFlavorId,
    key: transitionKey,
    particles: activeParticles,
  });
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (prevRef.current.flavorId !== activeFlavorId) {
      const outgoing = prevRef.current;
      setExitingLayer({
        key: `exit-${outgoing.flavorId}-${outgoing.key}`,
        particles: outgoing.particles,
      });

      if (fadeTimerRef.current) {
        window.clearTimeout(fadeTimerRef.current);
      }
      fadeTimerRef.current = window.setTimeout(() => {
        setExitingLayer(null);
      }, 540);
    }

    prevRef.current = {
      flavorId: activeFlavorId,
      key: transitionKey,
      particles: activeParticles,
    };
  }, [activeFlavorId, transitionKey, activeParticles]);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) {
        window.clearTimeout(fadeTimerRef.current);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[3] overflow-hidden"
    >
      {exitingLayer && (
        <ParticleLayer key={exitingLayer.key} particles={exitingLayer.particles} isExiting />
      )}
      <ParticleLayer
        key={`active-${activeFlavorId}-${transitionKey}`}
        particles={activeParticles}
        isEntering={transitionKey > 0}
        layerTestId="hero-flavor-particles"
      />
    </div>
  );
}
