import { useEffect, useState } from "react";
import { api, cop, fmt } from "./api.js";
import logo from "./assets/daniela-ramirez-nails-logo-transparent.png";
const ST = { pending: "Pendiente", confirmed: "Confirmada", completed: "Completada", no_show: "No asistió", cancelled: "Cancelada", blocked: "Bloqueo" };
export default function Admin() {
  const [u, setU] = useState(undefined);
  useEffect(() => { api("/me").then(setU).catch(() => setU(null)); }, []);
  if (u === undefined) return <p>Cargando…</p>;
  if (!u) return <Login onOk={setU} />;
  return <Panel u={u} out={async () => { await api("/logout", { method: "POST" }); setU(null); }} />;
}
function Login({ onOk }) {
  const [e, setE] = useState(""), [p, setP] = useState(""), [err, setErr] = useState("");
  const go = async ev => { ev.preventDefault(); try { await api("/login", { method: "POST", body: { email: e, password: p } }); onOk(await api("/me")); } catch (x) { setErr(x.message); } };
  return (<form className="card login-card" onSubmit={go} style={{ maxWidth: 360, margin: "40px auto" }}><a className="brand brand-logo" href="/" aria-label="Daniela Ramirez Nails Art"><img src={logo} alt="Daniela Ramirez Nails Art" /></a><h2>Qué bueno verte.</h2><p className="mu">Ingresa a tu espacio de trabajo.</p>
    <input type="email" placeholder="Correo" value={e} onChange={x => setE(x.target.value)} /><input type="password" placeholder="Contraseña" value={p} onChange={x => setP(x.target.value)} />
    <button className="p" type="submit">Entrar</button>{err && <div className="msg">{err}</div>}<p><a href="/forgot-password">¿Olvidaste tu contraseña?</a></p><p><a href="/">← Volver al sitio</a></p></form>);
}
function Panel({ u, out }) {
  const [tab, setTab] = useState("agenda"), adm = u.role === "admin";
  const T = [["agenda", "Agenda"], ["galeria", "Galería"], ...(adm ? [["servicios", "Servicios"], ["equipo", "Equipo"], ["contabilidad", "Contabilidad"]] : []), ["cuenta", "Cuenta"]];
  return (<div className="admin-page"><div className="admin-topbar"><div><p className="eyebrow">Daniela Ramirez Nails Art · Administración</p><h1>Hola, {u.name}</h1></div><div className="admin-actions"><a href="/">Ver sitio ↗</a><button onClick={out}>Salir</button></div></div>
    <div className="tabs">{T.map(([k, n]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{n}</button>)}</div>
    {tab === "agenda" && <Agenda adm={adm} />}{tab === "galeria" && <Galeria adm={adm} />}{tab === "servicios" && <Servicios />}{tab === "equipo" && <Equipo />}{tab === "contabilidad" && <Contabilidad />}{tab === "cuenta" && <Cuenta />}</div>);
}
function Agenda({ adm }) {
  const [rows, setR] = useState([]), [techs, setT] = useState([]), [f, setF] = useState(""), [past, setPast] = useState(false), [b, setB] = useState({ tech: "", date: "", h: "9" }), [err, setE] = useState("");
  const load = () => api("/appointments").then(setR);
  useEffect(() => { load(); api("/techs").then(t => { setT(t); setB(x => ({ ...x, tech: t[0]?.id || "" })); }); }, []);
  const act = async (fn) => { setE(""); try { await fn(); await load(); } catch (e) { setE(e.message); } };
  const wa = r => { const savedPhone = String(r.client_phone || "").trim(); let n = savedPhone.replace(/\D/g, ""); if (!savedPhone.startsWith("+") && n.length === 10) n = "57" + n; return `https://wa.me/${n}?text=${encodeURIComponent(`Hola ${r.client_name}, te recordamos tu cita de ${r.service} el ${fmt(r.s)} en Daniela Ramirez Nails Art. ¿Nos confirmas? 💅`)}`; };
  const list = rows.filter(r => (!f || r.tech_id === f) && (past || r.e > Date.now()));
  return (<>
    <div className="card"><b>Bloquear 1 hora</b><div className="inline" style={{ marginTop: 8 }}>
      {adm && <select value={b.tech} onChange={e => setB({ ...b, tech: e.target.value })}>{techs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>}
      <input type="date" value={b.date} onChange={e => setB({ ...b, date: e.target.value })} /><input type="number" min="6" max="20" value={b.h} onChange={e => setB({ ...b, h: e.target.value })} style={{ width: 70 }} />
      <button disabled={!b.date} onClick={() => act(() => api("/blocks", { method: "POST", body: { tech_id: b.tech, date: b.date, hour: +b.h } }))}>Bloquear</button></div></div>
    <div className="inline" style={{ marginBottom: 8 }}>{adm && <select value={f} onChange={e => setF(e.target.value)}><option value="">Todas las manicuristas</option>{techs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>}
      <label><input type="checkbox" checked={past} onChange={e => setPast(e.target.checked)} style={{ width: "auto", margin: "0 6px 0 0" }} />Incluir pasadas</label></div>
    {err && <div className="msg">{err}</div>}
    <div className="card">{list.length === 0 && <p className="mu">No hay citas.</p>}{list.map(r => <div className="row" key={r.id}>
      <div><b>{fmt(r.s)}</b> · {r.tech} · <span className="mu">{ST[r.status]}</span><br />{r.status === "blocked" ? "Horario bloqueado" : <>{r.service} — {r.client_name} · {r.client_phone}{r.notes && <div className="mu">📝 {r.notes}</div>}</>}</div>
      <div className="inline">{r.status === "blocked" ? <button onClick={() => act(() => api("/appointments/" + r.id, { method: "DELETE" }))}>Desbloquear</button> : <>
        <a href={wa(r)} target="_blank" rel="noreferrer">💬</a>
        <select value={r.status} onChange={e => act(() => api("/appointments/" + r.id, { method: "PATCH", body: { status: e.target.value } }))}>{Object.entries(ST).filter(([k]) => k !== "blocked").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></>}
        {adm && r.status !== "blocked" && <button onClick={() => confirm("¿Eliminar esta cita?") && act(() => api("/appointments/" + r.id, { method: "DELETE" }))}>🗑</button>}</div></div>)}</div></>);
}
function Servicios() {
  const [rows, setR] = useState([]), [n, setN] = useState({ name: "", minutes: 60, price: 50000 }), [err, setE] = useState(""), [msg, setM] = useState("");
  const load = () => api("/services?all=1").then(setR); useEffect(() => { load(); }, []);
  const save = async (id, body) => {
    setE(""); setM("");
    try {
      const saved = await api(id ? "/services/" + id : "/services", { method: id ? "PUT" : "POST", body });
      setR(current => id ? current.map(row => row.id === saved.id ? saved : row) : [...current, saved]);
      if (!id) setN({ name: "", minutes: 60, price: 50000 });
      setM(id ? "✅ Servicio actualizado" : "✅ Servicio agregado");
    } catch (e) { setE(e.message); }
  };
  return (<><div className="card"><b>Nuevo servicio</b><p className="mu">Agrega o edita el nombre, la duración y el precio de cada servicio.</p><div className="inline" style={{ marginTop: 8 }}>
    <input aria-label="Nombre del nuevo servicio" placeholder="Nombre del servicio" value={n.name} onChange={e => setN({ ...n, name: e.target.value })} /><input aria-label="Duración en minutos" type="number" min="15" max="480" style={{ width: 110 }} value={n.minutes} onChange={e => setN({ ...n, minutes: e.target.value })} />
    <input aria-label="Precio en pesos" type="number" min="0" max="100000000" style={{ width: 140 }} value={n.price} onChange={e => setN({ ...n, price: e.target.value })} /><button className="p" onClick={() => save(null, n)}>Agregar servicio</button></div></div>
    {err && <div className="msg" role="alert">{err}</div>}{msg && <div className="msg" role="status">{msg}</div>}<div className="card">{rows.map(s => <Fila key={s.id + s.name + s.minutes + s.price + s.active} s={s} save={save} />)}</div></>);
}
function Fila({ s, save }) {
  const [v, setV] = useState({ name: s.name, minutes: s.minutes, price: s.price, active: s.active });
  const changed = v.name.trim() !== s.name || Number(v.minutes) !== s.minutes || Number(v.price) !== s.price || v.active !== s.active;
  return (<div className="row"><div className="inline"><input aria-label={`Nombre de ${s.name}`} value={v.name} onChange={e => setV({ ...v, name: e.target.value })} /><input aria-label={`Duración de ${s.name} en minutos`} type="number" min="15" max="480" style={{ width: 90 }} value={v.minutes} onChange={e => setV({ ...v, minutes: e.target.value })} />
    <input aria-label={`Precio de ${s.name} en pesos`} type="number" min="0" max="100000000" style={{ width: 120 }} value={v.price} onChange={e => setV({ ...v, price: e.target.value })} /><label><input type="checkbox" style={{ width: "auto", margin: "0 4px 0 0" }} checked={v.active} onChange={e => setV({ ...v, active: e.target.checked })} />Activo</label></div>
    <button disabled={!changed} onClick={() => save(s.id, { ...v, name: v.name.trim() })}>Guardar cambios</button></div>);
}
function Equipo() {
  const [rows, setR] = useState([]), [n, setN] = useState({ name: "", email: "", password: "", role: "tech" }), [msg, setM] = useState("");
  const load = () => api("/techs?all=1").then(setR); useEffect(() => { load(); }, []);
  const run = async fn => { setM(""); try { await fn(); setM("✅ Listo"); await load(); } catch (e) { setM(e.message); } };
  return (<><div className="card"><b>Nuevo perfil</b><div className="inline" style={{ marginTop: 8 }}>
    <input placeholder="Nombre" value={n.name} onChange={e => setN({ ...n, name: e.target.value })} /><input placeholder="Correo" value={n.email} onChange={e => setN({ ...n, email: e.target.value })} />
    <input placeholder="Contraseña (8+)" value={n.password} onChange={e => setN({ ...n, password: e.target.value })} />
    <select aria-label="Rol del nuevo perfil" value={n.role} onChange={e => setN({ ...n, role: e.target.value })}><option value="tech">Normal</option><option value="admin">Administrador</option></select>
    <button className="p" onClick={() => run(async () => { await api("/techs", { method: "POST", body: n }); setN({ name: "", email: "", password: "", role: "tech" }); })}>Crear</button></div></div>
    {msg && <div className="msg">{msg}</div>}<div className="card">{rows.map(t => <Tecnica key={t.id} t={t} run={run} />)}</div></>);
}
function Tecnica({ t, run }) {
  const [name, setName] = useState(t.name), [role, setRole] = useState(t.role || "tech");
  useEffect(() => { setName(t.name); setRole(t.role || "tech"); }, [t.name, t.role]);
  const changed = name.trim() !== t.name || role !== (t.role || "tech");
  return (<div className="row"><div className="team-name-editor">
    <input aria-label={`Nombre de ${t.name}`} value={name} onChange={e => setName(e.target.value)} />
    <select aria-label={`Rol de ${t.name}`} value={role} onChange={e => setRole(e.target.value)}><option value="tech">Normal</option><option value="admin">Administrador</option></select>
    <button disabled={!changed || name.trim().length < 2} onClick={() => run(() => api("/techs/" + t.id, { method: "PATCH", body: { name: name.trim(), role } }))}>Guardar cambios</button>
    <span className="mu">{t.email}</span> {!t.active && <span className="mu">(desactivada)</span>}
  </div><div className="inline">
    <button onClick={() => { const p = prompt("Nueva contraseña (mínimo 8 caracteres):"); p && run(() => api("/techs/" + t.id, { method: "PATCH", body: { password: p } })); }}>Cambiar clave</button>
    {t.email !== "admin@lumi.com" && <button onClick={() => run(() => api("/techs/" + t.id, { method: "PATCH", body: { active: !t.active } }))}>{t.active ? "Desactivar" : "Activar"}</button>}
  </div></div>);
}
function Galeria({ adm }) {
  const [g, setG] = useState([]), [msg, setM] = useState(""), [deleting, setDeleting] = useState("");
  const load = () => api("/gallery").then(setG); useEffect(() => { load(); }, []);
  const up = e => { const file = e.target.files[0]; if (!file) return; const r = new FileReader();
    r.onload = async () => { try { await api("/gallery", { method: "POST", body: { title: file.name.replace(/\.\w+$/, ""), image: r.result } }); setM("✅ Foto subida"); load(); } catch (x) { setM(x.message); } }; r.readAsDataURL(file); e.target.value = ""; };
  const remove = async x => {
    if (!confirm(`¿Eliminar la imagen "${x.title}"?`)) return;
    setM(""); setDeleting(x.id);
    try {
      await api("/gallery/" + x.id, { method: "DELETE" });
      setG(rows => rows.filter(row => row.id !== x.id));
      setM("✅ Imagen eliminada");
    } catch (e) { setM(e.message); }
    finally { setDeleting(""); }
  };
  return (<><div className="card"><b>Subir foto de un diseño</b> <span className="mu">(PNG, JPG o WEBP, máx. 3 MB)</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={up} /></div>{msg && <div className="msg">{msg}</div>}
    <div className="grid gal">{g.map(x => <div key={x.id}><img src={x.url} alt={x.title} />{adm && <button disabled={deleting === x.id} onClick={() => remove(x)}>{deleting === x.id ? "Eliminando…" : "Eliminar imagen"}</button>}</div>)}</div></>);
}
function Contabilidad() {
  const [rows, setRows] = useState([]), [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), type: "income", amount: "", category: "", description: "" });
  const [message, setMessage] = useState(null);
  const load = () => api("/accounting").then(setRows);
  useEffect(() => { load(); }, []);
  const save = async e => {
    e.preventDefault(); setMessage(null);
    try {
      await api("/accounting", { method: "POST", body: form });
      setForm({ date: new Date().toISOString().slice(0, 10), type: "income", amount: "", category: "", description: "" });
      setMessage({ success: "Movimiento registrado." }); await load();
    } catch (error) { setMessage({ error: error.message }); }
  };
  const remove = async row => {
    if (row.appointment_id) { setMessage({ error: "Este ingreso proviene de una cita. Cámbiala a otro estado en Agenda." }); return; }
    if (!confirm("¿Eliminar este movimiento contable?")) return;
    try { await api("/accounting/" + row.id, { method: "DELETE" }); await load(); }
    catch (error) { setMessage({ error: error.message }); }
  };
  const filtered = rows.filter(row => row.date.startsWith(month));
  const income = filtered.filter(row => row.type === "income").reduce((sum, row) => sum + Number(row.amount), 0);
  const expense = filtered.filter(row => row.type === "expense").reduce((sum, row) => sum + Number(row.amount), 0);
  return (<><div className="accounting-summary">
    <div><span>Ingresos del mes</span><strong className="income-total">{cop(income)}</strong></div>
    <div><span>Gastos del mes</span><strong className="expense-total">{cop(expense)}</strong></div>
    <div><span>Saldo neto</span><strong>{cop(income - expense)}</strong></div>
  </div>
  <div className="card accounting-form-card"><b>Registrar movimiento</b><form className="accounting-form" onSubmit={save}>
    <div><label htmlFor="accounting-date">Fecha</label><input id="accounting-date" type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
    <div><label htmlFor="accounting-type">Tipo</label><select id="accounting-type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option value="income">Ingreso</option><option value="expense">Gasto</option></select></div>
    <div><label htmlFor="accounting-amount">Monto</label><input id="accounting-amount" type="number" min="1" max="1000000000" required value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></div>
    <div><label htmlFor="accounting-category">Categoría</label><input id="accounting-category" maxLength={60} required placeholder="Ej. Insumos, servicio" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} /></div>
    <div className="accounting-description"><label htmlFor="accounting-description">Descripción <span className="optional">(opcional)</span></label><input id="accounting-description" maxLength={300} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
    <button className="p" type="submit">Agregar movimiento</button>
  </form>{message && <div className={`password-feedback ${message.success ? "is-success" : "is-error"}`} role={message.success ? "status" : "alert"}>{message.success || message.error}</div>}</div>
  <div className="card accounting-list"><div className="accounting-list-heading"><b>Movimientos</b><label>Mes <input type="month" value={month} onChange={e => setMonth(e.target.value)} /></label></div>
    {filtered.length === 0 && <p className="mu">No hay movimientos en este mes.</p>}
    {filtered.map(row => <div className="row accounting-row" key={row.id}><div><b>{row.category}</b>{row.appointment_id && <span className="accounting-cita">Ingreso automático por cita</span>}{row.description && <div className="mu">{row.description}</div>}<span className="mu">{row.date}</span></div><div className="inline"><strong className={row.type === "income" ? "income-total" : "expense-total"}>{row.type === "income" ? "+" : "-"}{cop(row.amount)}</strong><button disabled={!!row.appointment_id} title={row.appointment_id ? "Gestionado desde la cita" : "Eliminar movimiento"} onClick={() => remove(row)}>Eliminar</button></div></div>)}
  </div></>);
}
function Cuenta() {
  const [oldPassword, setOldPassword] = useState(""), [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState(""), [message, setMessage] = useState(null);
  const [showPasswords, setShowPasswords] = useState(false), [saving, setSaving] = useState(false);
  const save = async e => {
    e.preventDefault(); setMessage(null);
    if (newPassword.length < 8) { setMessage({ error: "La nueva contraseña debe tener mínimo 8 caracteres." }); return; }
    if (newPassword !== repeatPassword) { setMessage({ error: "Las contraseñas nuevas no coinciden." }); return; }
    setSaving(true);
    try {
      await api("/password", { method: "POST", body: { old: oldPassword, new: newPassword } });
      setMessage({ success: "Contraseña actualizada. Usa la nueva la próxima vez que inicies sesión." });
      setOldPassword(""); setNewPassword(""); setRepeatPassword("");
    } catch (e) { setMessage({ error: e.message }); }
    finally { setSaving(false); }
  };
  const inputType = showPasswords ? "text" : "password";
  return (<section className="password-card">
    <header className="password-card-header"><span className="password-mark" aria-hidden="true" />
      <div><p className="eyebrow">Seguridad de la cuenta</p><h2>Cambiar contraseña</h2><p>Actualiza tu clave de acceso al panel.</p></div>
    </header>
    <form className="password-form" onSubmit={save}>
      <div className="password-form-heading"><b>Datos de acceso</b><button type="button" className="password-toggle" aria-pressed={showPasswords} onClick={() => setShowPasswords(value => !value)}>{showPasswords ? "Ocultar" : "Mostrar"} contraseñas</button></div>
      <div className="password-fields">
        <div><label htmlFor="current-password">Contraseña actual</label><input id="current-password" type={inputType} autoComplete="current-password" required value={oldPassword} onChange={e => { setOldPassword(e.target.value); setMessage(null); }} /></div>
        <div><label htmlFor="new-password">Nueva contraseña</label><input id="new-password" type={inputType} autoComplete="new-password" required value={newPassword} onChange={e => { setNewPassword(e.target.value); setMessage(null); }} /></div>
        <div className="password-confirm"><label htmlFor="repeat-password">Confirmar nueva contraseña</label><input id="repeat-password" type={inputType} autoComplete="new-password" required value={repeatPassword} onChange={e => { setRepeatPassword(e.target.value); setMessage(null); }} /></div>
      </div>
      <p className="password-hint">Usa al menos 8 caracteres. No compartas tu contraseña con otras personas.</p>
      {message && <div className={`password-feedback ${message.success ? "is-success" : "is-error"}`} role={message.success ? "status" : "alert"}>{message.success || message.error}</div>}
      <div className="password-form-footer"><span>La nueva clave se aplicará de inmediato.</span><button className="button-primary" type="submit" disabled={saving || !oldPassword || !newPassword || !repeatPassword}>{saving ? "Guardando…" : "Guardar contraseña"}</button></div>
    </form>
  </section>);
}
