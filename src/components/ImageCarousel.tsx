import { useState } from 'react';

type ImageCarouselProps = {
  images: string[];
};

export function ImageCarousel({ images }: ImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="carousel carouselEmpty">
        <div className="imagePlaceholder">No image available</div>
      </div>
    );
  }

  return (
    <div className="carousel">
      <div className="carouselMain">
        {images.length > 1 && (
          <button
            className="carouselArrow carouselArrowLeft"
            onClick={() => setActiveIndex((i) => (i - 1 + images.length) % images.length)}
            aria-label="Previous image"
          >
            &#8249;
          </button>
        )}
        <img
          src={images[activeIndex]}
          alt={`Picture ${activeIndex + 1}`}
          className="carouselImage"
        />
        {images.length > 1 && (
          <button
            className="carouselArrow carouselArrowRight"
            onClick={() => setActiveIndex((i) => (i + 1) % images.length)}
            aria-label="Next image"
          >
            &#8250;
          </button>
        )}
      </div>
      {images.length > 1 && (
        <div className="carouselDots">
          {images.map((_, i) => (
            <button
              key={i}
              className={`carouselDot ${i === activeIndex ? 'carouselDotActive' : ''}`}
              onClick={() => setActiveIndex(i)}
              aria-label={`Go to picture ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
