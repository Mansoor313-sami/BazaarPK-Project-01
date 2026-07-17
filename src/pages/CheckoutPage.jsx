import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CartSummary from '../components/cart/CartSummary';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { CITIES, PROVINCES } from '../utils/constants';
import { validatePhone } from '../utils/validatePhone';
import { placeOrder } from '../services/orderService';
import { useToast } from '../components/ui/Toast';

export default function CheckoutPage() {
  const { user, profile } = useAuth();
  const { items, totals } = useCart();
  const [saving, setSaving] = useState(false);
  const [saveDefaultAddress, setSaveDefaultAddress] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [card, setCard] = useState({ number: '4242424242424242', name: profile?.displayName || '', expiry: '12/30', cvv: '123' });
  const [address, setAddress] = useState(profile?.defaultAddress || { fullName: profile?.displayName || '', phone: profile?.phone || '', addressLine: '', city: '', province: '', postalCode: '' });
  const navigate = useNavigate();
  const toast = useToast();

  if (!items.length) return <main className="section"><EmptyState title="Your cart is empty" action="Continue Shopping" /></main>;

  async function submit(event) {
    event.preventDefault();
    if (!validatePhone(address.phone)) return toast.show('Enter valid Pakistani number e.g. 03001234567', 'error');
    if (paymentMethod === 'MOCK_CARD' && !/^[0-9]{16}$/.test(card.number.replace(/\s/g, ''))) {
      return toast.show('Use a 16 digit test card number e.g. 4242424242424242', 'error');
    }
    setSaving(true);
    try {
      const orderId = await placeOrder({
        user,
        profile,
        items,
        shippingAddress: address,
        saveDefaultAddress,
        paymentMethod,
        paymentDetails: paymentMethod === 'MOCK_CARD'
          ? { provider: 'BazaarPK MockPay', last4: card.number.replace(/\s/g, '').slice(-4), cardholder: card.name, simulatedAt: new Date().toISOString() }
          : null,
      });
      toast.show('Order placed successfully');
      navigate(`/order-success/${orderId}`);
    } catch (error) {
      toast.show(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="section checkout-layout">
      <form className="stack" onSubmit={submit}>
        <section className="panel"><h2>Shipping Address</h2>
          <Input label="Full Name" required value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} />
          <Input label="Phone" required value={address.phone} error={address.phone && !validatePhone(address.phone) ? 'Enter valid Pakistani number e.g. 03001234567' : ''} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
          <Input label="Address Line" required value={address.addressLine} onChange={(e) => setAddress({ ...address, addressLine: e.target.value })} />
          <div className="two">
            <label className="field"><span>City</span><select required value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })}><option value="">Select city</option>{CITIES.map((city) => <option key={city}>{city}</option>)}</select></label>
            <label className="field"><span>Province</span><select required value={address.province} onChange={(e) => setAddress({ ...address, province: e.target.value })}><option value="">Select province</option>{PROVINCES.map((province) => <option key={province}>{province}</option>)}</select></label>
          </div>
          <Input label="Postal Code" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} />
          <label className="checkbox"><input type="checkbox" checked={saveDefaultAddress} onChange={(e) => setSaveDefaultAddress(e.target.checked)} /> Save as default address</label>
        </section>
        <section className="panel payment-panel">
          <h2>Payment Method</h2>
          <label className={`payment-option ${paymentMethod === 'COD' ? 'active' : ''}`}>
            <input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
            <span><strong>Cash on Delivery (COD)</strong><small>Pay in cash when your order arrives. Rider will call before delivery.</small></span>
          </label>
          <label className={`payment-option ${paymentMethod === 'MOCK_CARD' ? 'active' : ''}`}>
            <input type="radio" name="paymentMethod" value="MOCK_CARD" checked={paymentMethod === 'MOCK_CARD'} onChange={() => setPaymentMethod('MOCK_CARD')} />
            <span><strong>MockPay Test Card</strong><small>Simulated payment gateway for project testing. No real money is charged.</small></span>
          </label>
          {paymentMethod === 'MOCK_CARD' ? (
            <div className="mock-card-grid">
              <Input label="Card Number" required value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} />
              <Input label="Cardholder Name" required value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
              <Input label="Expiry" required value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} />
              <Input label="CVV" required value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} />
            </div>
          ) : null}
        </section>
        <section className="panel"><h2>Order Review</h2>{items.map((item) => <p key={item.productId}>{item.quantity} x {item.title}</p>)}<Button loading={saving} className="wide">Place Order ({paymentMethod === 'MOCK_CARD' ? 'MockPay' : 'COD'})</Button></section>
      </form>
      <CartSummary totals={totals} checkout={false} />
    </main>
  );
}
