import { useEffect, useState } from 'react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';
import { CITIES, PROVINCES } from '../utils/constants';
import { validatePhone } from '../utils/validatePhone';
import { updateUserProfile } from '../services/userService';
import { getUserOrders } from '../services/orderService';
import { formatPrice } from '../utils/formatPrice';
import { useToast } from '../components/ui/Toast';
import { useConfirm } from '../hooks/useConfirm';

export default function ProfilePage() {
  const { user, profile, refreshProfile, logout } = useAuth();
  const [form, setForm] = useState({ displayName: profile?.displayName || '', phone: profile?.phone || '', defaultAddress: profile?.defaultAddress || {} });
  const [stats, setStats] = useState({ orders: 0, spent: 0 });
  const toast = useToast();
  const { askConfirm, ConfirmModal } = useConfirm();
  useEffect(() => { getUserOrders(user.uid).then((orders) => setStats({ orders: orders.length, spent: orders.reduce((sum, order) => sum + (order.total || 0), 0) })); }, [user]);

  async function save(event) {
    event.preventDefault();
    if (form.phone && !validatePhone(form.phone)) return toast.show('Enter valid Pakistani number e.g. 03001234567', 'error');
    await updateUserProfile(user.uid, form);
    await refreshProfile();
    toast.show('Profile updated');
  }

  return (
    <main className="section split-layout">
      <form className="panel stack" onSubmit={save}>
        <h1>Profile</h1>
        <Input label="Name" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
        <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Input label="Address" value={form.defaultAddress?.addressLine || ''} onChange={(e) => setForm({ ...form, defaultAddress: { ...form.defaultAddress, addressLine: e.target.value } })} />
        <div className="two"><label className="field"><span>City</span><select value={form.defaultAddress?.city || ''} onChange={(e) => setForm({ ...form, defaultAddress: { ...form.defaultAddress, city: e.target.value } })}><option value="">City</option>{CITIES.map((city) => <option key={city}>{city}</option>)}</select></label><label className="field"><span>Province</span><select value={form.defaultAddress?.province || ''} onChange={(e) => setForm({ ...form, defaultAddress: { ...form.defaultAddress, province: e.target.value } })}><option value="">Province</option>{PROVINCES.map((province) => <option key={province}>{province}</option>)}</select></label></div>
        <Button>Save Profile</Button>
        <Button type="button" className="btn ghost" onClick={async () => (await askConfirm({ title: 'Sign out?', message: 'You will need to log in again to manage your account.', confirmText: 'Sign out' })) && logout()}>Sign Out</Button>
      </form>
      <aside className="summary"><h2>Account Stats</h2><p><span>Total Orders</span><strong>{stats.orders}</strong></p><p><span>Total Spent</span><strong>{formatPrice(stats.spent)}</strong></p></aside>
      {ConfirmModal}
    </main>
  );
}
