import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiGrid, FiHeart, FiHome, FiMoon, FiPackage, FiSearch, FiSettings, FiShoppingCart, FiSun, FiUser } from 'react-icons/fi';
import { APP_NAME, CATEGORIES } from '../../utils/constants';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useTheme } from '../../hooks/useTheme';
import { useConfirm } from '../../hooks/useConfirm';

export default function Navbar() {
  const { user, profile, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const { askConfirm, ConfirmModal } = useConfirm();
  const navigate = useNavigate();

  function onSearch(event) {
    event.preventDefault();
    const search = new FormData(event.currentTarget).get('search');
    navigate(`/products?search=${encodeURIComponent(search)}`);
  }

  return (
    <header className="site-header">
      <Link className="logo" to="/">{APP_NAME}</Link>
      <form className="searchbar" onSubmit={onSearch}>
        <FiSearch />
        <input name="search" placeholder="Search products, brands, tags" />
      </form>
      <nav className="nav-links">
        <select onChange={(event) => event.target.value && navigate(`/products?category=${event.target.value}`)} defaultValue="">
          <option value="">Categories</option>
          {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <NavLink to="/wishlist" aria-label="Wishlist"><FiHeart /></NavLink>
        <NavLink className="badge-link" to="/cart" aria-label="Cart"><FiShoppingCart />{count ? <span className="cart-count">{count}</span> : null}</NavLink>
        <NavLink className="desktop-order-link" to="/orders" aria-label="My Orders"><FiPackage /> Orders</NavLink>
        <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} title={isDark ? 'Light mode' : 'Dark mode'}>
          {isDark ? <FiSun /> : <FiMoon />}
        </button>
        {isAdmin ? <NavLink to="/admin">Admin</NavLink> : null}
        {user ? (
          <div className="account-menu">
            <NavLink to="/profile"><FiUser /> {profile?.displayName || 'Profile'}</NavLink>
            <button onClick={async () => (await askConfirm({ title: 'Sign out?', message: 'You will need to log in again to manage your account.', confirmText: 'Sign out' })) && logout()}>Sign out</button>
          </div>
        ) : <NavLink className="btn small" to="/login">Login</NavLink>}
      </nav>
      <MobileBottomNav count={count} user={user} isAdmin={isAdmin} />
      {ConfirmModal}
    </header>
  );
}

function MobileBottomNav({ count, user, isAdmin }) {
  return (
    <nav className={`bottom-nav ${isAdmin ? 'admin-mobile-nav' : ''}`} aria-label="Mobile navigation">
      <NavLink to="/"><FiHome /><span>Home</span></NavLink>
      <NavLink to="/products"><FiGrid /><span>Categories</span></NavLink>
      <NavLink className="badge-link" to="/cart"><FiShoppingCart />{count ? <b className="cart-count">{count}</b> : null}<span>Cart</span></NavLink>
      <NavLink to="/orders"><FiPackage /><span>Orders</span></NavLink>
      {isAdmin ? <NavLink to="/admin"><FiSettings /><span>Admin</span></NavLink> : null}
      <NavLink to={user ? '/profile' : '/login'}><FiUser /><span>Profile</span></NavLink>
    </nav>
  );
}
