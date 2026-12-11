import React, { useState, useEffect } from 'react';
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from './data/mockData';
import AuthPage from './components/AuthPage';
import Navbar from './components/Navbar';
import HeroSlider from './components/HeroSlider';
import CategoryBar from './components/CategoryBar';
import TrendingLookbook from './components/TrendingLookbook';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import PremiumModal from './components/PremiumModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import OrderTrackerModal from './components/OrderTrackerModal';
import MyOrdersModal from './components/MyOrdersModal';
import ProfileModal from './components/ProfileModal';
import AdminDashboard from './components/AdminDashboard';
import StyleAssistant from './components/StyleAssistant';
import useDeliveryLocation, { formatLocation } from './hooks/useDeliveryLocation';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  const [registeredUsers, setRegisteredUsers] = useState([
    {
      id: 'USR-1001',
      name: 'Priya Sharma',
      email: 'priya@fashionstore.com',
      password: 'user123',
      phone: '+91 98765 43210',
      joined: '2026-11-20'
    }
  ]);

  const [currentUser, setCurrentUser] = useState(null);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [tokens, setTokens] = useState(50);
  const [activePlan, setActivePlan] = useState('Free Basic');
  const [favorites, setFavorites] = useState(['FS-101']);
  const [cart, setCart] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [premiumOpen, setPremiumOpen] = useState(false);
  const [drawerState, setDrawerState] = useState({ open: false, mode: 'cart' });
  const [checkoutItems, setCheckoutItems] = useState(null);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [locationOpen, setLocationOpen] = useState(false);
  const delivery = useDeliveryLocation();
  const locationLabel = formatLocation(delivery.location);

  useEffect(() => {
    document.body.classList.toggle('dark-theme', darkMode);
  }, [darkMode]);

  // open a shared product link (?product=FS-101) once the customer is logged in
  useEffect(() => {
    if (!currentUser || currentUser.role === 'admin') return;
    const id = new URLSearchParams(window.location.search).get('product');
    if (!id) return;
    const prod = products.find((p) => p.id === id);
    if (prod) setSelectedProduct(prod);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2800);
  };

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleToggleFavorite = (productId) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    showToast('Updated your Favorites list!');
  };

  // a cart line = product + size + colour (like Flipkart / Amazon)
  const sameLine = (item, id, size, colour) =>
    item.id === id && item.selectedSize === size && (item.selectedColour || '') === (colour || '');

  const handleAddToCart = (product, selectedSize, addQty = 1) => {
    const colour = product.selectedColour;
    setCart((prev) => {
      const existing = prev.find((item) => sameLine(item, product.id, selectedSize, colour));
      if (existing) {
        return prev.map((item) =>
          sameLine(item, product.id, selectedSize, colour) ? { ...item, qty: item.qty + addQty } : item
        );
      }
      return [...prev, { ...product, selectedSize, qty: addQty }];
    });
    showToast(`Added ${addQty > 1 ? addQty + ' × ' : ''}"${product.name}" (${colour ? colour + ', ' : ''}${selectedSize}) to Bag!`);
  };

  const handleUpdateCartQty = (id, size, delta, colour) => {
    setCart((prev) =>
      prev
        .map((item) =>
          sameLine(item, id, size, colour) ? { ...item, qty: Math.max(0, item.qty + delta) } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveCart = (id, size, colour) => {
    setCart((prev) => prev.filter((item) => !sameLine(item, id, size, colour)));
  };

  const handleBuyNow = (product, selectedSize, buyQty = 1) => {
    setCheckoutItems([{ ...product, selectedSize, qty: buyQty, buyNow: true }]);
  };

  const handleCompleteOrder = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    setProducts((prev) =>
      prev.map((prod) => {
        const bought = newOrder.items.find((i) => i.name === prod.name);
        if (!bought) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - bought.qty),
          soldWeekly: (prod.soldWeekly || 0) + bought.qty,
          soldMonthly: (prod.soldMonthly || 0) + bought.qty
        };
      })
    );
    if (checkoutItems && checkoutItems.length === cart.length) {
      setCart([]);
    }
  };

  const handleCancelOrder = (orderId, reason) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order || order.status.includes('Cancelled')) return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Cancelled by Customer',
              cancelReason: reason,
              cancelledAt: new Date().toLocaleString('en-IN')
            }
          : o
      )
    );
    // put the cancelled quantity back into stock and out of the sales counters
    setProducts((prev) =>
      prev.map((prod) => {
        const item = order.items.find((i) => (i.productId ? i.productId === prod.id : i.name === prod.name));
        if (!item) return prod;
        return {
          ...prod,
          stock: prod.stock + item.qty,
          soldWeekly: Math.max(0, (prod.soldWeekly || 0) - item.qty),
          soldMonthly: Math.max(0, (prod.soldMonthly || 0) - item.qty)
        };
      })
    );
    showToast(`Order ${orderId} has been cancelled.`);
  };

  // customer edits their own profile (name, email, phone, address, ...)
  const handleSaveProfile = (data) => {
    const oldEmail = currentUser.email;
    const newEmail = data.email.trim().toLowerCase();
    const { password: newPassword, ...profile } = data;
    const cleaned = { ...profile, email: newEmail };

    setRegisteredUsers((prev) =>
      prev.map((u) =>
        u.email.toLowerCase() === oldEmail.toLowerCase()
          ? { ...u, ...cleaned, password: newPassword || u.password }
          : u
      )
    );
    if (newEmail !== oldEmail.toLowerCase()) {
      setOrders((prev) =>
        prev.map((o) =>
          (o.userEmail || o.customerEmail) === oldEmail ? { ...o, userEmail: newEmail } : o
        )
      );
    }
    setCurrentUser({ ...currentUser, ...cleaned });
    showToast('Profile updated successfully');
  };

  const handleRegisterUser = (u) => {
    setRegisteredUsers((prev) => [
      ...prev,
      {
        id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
        phone: '',
        joined: new Date().toISOString().slice(0, 10),
        ...u
      }
    ]);
  };

  const handleAdminAddUser = (u) => {
    handleRegisterUser(u);
    showToast(`User "${u.name}" created`);
  };

  const handleAdminUpdateUser = (updated) => {
    setRegisteredUsers((prev) => prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)));
    showToast(`User "${updated.name}" updated`);
  };

  const handleAdminDeleteUser = (id) => {
    setRegisteredUsers((prev) => prev.filter((u) => u.id !== id));
    showToast('User removed.');
  };

  const handleAddProduct = (newProd) => {
    setProducts((prev) => [newProd, ...prev]);
    showToast(`Created "${newProd.name}"`);
  };

  const handleUpdateProduct = (updatedProd) => {
    setProducts((prev) => prev.map((p) => (p.id === updatedProd.id ? updatedProd : p)));
    showToast(`Updated "${updatedProd.name}"`);
  };

  const handleDeleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Product removed from catalog.');
  };

  const handleUpdateOrderStatus = (orderId, status) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Order ${orderId} updated to ${status}`);
  };

  // a customer only sees (and can cancel) their own orders
  const myOrders = currentUser
    ? orders.filter((o) => (o.userEmail || o.customerEmail) === currentUser.email)
    : [];

  if (!currentUser) {
    return (
      <AuthPage
        registeredUsers={registeredUsers}
        onRegisterUser={handleRegisterUser}
        onLoginSuccess={(userObj) => setCurrentUser(userObj)}
      />
    );
  }

  if (currentUser.role === 'admin') {
    return (
      <>
        {toastMsg && <div className="global-toast">{toastMsg}</div>}
        <AdminDashboard
          user={currentUser}
          products={products}
          orders={orders}
          users={registeredUsers}
          onAddUser={handleAdminAddUser}
          onUpdateUser={handleAdminUpdateUser}
          onDeleteUser={handleAdminDeleteUser}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          onLogout={() => setCurrentUser(null)}
        />
      </>
    );
  }

  return (
    <div className="app-container">
      {toastMsg && <div className="global-toast">{toastMsg}</div>}

      <Navbar
        user={currentUser}
        onOpenProfile={() => setProfileOpen(true)}
        onLogout={() => setCurrentUser(null)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        tokens={tokens}
        onOpenPremium={() => setPremiumOpen(true)}
        favoritesCount={favorites.length}
        cartCount={cart.reduce((s, i) => s + i.qty, 0)}
        ordersCount={myOrders.length}
        onOpenFavorites={() => setDrawerState({ open: true, mode: 'favorites' })}
        onOpenCart={() => setDrawerState({ open: true, mode: 'cart' })}
        onOpenOrders={() => setTrackerOpen(true)}
        delivery={delivery}
        locationOpen={locationOpen}
        onLocationOpenChange={setLocationOpen}
        products={products}
        onSelectProduct={(prod) => setSelectedProduct(prod)}
        onViewAllResults={() => {
          setSelectedCategory('All');
          setTimeout(() => {
            const el = document.getElementById('search-results-anchor');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 50);
        }}
        onOpenMyOrders={() => setMyOrdersOpen(true)}
      />

      <main className="store-main">
        <HeroSlider onSelectCategory={(cat) => setSelectedCategory(cat)} />

        <TrendingLookbook products={products} onOpenDetails={(prod) => setSelectedProduct(prod)} />

        <CategoryBar
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
        />

        <div id="search-results-anchor" />
        <div className="catalog-header">
          <div>
            <h2>
              {selectedCategory === 'All' ? 'Trending Women’s Collection' : selectedCategory}
            </h2>
            <p>
              {searchQuery.trim()
                ? `Showing ${filteredProducts.length} result${filteredProducts.length === 1 ? '' : 's'} for “${searchQuery.trim()}”`
                : `Showing ${filteredProducts.length} curated designs`}
            </p>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-catalog">
            <h3>No matching outfits found</h3>
            <p>Try clearing your search filter or exploring another category.</p>
            <button
              type="button"
              className="btn-primary-gradient"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorite={favorites.includes(product.id)}
                onToggleFavorite={handleToggleFavorite}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                onOpenDetails={(prod) => setSelectedProduct(prod)}
              />
            ))}
          </div>
        )}
      </main>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        isFavorite={selectedProduct && favorites.includes(selectedProduct.id)}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        locationLabel={locationLabel}
        onOpenLocation={() => {
          setSelectedProduct(null);
          setLocationOpen(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <PremiumModal
        isOpen={premiumOpen}
        onClose={() => setPremiumOpen(false)}
        tokens={tokens}
        activePlan={activePlan}
        onSubscribe={(plan) => {
          setTokens((t) => t + plan.tokens);
          setActivePlan(plan.name);
          setPremiumOpen(false);
          showToast(`Activated ${plan.name}! +${plan.tokens} Style Tokens added.`);
        }}
      />

      <CartDrawer
        isOpen={drawerState.open}
        mode={drawerState.mode}
        onClose={() => setDrawerState({ ...drawerState, open: false })}
        cart={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveCart={handleRemoveCart}
        favorites={favorites}
        products={products}
        onToggleFavorite={handleToggleFavorite}
        onMoveFavToCart={(prod) => {
          handleAddToCart(prod, prod.sizes[0] || 'M');
          setDrawerState({ open: true, mode: 'cart' });
        }}
        onProceedCheckout={() => {
          setDrawerState({ ...drawerState, open: false });
          setCheckoutItems(cart);
        }}
      />

      <CheckoutModal
        isOpen={Boolean(checkoutItems)}
        onClose={(openTracker) => {
          setCheckoutItems(null);
          if (openTracker) setTrackerOpen(true);
        }}
        items={checkoutItems}
        user={currentUser}
        onCompleteOrder={handleCompleteOrder}
      />

      <OrderTrackerModal
        isOpen={trackerOpen}
        onClose={() => setTrackerOpen(false)}
        orders={myOrders}
        onCancelOrder={handleCancelOrder}
        products={products}
        onOpenProduct={(prod) => setSelectedProduct(prod)}
      />

      <ProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={currentUser}
        takenEmails={registeredUsers
          .map((u) => u.email.toLowerCase())
          .filter((e) => e !== currentUser.email.toLowerCase())}
        onSave={handleSaveProfile}
      />

      <MyOrdersModal
        isOpen={myOrdersOpen}
        onClose={() => setMyOrdersOpen(false)}
        orders={myOrders}
        user={currentUser}
        onTrackOrders={() => {
          setMyOrdersOpen(false);
          setTrackerOpen(true);
        }}
      />

      <StyleAssistant
        user={currentUser}
        products={products}
        orders={myOrders}
        cartCount={cart.reduce((s, i) => s + i.qty, 0)}
        onOpenProduct={(prod) => setSelectedProduct(prod)}
        onOpenOrders={() => setTrackerOpen(true)}
        onOpenCart={() => setDrawerState({ open: true, mode: 'cart' })}
      />
    </div>
  );
}
