import { motion } from 'framer-motion';
import './About.css';

export default function About() {
  return (
    <motion.div
      className="page-container about-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <header className="about-header">
        <h1>About ColdBite</h1>
      </header>

      <div className="about-hero">
        <span className="about-logo">❄️🍽️</span>
        <h2>Premium Food, Delivered Cold & Fresh</h2>
      </div>

      <section className="about-story">
        <h3>Our Story</h3>
        <p>
          Born from a passion for culinary excellence, ColdBite redefines food delivery with a
          minimalist approach to premium dining. We believe great food doesn't need to be complicated —
          just impeccably sourced, expertly prepared, and delivered with precision.
        </p>
        <p>
          Every dish on our menu is crafted with the same attention to detail you'd expect from a
          fine dining experience, packaged for the modern lifestyle. From our signature smash burgers
          to artisan pizzas and handcrafted desserts, ColdBite brings the cold, clean aesthetic of
          premium dining straight to your door.
        </p>
      </section>

      <section className="about-contact">
        <h3>Contact Us</h3>
        <div className="contact-card">
          <div className="contact-item">
            <span>📞</span>
            <div>
              <strong>Phone</strong>
              <p>+1 (555) 123-4567</p>
            </div>
          </div>
          <div className="contact-item">
            <span>✉️</span>
            <div>
              <strong>Email</strong>
              <p>hello@coldbite.com</p>
            </div>
          </div>
          <div className="contact-item">
            <span>🕐</span>
            <div>
              <strong>Hours</strong>
              <p>Mon – Sun: 10:00 AM – 11:00 PM</p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-map">
        <h3>Store Location</h3>
        <div className="map-container">
          <iframe
            title="ColdBite Store Location"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.966789012!2d-74.00425878459418!3d40.74076697932881!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9b3117469%3A0xd134e199a405a163!2sEmpire%20State%20Building!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus"
            width="100%"
            height="250"
            style={{ border: 0, borderRadius: '16px' }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <p className="map-address">350 Fifth Avenue, New York, NY 10118</p>
      </section>
    </motion.div>
  );
}
