import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productService, cartService, wishlistService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWebSocket } from '../../context/WebSocketContext';
import toast from 'react-hot-toast';
import { ShoppingCart, ArrowLeft, Loader2, CheckCircle, Package, Heart, Zap, Plus, Minus, ShieldCheck, ShoppingBag } from 'lucide-react';
import { formatPrice } from '../../utils/format';
import ProductGallery from '../../components/ProductGallery';
import VariantSelector from '../../components/VariantSelector';
import ProductInfo from '../../components/ProductInfo';
import PriceDisplay from '../../components/PriceDisplay';
import BuyNowModal from '../../components/BuyNowModal';

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=500&h=400&fit=crop';

const ProductDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { lastMessage } = useWebSocket();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [showBuyNowModal, setShowBuyNowModal] = useState(false);
  const [priceFlash, setPriceFlash] = useState(false);
  
  const [wishlisted, setWishlisted] = useState(false);
  const [wishLoading, setWishLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const prod = await productService.getProduct(id);
        setProduct(prod);

        // Parse variants
        if (prod.variants && prod.variants.length > 0) {
          setVariants(prod.variants);
          const activeVar = prod.variants.find(v => v.stock > 0) || prod.variants[0];
          setSelectedVariant(activeVar);
        } else {
          setVariants([]);
          setSelectedVariant(null);
        }

        // Parse specs
        let specsObj = {};
        if (prod.specifications) {
          try { specsObj = typeof prod.specifications === 'string' ? JSON.parse(prod.specifications) : prod.specifications; } catch {}
        }
        prod.specsObj = specsObj;

        // Related products
        const rel = await productService.getProducts({ category: prod.category });
        setRelated(rel.filter(p => p.id !== parseInt(id)).slice(0, 4));
      } catch (err) {
        toast.error('Failed to load product details');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const wl = await wishlistService.getWishlist(user.id);
        setWishlisted(wl.some(item => item.product_id === parseInt(id)));
      } catch {}
    })();
  }, [user, id]);

  const toggleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setWishLoading(true);
    try {
      if (wishlisted) {
        await wishlistService.removeFromWishlist(user.id, parseInt(id));
        setWishlisted(false);
        toast('Removed from wishlist');
      } else {
        await wishlistService.addToWishlist(user.id, parseInt(id));
        setWishlisted(true);
        toast.success('Added to wishlist');
      }
    } catch {}
    setWishLoading(false);
  };

  useEffect(() => {
    if (!lastMessage || !product) return;
    const msg = lastMessage;

    if (msg.type === 'price_update' && msg.updates) {
      const update = msg.updates.find(u => u.product_id === product.id);
      if (update) {
        setProduct(prev => ({ ...prev, current_price: update.new_price }));
        setPriceFlash(true);
        setTimeout(() => setPriceFlash(false), 1500);
      }
    }
  }, [lastMessage, product?.id]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const maxStock = selectedVariant ? selectedVariant.stock : (product.available_stock || product.stock);
    if (maxStock === 0) {
      toast.error('Product is out of stock');
      return;
    }
    setAdding(true);
    try {
      await addToCart(product.id, quantity, selectedVariant?.id);
      setAdded(true);
      toast.success(`Added ${quantity} item(s) to cart!`);
      setTimeout(() => setAdded(false), 2500);
    } catch (err) {
      toast.error(err.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleOpenBuyNow = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const maxStock = selectedVariant ? selectedVariant.stock : (product.available_stock || product.stock);
    if (maxStock === 0) {
      toast.error('Product is currently out of stock');
      return;
    }
    setShowBuyNowModal(true);
  };

  if (loading) {
    return (
      <div className="loading-spinner-wrapper">
        <Loader2 className="animate-spin" size={48} color="var(--secondary)" />
      </div>
    );
  }

  if (!product) return <div className="product-not-found">Product not found</div>;

  const currentAvailableStock = selectedVariant
    ? selectedVariant.stock
    : (product.available_stock || product.stock);
  const isOOS = currentAvailableStock === 0;

  // Images list
  let imageList = [product.image_url || DEFAULT_IMG];
  if (product.images) {
    try {
      const parsed = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
      if (Array.isArray(parsed) && parsed.length > 0) imageList = parsed;
    } catch {}
  }

  return (
    <div className="product-detail-page-container">
      <Link to="/" className="back-link-btn">
        <ArrowLeft size={18} /> Back to Products
      </Link>

      <div className="product-detail-layout-grid">
        {/* Gallery */}
        <div className="gallery-column">
          <ProductGallery
            mainImage={product.image_url || DEFAULT_IMG}
            images={imageList}
            productName={product.name}
          />
        </div>

        {/* Product Details & Actions */}
        <div className="details-column">
          <ProductInfo
            product={product}
            specifications={product.specsObj}
          />

          <div className="price-box-card">
            <PriceDisplay
              basePrice={product.base_price}
              currentPrice={product.current_price}
              variantModifier={selectedVariant ? selectedVariant.price_modifier : 0}
              isWsPulse={priceFlash}
            />
          </div>

          {/* Variant Selector */}
          {variants.length > 0 && (
            <VariantSelector
              variants={variants}
              selectedVariant={selectedVariant}
              onSelectVariant={(v) => {
                setSelectedVariant(v);
                setQuantity(1);
              }}
            />
          )}

          {/* Inventory Stock Status */}
          <div className="inventory-stock-bar">
            {isOOS ? (
              <span className="stock-pill oos">Out of Stock</span>
            ) : currentAvailableStock < 5 ? (
              <span className="stock-pill urgent">Only {currentAvailableStock} left in stock — order soon!</span>
            ) : (
              <span className="stock-pill in-stock">In Stock ({currentAvailableStock} units available)</span>
            )}
          </div>

          {/* Quantity Selector */}
          {!isOOS && (
            <div className="quantity-selector-row">
              <label>Quantity:</label>
              <div className="quantity-controls-box">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                >
                  <Minus size={14} />
                </button>
                <span className="qty-value">{quantity}</span>
                <button
                  type="button"
                  disabled={quantity >= currentAvailableStock}
                  onClick={() => setQuantity(prev => Math.min(currentAvailableStock, prev + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Actions: Add to Cart, Buy Now, Wishlist */}
          <div className="product-cta-actions-grid">
            <button
              type="button"
              disabled={isOOS || adding}
              className="btn-add-cart-lg"
              onClick={handleAddToCart}
            >
              {adding ? (
                <><Loader2 size={20} className="animate-spin" /> Adding to Cart...</>
              ) : added ? (
                <><CheckCircle size={20} /> Added to Cart</>
              ) : (
                <><ShoppingCart size={20} /> Add to Cart</>
              )}
            </button>

            <button
              type="button"
              disabled={isOOS}
              className="btn-buy-now-lg"
              onClick={handleOpenBuyNow}
            >
              <ShoppingBag size={20} /> Buy Now
            </button>

            <button
              type="button"
              className={`btn-wishlist-toggle ${wishlisted ? 'active' : ''}`}
              disabled={wishLoading}
              onClick={toggleWishlist}
              title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            >
              <Heart size={20} fill={wishlisted ? '#ef4444' : 'none'} color={wishlisted ? '#ef4444' : '#64748b'} />
            </button>
          </div>
        </div>
      </div>

      {/* Buy Now Multi-step Checkout Modal */}
      {showBuyNowModal && (
        <BuyNowModal
          product={product}
          selectedVariant={selectedVariant}
          quantity={quantity}
          onClose={() => setShowBuyNowModal(false)}
        />
      )}

      {/* Related Products Section */}
      {related.length > 0 && (
        <div className="related-products-section">
          <h2>Customers Frequently Bought Together</h2>
          <div className="category-products-grid">
            {related.map(item => (
              <Link to={`/product/${item.id}`} key={item.id} className="product-card-link">
                <div className="product-card">
                  <div className="card-image-wrapper">
                    <img src={item.image_url || DEFAULT_IMG} alt={item.name} />
                  </div>
                  <div className="card-body">
                    <span className="card-meta">{item.brand || item.category}</span>
                    <h3 className="card-title">{item.name}</h3>
                    <div className="card-price-row">
                      <span className="current-price">{formatPrice(item.current_price)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
