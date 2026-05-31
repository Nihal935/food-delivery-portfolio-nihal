import { motion } from 'framer-motion';

export default function ProductCard({ product, index, onAddToCart, onBuyNow, horizontal }) {
  return (
    <motion.div
      className={`product-card ${horizontal ? 'horizontal' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ y: -4, boxShadow: 'var(--shadow-lg)' }}
    >
      <div className="product-image">
        <img src={product.image} alt={product.title} loading="lazy" />
      </div>
      <div className="product-info">
        <h3>{product.title}</h3>
        <p className="product-desc">{product.description}</p>
        <div className="product-footer">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <div className="product-actions">
            <motion.button
              className="btn-add"
              whileTap={{ scale: 0.92 }}
              onClick={() => onAddToCart(product)}
            >
              Add
            </motion.button>
            <motion.button
              className="btn-buy"
              whileTap={{ scale: 0.92 }}
              onClick={() => onBuyNow(product)}
            >
              Buy Now
            </motion.button>
          </div>
        </div>
      </div>

      <style>{`
        .product-card {
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          scroll-snap-align: start;
        }
        .product-card.horizontal {
          min-width: 200px;
          max-width: 220px;
          flex-shrink: 0;
        }
        .product-image {
          height: 140px;
          overflow: hidden;
        }
        .product-card.horizontal .product-image {
          height: 120px;
        }
        .product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .product-card:hover .product-image img {
          transform: scale(1.05);
        }
        .product-info {
          padding: 12px 14px 14px;
        }
        .product-info h3 {
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .product-desc {
          font-size: 11px;
          color: var(--text-muted);
          margin-bottom: 10px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .product-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .product-price {
          font-size: 16px;
          font-weight: 700;
          color: var(--accent);
        }
        .product-actions {
          display: flex;
          gap: 6px;
        }
        .btn-add, .btn-buy {
          padding: 6px 10px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 600;
          transition: all 0.2s ease;
        }
        .btn-add {
          background: var(--accent-light);
          color: var(--accent);
        }
        .btn-add:hover {
          background: var(--accent);
          color: white;
        }
        .btn-buy {
          background: var(--accent);
          color: white;
        }
        .btn-buy:hover {
          background: var(--accent-hover);
        }
      `}</style>
    </motion.div>
  );
}
