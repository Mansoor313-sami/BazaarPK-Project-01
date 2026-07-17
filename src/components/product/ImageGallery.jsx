import { useState } from 'react';

export default function ImageGallery({ product }) {
  const images = product.images?.length ? product.images : [product.thumbnail];
  const [current, setCurrent] = useState(images[0]);
  return (
    <div className="gallery">
      <img className="main-image" src={current} alt={product.title} loading="lazy" />
      <div className="thumbs">
        {images.map((image) => <button className={image === current ? 'active' : ''} key={image} onClick={() => setCurrent(image)}><img src={image} alt="" /></button>)}
      </div>
    </div>
  );
}
