import React, { useState, useRef, useEffect } from 'react';
import LocationPicker from './LocationPicker';
import {
  Search,
  Mic,
  MicOff,
  Sun,
  Moon,
  Crown,
  Heart,
  ShoppingBag,
  Package,
  LogOut,
  Sparkles,
  ClipboardList,
  User,
  ChevronDown,
  Truck,
  ShieldCheck,
  RotateCcw,
  X
} from 'lucide-react';

export default function Navbar({
  user,
  onOpenProfile,
  onLogout,
  darkMode,
  onToggleDarkMode,
  searchQuery,
  onSearchChange,
  tokens,
  onOpenPremium,
  favoritesCount,
  cartCount,
  ordersCount,
  onOpenFavorites,
  onOpenCart,
  onOpenOrders,
  delivery,
  locationOpen,
  onLocationOpenChange,
  products = [],
  onSelectProduct,
  onViewAllResults,
  onOpenMyOrders
}) {
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);
  const [searchFocused, setSearchFocused] = useState(false);

  const q = (searchQuery || '').trim().toLowerCase();
  const suggestions = q
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q)
        )
        .slice(0, 6)
    : [];
  const totalMatches = q
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
      ).length
    : 0;
  const showSuggestions = searchFocused && q.length > 0;

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceFeedback('Voice search not supported in this browser. Try typing!');
      setTimeout(() => setVoiceFeedback(''), 3000);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceFeedback('Listening... Say "Sarees", "Kurtis", "Lehengas"...');
    };

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;
      onSearchChange(spokenText);
      setVoiceFeedback(`Heard: "${spokenText}"`);
      setTimeout(() => setVoiceFeedback(''), 3000);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceFeedback('Could not hear clearly. Please try again.');
      setTimeout(() => setVoiceFeedback(''), 2500);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <header className="navbar-sticky">
      <div className="nav-top">
        <div className="nav-brand" onClick={() => onSearchChange('')}>
          <div className="brand-icon-wrap">
            <Sparkles size={20} />
          </div>
          <div>
            <span className="brand-title">Fashion Store</span>
            <span className="brand-sub">WOMEN'S BOUTIQUE</span>
          </div>
        </div>

        <div className="nav-search-container">
          <div className="nav-search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search Sarees, Kurtis, Lehengas, Jeans, Nightwear..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onViewAllResults) {
                  onViewAllResults();
                  setSearchFocused(false);
                }
              }}
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => onSearchChange('')}
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
            <button
              type="button"
              className={`mic-btn ${isListening ? 'listening' : ''}`}
              onClick={handleVoiceSearch}
              title="Voice Search"
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          </div>
          {voiceFeedback && <div className="voice-toast">{voiceFeedback}</div>}

          {showSuggestions && (
            <div className="search-suggest-panel">
              {suggestions.length === 0 ? (
                <div className="search-suggest-empty">No products found for “{searchQuery}”</div>
              ) : (
                <>
                  {suggestions.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="search-suggest-item"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        onSelectProduct && onSelectProduct(p);
                        setSearchFocused(false);
                      }}
                    >
                      <img src={p.image} alt={p.name} />
                      <span className="ss-info">
                        <strong>{p.name}</strong>
                        <small>
                          {p.brand} • {p.category}
                        </small>
                      </span>
                      <span className="ss-price">₹{Number(p.price).toLocaleString('en-IN')}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="search-suggest-all"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onViewAllResults && onViewAllResults();
                      setSearchFocused(false);
                    }}
                  >
                    View all {totalMatches} result{totalMatches === 1 ? '' : 's'} for “{searchQuery}”
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="nav-actions">
          <button type="button" className="nav-premium-btn" onClick={onOpenPremium} title="Premium membership">
            <Crown size={16} />
            <span className="np-label">Premium</span>
            <span className="token-chip">{tokens}</span>
          </button>

          <span className="nav-divider" />

          <button
            type="button"
            className="nav-tool"
            onClick={onToggleDarkMode}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            <span>{darkMode ? 'Light' : 'Dark'}</span>
          </button>

          <button type="button" className="nav-tool" onClick={onOpenFavorites} title="Wishlist">
            <Heart size={20} />
            <span>Wishlist</span>
            {favoritesCount > 0 && <b className="badge-count">{favoritesCount}</b>}
          </button>

          <button type="button" className="nav-tool" onClick={onOpenCart} title="Shopping Bag">
            <ShoppingBag size={20} />
            <span>Bag</span>
            {cartCount > 0 && <b className="badge-count">{cartCount}</b>}
          </button>

          <button type="button" className="nav-tool" onClick={onOpenOrders} title="Track Orders">
            <Package size={20} />
            <span>Orders</span>
            {ordersCount > 0 && <b className="badge-count alt">{ordersCount}</b>}
          </button>

          <span className="nav-divider" />

          <div className="account-menu" ref={menuRef}>
            <button
              type="button"
              className={`account-trigger ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <span className="avatar-circle">{user.name.charAt(0).toUpperCase()}</span>
              <ChevronDown size={14} className="account-chevron" />
            </button>

            {menuOpen && (
              <div className="account-dropdown" role="menu">
                <div className="account-head">
                  <span className="avatar-circle lg">{user.name.charAt(0).toUpperCase()}</span>
                  <div>
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </div>
                </div>

                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); onOpenProfile(); }}>
                  <User size={16} /> My Profile
                </button>
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); onOpenMyOrders(); }}>
                  <ClipboardList size={16} /> My Orders
                </button>
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); onOpenOrders(); }}>
                  <Package size={16} /> Track Orders
                </button>
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); onOpenFavorites(); }}>
                  <Heart size={16} /> Wishlist
                </button>
                <div className="account-sep" />
                <button type="button" role="menuitem" className="danger" onClick={onLogout}>
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="nav-sub">
        <LocationPicker delivery={delivery} open={locationOpen} onOpenChange={onLocationOpenChange} />
        <div className="nav-perks">
          <span><Truck size={14} /> Free delivery on every order</span>
          <span><ShieldCheck size={14} /> 100% secure payments</span>
          <span><RotateCcw size={14} /> Easy 7-day returns</span>
        </div>
      </div>
    </header>
  );
}
