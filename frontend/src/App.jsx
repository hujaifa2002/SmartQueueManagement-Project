import React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarClock, CheckCircle2, LogOut, RefreshCw, Ticket, Users } from 'lucide-react';
import { io } from 'socket.io-client';
import { api } from './api';

const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', { autoConnect: false });
const moneyTime = n => n === 1 ? 'about 1 minute' : `about ${n} minutes`;
function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('sq_user') || 'null'));
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState('');
  const [tokens, setTokens] = useState([]);
  const [staffQueue, setStaffQueue] = useState([]);
  const [selectedToken, setSelectedToken] = useState(null);
  const isStaff = user && ['staff', 'admin'].includes(user.role);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const activeService = useMemo(() => services.find(s => s._id === serviceId), [services, serviceId]);

  async function loadServices() {
    const { data } = await api.get('/services');
    setServices(data);
    if (!serviceId && data[0]) setServiceId(data[0]._id);
  }
  async function loadMine() { const { data } = await api.get('/queue/mine'); setTokens(data); }
  async function loadStaffQueue(id = serviceId) {
    if (!id) return;
    const { data } = await api.get(`/queue/service/${id}`);
    setStaffQueue(data);
  }
  useEffect(() => { loadServices().catch(() => {}); }, []);
  useEffect(() => {
    if (!user) return;
    if (user.role === 'patient') loadMine().catch(showError);
    else loadStaffQueue().catch(showError);
  }, [user, serviceId]);
  useEffect(() => {
    if (!user || !serviceId) return;
    socket.connect(); socket.emit('joinService', serviceId);
    const refresh = () => user.role === 'patient' ? loadMine().catch(showError) : loadStaffQueue().catch(showError);
    socket.on('queueUpdated', refresh);
    return () => { socket.off('queueUpdated', refresh); socket.disconnect(); };
  }, [user, serviceId]);
  function showError(e) { setError(e.response?.data?.message || e.message || 'Something went wrong'); }
  async function submitAuth(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const endpoint = mode === 'register' ? '/auth/register' : '/auth/login';
      const { data } = await api.post(endpoint, form);
      localStorage.setItem('sq_token', data.token); localStorage.setItem('sq_user', JSON.stringify(data.user));
      setUser(data.user); setMessage('Welcome to CareQueue'); setForm({ name: '', email: '', password: '' });
    } catch (e) { showError(e); } finally { setBusy(false); }
  }
  function logout() { localStorage.removeItem('sq_token'); localStorage.removeItem('sq_user'); setUser(null); setTokens([]); setStaffQueue([]); }
  async function generateToken() {
    setBusy(true); setError(''); setMessage('');
    try { const { data } = await api.post('/queue', { serviceId }); setSelectedToken(data); await loadMine(); setMessage(`Your token ${data.tokenNumber} has been generated.`); }
    catch (e) { showError(e); } finally { setBusy(false); }
  }
  async function staffAction(action, tokenId) {
    setBusy(true); setError(''); setMessage('');
    try {
      if (action === 'call-next') await api.post(`/queue/${serviceId}/call-next`);
      else await api.patch(`/queue/${tokenId}/${action}`);
      await loadStaffQueue(); setMessage('Queue updated successfully.');
    } catch (e) { showError(e); } finally { setBusy(false); }
  }
  async function cancelToken(id) {
    try { await api.patch(`/queue/${id}/cancel`); await loadMine(); setMessage('Token cancelled.'); }
    catch (e) { showError(e); }
  }
  if (!user) return <main className="auth-shell"><section className="auth-card"><div className="brand"><span className="brand-icon"><Activity/></span><span>CareQueue</span></div><p className="eyebrow">SMART HOSPITAL QUEUE</p><h1>{mode === 'login' ? 'Welcome back' : 'Create patient account'}</h1><p className="muted">Spend less time waiting. Stay updated on your queue.</p>
    <form onSubmit={submitAuth} className="form">{mode === 'register' && <label>Full name<input required minLength="2" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label>}<label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input required minLength="8" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/></label><button disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}</button></form>
    <p className="switch">{mode==='login'?'New patient?':'Already registered?'} <button className="link" onClick={()=>{setMode(mode==='login'?'register':'login');setError('')}}>{mode==='login'?'Create an account':'Sign in'}</button></p>
    {error && <p className="alert error">{error}</p>}<p className="tiny">For staff/admin demo login, use the accounts listed in the project README.</p></section></main>;
  return <main className="app-shell"><header className="topbar"><div className="brand"><span className="brand-icon"><Activity/></span><span>CareQueue</span></div><div className="user-area"><span>{user.name} <small>{user.role}</small></span><button className="icon-btn" onClick={logout} title="Log out"><LogOut size={18}/></button></div></header>
    <section className="content"><div className="page-heading"><div><p className="eyebrow">{isStaff?'STAFF CONSOLE':'PATIENT PORTAL'}</p><h1>{isStaff?'Queue management':'Your care, without the wait'}</h1><p className="muted">{isStaff?'Manage today’s department queue.':'Generate a token and track your place in line.'}</p></div><button className="secondary" onClick={()=>isStaff?loadStaffQueue():loadMine()}><RefreshCw size={16}/> Refresh</button></div>
    {error && <p className="alert error">{error}</p>}{message && <p className="alert success">{message}</p>}
    {isStaff ? <><div className="panel toolbar"><label>Department<select value={serviceId} onChange={e=>setServiceId(e.target.value)}>{services.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select></label><button disabled={busy||!serviceId} onClick={()=>staffAction('call-next')}>Call next patient</button></div><div className="panel"><div className="panel-title"><h2>Current queue</h2><span className="pill">{staffQueue.length} active</span></div>{staffQueue.length===0?<Empty text="No patients are waiting. Generate a patient token to begin."/>:<div className="table-wrap"><table><thead><tr><th>Token</th><th>Patient</th><th>Status</th><th>Actions</th></tr></thead><tbody>{staffQueue.map(t=><tr key={t._id}><td className="token">{t.tokenNumber}</td><td>{t.patient?.name}</td><td><span className={`status ${t.status}`}>{t.status}</span></td><td className="actions">{t.status==='serving'&&<button className="small success-btn" disabled={busy} onClick={()=>staffAction('complete',t._id)}>Complete</button>}<button className="small light-btn" disabled={busy} onClick={()=>staffAction('skip',t._id)}>Skip</button></td></tr>)}</tbody></table></div>}</div></> :
    <><div className="hero-grid"><div className="panel generate-panel"><div className="feature-icon"><Ticket/></div><h2>Get your digital token</h2><p className="muted">Choose the department you need. Your token is generated automatically.</p><label>Choose department<select value={serviceId} onChange={e=>setServiceId(e.target.value)}>{services.map(s=><option key={s._id} value={s._id}>{s.name} — approx. {s.averageMinutes} min/patient</option>)}</select></label><button disabled={busy||!serviceId} onClick={generateToken}>Generate token <span>→</span></button></div><div className="panel info-panel"><CalendarClock size={28}/><h2>Queue estimates</h2><p className="muted">Waiting time is an estimate based on the number of people ahead and the department’s average service time. Actual time may vary.</p><div className="info-note">Please arrive at the hospital and follow staff instructions.</div></div></div>
    <div className="panel"><div className="panel-title"><h2>Your tokens</h2><span className="pill">{tokens.length} records</span></div>{tokens.length===0?<Empty text="You have no tokens yet. Generate one to join a queue."/>:<div className="token-grid">{tokens.map(t=><article className="token-card" key={t._id}><div className="token-head"><span className="muted">{t.service?.name}</span><span className={`status ${t.status}`}>{t.status}</span></div><div className="big-token">{t.tokenNumber}</div><div className="token-meta"><span><Users size={15}/> {t.peopleAhead ?? 0} ahead</span><span><CalendarClock size={15}/> {t.status==='waiting'?moneyTime(t.estimatedWaitMinutes):t.status}</span></div>{t.status==='waiting'&&<button className="small light-btn" onClick={()=>cancelToken(t._id)}>Cancel token</button>}</article>)}</div>}</div></>}
    <footer>CareQueue · Educational prototype · Use dummy patient information only</footer></section></main>;
}
function Empty({text}) { return <div className="empty"><CheckCircle2 size={28}/><p>{text}</p></div>; }
export default App;
