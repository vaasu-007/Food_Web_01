import React, { useState } from 'react';
import { FALLBACK_FOOD_SVG } from '../../data/mockData';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const FoodImage: React.FC<FoodImageProps> = ({ src, alt, className = '' }) => {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_FOOD_SVG);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_FOOD_SVG) setImgSrc(FALLBACK_FOOD_SVG);
      }}
      className={`object-cover ${className}`}
    />
  );
};
