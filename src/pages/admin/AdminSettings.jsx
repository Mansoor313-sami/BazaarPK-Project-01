import { useEffect, useState } from 'react';
import Button from '../../components/ui/Button';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../../utils/constants';
import { seedDatabase } from '../../services/seedService';
import { getShippingSettings, saveShippingSettings } from '../../services/settingsService';
import { useToast } from '../../components/ui/Toast';

export default function AdminSettings() {
  const [shipping, setShipping] = useState({ fee: SHIPPING_FEE, threshold: FREE_SHIPPING_THRESHOLD });
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  useEffect(() => { getShippingSettings().then(setShipping); }, []);

  async function seed() {
    setLoading(true);
    try {
      const result = await seedDatabase();
      toast.show(result.skipped ? `Database already seeded with ${result.count} products` : `Seeded ${result.count} products`);
    } catch (error) {
      toast.show(error.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="stack">
      <h1>Settings</h1>
      <section className="panel"><h2>Seed Database</h2><p>Imports DummyJSON products once, converts prices to PKR, and writes to Firestore.</p><Button loading={loading} onClick={seed}>Seed Database</Button></section>
      <section className="panel"><h2>Shipping Config</h2><div className="two"><label className="field"><span>Flat Fee</span><input type="number" value={shipping.fee} onChange={(e) => setShipping({ ...shipping, fee: e.target.value })} /></label><label className="field"><span>Free Threshold</span><input type="number" value={shipping.threshold} onChange={(e) => setShipping({ ...shipping, threshold: e.target.value })} /></label></div><Button className="btn ghost" onClick={async () => { await saveShippingSettings(shipping); toast.show('Shipping settings saved'); }}>Save Shipping</Button></section>
    </div>
  );
}
