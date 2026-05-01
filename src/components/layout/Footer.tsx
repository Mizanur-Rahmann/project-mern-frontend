import React from "react";
import { Link } from "react-router-dom";
import {
  FiFacebook,
  FiInstagram,
  FiTwitter,
  FiYoutube,
  FiMail,
  FiPhone,
  FiMapPin,
} from "react-icons/fi";
import "./Footer.css";

const Footer: React.FC = () => (
  <footer className="footer-new">
    <div className="container footer-grid">
      <div className="footer-col">
        <Link to="/" className="footer-logo">
          HatBazar
        </Link>{" "}
        <p>
          Your trusted online store in Bangladesh. Quality products, fast
          delivery.
        </p>
        <div className="social-links">
          <a href="#!">
            <FiFacebook />
          </a>
          <a href="#!">
            <FiInstagram />
          </a>
          <a href="#!">
            <FiTwitter />
          </a>
          <a href="#!">
            <FiYoutube />
          </a>
        </div>
      </div>
      <div className="footer-col">
        <h4>Quick Links</h4>
        <ul>
          <li>
            <Link to="/">Home</Link>
          </li>
          <li>
            <Link to="/products">All Products</Link>
          </li>
          <li>
            <Link to="/products?sort=newest">New Arrivals</Link>
          </li>
          <li>
            <Link to="/products?featured=true">Featured</Link>
          </li>
        </ul>
      </div>
      <div className="footer-col">
        <h4>Customer Service</h4>
        <ul>
          <li>
            <Link to="/profile">My Account</Link>
          </li>
          <li>
            <Link to="/orders">Track Order</Link>
          </li>
          <li>
            <Link to="/wishlist">Wishlist</Link>
          </li>
          <li>
            <a href="#!">Return Policy</a>
          </li>
        </ul>
      </div>
      <div className="footer-col">
        <h4>Contact Us</h4>
        <div className="contact-line">
          <FiMapPin /> sholoshohor, chattogram
        </div>
        <div className="contact-line">
          <FiPhone /> +880 1680-112233
        </div>
        <div className="contact-line">
          <FiMail /> support@HatBazar.com.bd
        </div>
        <div className="payment-methods">
          <h5>We Accept</h5>
          <div className="payment-badges">
            {["COD", "bKash", "Nagad", "Bank"].map((m) => (
              <span key={m} className="payment-chip">
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
    <div className="footer-bottom">
      <div className="container footer-bottom-inner">
        <p>© {new Date().getFullYear()} HatBazar. All rights reserved.</p>
        <div className="legal-links">
          <a href="#!">Privacy Policy</a>
          <a href="#!">Terms of Service</a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
