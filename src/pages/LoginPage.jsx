import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';

export default function LoginPage() {
  const { user, login, loginWithGoogle } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const from = location.state?.from || '/';
  if (user) return <Navigate to={from} replace />;

  async function submit(event) {
    event.preventDefault();
    try { await login(form.email, form.password); navigate(from); } catch (error) { toast.show(error.message, 'error'); }
  }

  return (
    <main className="auth-page"><form className="auth-card" onSubmit={submit}><h1>Login</h1><Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /><Input label="Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><Button className="wide">Login</Button><Button type="button" className="btn ghost wide" onClick={async () => { await loginWithGoogle(); navigate(from); }}>Continue with Google</Button><p>New here? <Link to="/register">Create account</Link></p></form></main>
  );
}
