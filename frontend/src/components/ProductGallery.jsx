import React, { useState } from 'react';
import { ZoomIn, Eye, Image as ImageIcon } from 'lucide-react';

const ProductGallery = ({ mainImage, images = [], productName }) => {
  const allImages = images && images.length > 0 ? images : [mainImage];
  const [selectedImg, setSelectedImg] = useState(allImages[0] || mainImage);
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="product-gallery-container">
      <div className="main-image-frame" onClick={() => setShowModal(true)}>
        <img src={selectedImg} alt={productName} className="main-gallery-img" />
        <button className="zoom-hover-btn" title="Click to zoom image">
          <ZoomIn size={18} /> Zoom
        </button>
      </div>

      {allImages.length > 1 && (
        <div className="thumbnails-row">
          {allImages.map((img, idx) => (
            <div
              key={idx}
              className={`thumbnail-box ${selectedImg === img ? 'active' : ''}`}
              onClick={() => setSelectedImg(img)}
            >
              <img src={img} alt={`${productName} thumbnail ${idx + 1}`} />
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="lightbox-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-lightbox-btn" onClick={() => setShowModal(false)}>✕</button>
            <img src={selectedImg} alt={productName} className="lightbox-img" />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
