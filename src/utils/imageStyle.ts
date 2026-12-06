import type { CSSProperties } from 'react';
import { ImageFitMode, ImageTransform } from '../types/portfolio';

export function getImageRenderProps(
  transform?: ImageTransform,
  fallbackFit: ImageFitMode = 'cover'
): { objectClass: string; style: CSSProperties } {
  const fitMode = transform?.fitMode ?? fallbackFit;
  const posX = transform?.posX ?? 50;
  const posY = transform?.posY ?? 50;
  const scale = transform?.scale ?? 1;
  const rotation = transform?.rotation ?? 0;

  return {
    objectClass: fitMode === 'contain' ? 'object-contain' : 'object-cover',
    style: {
      objectPosition: `${posX}% ${posY}%`,
      transform: `scale(${scale}) rotate(${rotation}deg)`,
      transformOrigin: 'center center',
    },
  };
}
