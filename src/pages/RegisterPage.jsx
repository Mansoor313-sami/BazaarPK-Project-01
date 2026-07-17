import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { validatePhone } from '../utils/validatePhone';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';

export default function RegisterPage() {
  const { user, register, loginWithGoogle } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const navigate = useNavigate();
  const toast = useToast();
  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    if (!validatePhone(form.phone)) return toast.show('Enter valid Pakistani number e.g. 03001234567', 'error');
    if (form.password !== form.confirm) return toast.show('Passwords do not match', 'error');
    try { await register(form); navigate('/'); } catch (error) { toast.show(error.message, 'error'); }
  }

  return (
    <main className="auth-page"><form className="auth-card" onSubmit={submit}><h1>Create Account</h1><Input label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /><Input label="Phone" required value={form.phone} error={form.phone && !validatePhone(form.phone) ? 'Use 03001234567 format' : ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /><Input label="Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><Input label="Confirm Password" type="password" required value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} /><Button className="wide">Register</Button><Button type="button" className="btn ghost wide" onClick={async () => { await loginWithGoogle(); navigate('/'); }}>Continue with Google</Button><p>Already registered? <Link to="/login">Login</Link></p></form></main>
  );
}
