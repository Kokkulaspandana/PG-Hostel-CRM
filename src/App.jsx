import { useEffect, useMemo, useState } from 'react'
import { BedDouble, Bell, Building2, CalendarClock, Check, FileUp, IndianRupee, LayoutDashboard, LogOut, MessageCircle, Pencil, Plus, QrCode, Search, Settings, ShieldCheck, Trash2, Users, Wallet, ReceiptText, ChartColumn, X } from 'lucide-react'
import { seedRooms, seedTenants } from './data'
import { apiEnabled, fetchAll, syncTenants, syncRooms, syncExpenses, syncPayments, syncSettings } from './api.js'
import './App.css'

function load(k,f){ try{return JSON.parse(localStorage.getItem(k))??f}catch{return f} }
const money=n=>'₹'+Number(n).toLocaleString('en-IN')
const mask=p=>p&&p.length===10?p.slice(0,2)+'XXXXXX'+p.slice(-2):p
function fmtDate(d){ return d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) }
function tenantDueDate(tenant){
  // Rent due date = tenant joined date, every month. Joined 12th -> due 12th monthly.
  const joinedDay=new Date(tenant.joined).getDate()||1
  const now=new Date(); now.setHours(0,0,0,0)
  const make=(y,m)=>new Date(y,m,Math.min(joinedDay,new Date(y,m+1,0).getDate()))
  let due=make(now.getFullYear(),now.getMonth())
  if(now>due) due=make(now.getFullYear(),now.getMonth()+1)
  return due
}
function addDays(d,n){ const x=new Date(d); x.setDate(x.getDate()+n); return x }
function daysLeft(dateStr){ if(!dateStr)return null; const t=new Date(); t.setHours(0,0,0,0); return Math.ceil((new Date(dateStr)-t)/86400000) }

function Skeleton(){
  return <div className="skeleton-wrap" aria-label="Loading" aria-busy="true">
    <section className="stats">{[1,2,3,4].map(i=><article key={i} className="skel-card">
      <span className="skel skel-icon"/><span className="skel skel-line short"/><span className="skel skel-line big"/><span className="skel skel-line"/></article>)}</section>
    <section className="two-col">
      <div className="panel skel-panel"><span className="skel skel-line title"/>
        {[1,2,3,4,5].map(i=><div className="skel-row" key={i}><span className="skel skel-avatar"/><span className="skel skel-line grow"/><span className="skel skel-line short"/></div>)}</div>
      <div className="panel skel-panel"><span className="skel skel-line title"/>
        {[1,2,3,4,5].map(i=><div className="skel-row" key={i}><span className="skel skel-line grow"/><span className="skel skel-line short"/></div>)}</div>
    </section>
    <section className="panel skel-panel"><span className="skel skel-line title"/>
      {[1,2,3,4].map(i=><div className="skel-row" key={i}><span className="skel skel-avatar"/><span className="skel skel-line grow"/><span className="skel skel-line"/><span className="skel skel-line short"/></div>)}
    </section>
  </div>
}

function ModalSkeleton(){
  return <div className="overlay"><div className="modal skel-panel" aria-label="Loading" aria-busy="true">
    <span className="skel skel-line title"/>
    {[1,2,3,4].map(i=><div className="skel-field" key={i}><span className="skel skel-line short"/><span className="skel skel-input"/></div>)}
    <span className="skel skel-button"/>
  </div></div>
}

export default function App(){
  const [view,setView]=useState('dashboard')
  const [loading,setLoading]=useState(true)
  const [apiReady,setApiReady]=useState(false)
  useEffect(()=>{const t=setTimeout(()=>setLoading(false),650);return ()=>clearTimeout(t)},[view])
  const changeView=id=>{if(id!==view){setLoading(true);setView(id)}}
  const [tenants,setTenants]=useState(()=>load('crm2-tenants',seedTenants).map(t=>({...t,deposit:t.deposit??t.rent})))
  const [rooms,setRooms]=useState(()=>load('crm2-rooms',seedRooms))
  const [settings,setSettings]=useState(()=>load('crm2-settings',{pgName:'Sunrise Women PG',area:'Uppal, Hyderabad',dueDay:5,qrName:'',qrData:''}))
  const [query,setQuery]=useState('')
  const [filter,setFilter]=useState('All')
  const [modal,setModal]=useState(null) // addTenant | room | settings | vacate | reminder
  const [modalLoading,setModalLoading]=useState(false)
  const openModal=m=>{setModalLoading(true);setModal(m)}
  useEffect(()=>{if(!modalLoading)return;const t=setTimeout(()=>setModalLoading(false),450);return ()=>clearTimeout(t)},[modalLoading])
  const [toast,setToast]=useState('')
  const [form,setForm]=useState({name:'',room:'103',phone:'',emergency:'',aadhar:'',rent:6500,deposit:6500,sharing:'3 Sharing',food:'Veg',joined:new Date().toISOString().slice(0,10)})
  const [roomForm,setRoomForm]=useState(null)
  const [settingsForm,setSettingsForm]=useState(settings)
  const [vacateForm,setVacateForm]=useState({tenant:null,date:''})
  const [settleForm,setSettleForm]=useState({tenant:null,damages:0,other:0})
  const [payments,setPayments]=useState(()=>load('crm2-payments',[
    {id:1,tenantId:1,name:'Ananya Reddy',room:'101-A',amount:6500,month:'December 2026',date:'2026-12-03',mode:'UPI'},
    {id:2,tenantId:2,name:'Priya Sharma',room:'101-B',amount:6500,month:'December 2026',date:'2026-12-01',mode:'UPI'},
    {id:3,tenantId:4,name:'Sneha Patil',room:'102-A',amount:8000,month:'December 2026',date:'2026-12-15',mode:'Bank transfer'},
    {id:4,tenantId:6,name:'Harika Rao',room:'201-A',amount:5500,month:'December 2026',date:'2026-12-20',mode:'Cash'},
    {id:5,tenantId:7,name:'Meera Joshi',room:'201-B',amount:5500,month:'December 2026',date:'2026-12-18',mode:'UPI'},
    {id:6,tenantId:9,name:'Ritu Verma',room:'202-A',amount:11000,month:'December 2026',date:'2026-12-10',mode:'UPI'},
    {id:7,tenantId:10,name:'Nisha Gupta',room:'203-A',amount:8000,month:'December 2026',date:'2026-12-25',mode:'UPI'},
    {id:8,tenantId:1,name:'Ananya Reddy',room:'101-A',amount:6500,month:'November 2026',date:'2026-11-03',mode:'UPI'},
    {id:9,tenantId:3,name:'Kavya Nair',room:'101-C',amount:6500,month:'November 2026',date:'2026-11-12',mode:'Cash'},
    {id:10,tenantId:5,name:'Divya Menon',room:'102-B',amount:8000,month:'November 2026',date:'2026-11-02',mode:'UPI'},
  ]))
  const [receipt,setReceipt]=useState(null)
  const [reminderTenant,setReminderTenant]=useState(null)
  const [expenses,setExpenses]=useState(()=>load('crm2-expenses',[
    {id:1,title:'Groceries & vegetables',category:'Food',amount:18500,date:'2026-12-05'},
    {id:2,title:'Cook salary',category:'Staff',amount:12000,date:'2026-12-01'},
    {id:3,title:'Electricity bill',category:'Bills',amount:6400,date:'2026-12-10'},
    {id:4,title:'WiFi recharge',category:'Bills',amount:999,date:'2026-12-03'},
    {id:5,title:'Cleaning staff',category:'Staff',amount:6000,date:'2026-12-01'},
    {id:6,title:'Plumbing repair Room 102',category:'Maintenance',amount:1500,date:'2026-12-18'},
  ]))
  const [expenseForm,setExpenseForm]=useState({title:'',category:'Food',amount:'',date:new Date().toISOString().slice(0,10)})

  useEffect(()=>localStorage.setItem('crm2-tenants',JSON.stringify(tenants)),[tenants])
  useEffect(()=>{ if(!apiEnabled) return
    fetchAll().then(d=>{ if(d.tenants?.length) setTenants(d.tenants.map(t=>({...t,deposit:t.deposit??t.rent})))
      if(d.rooms?.length) setRooms(d.rooms)
      if(d.expenses?.length) setExpenses(d.expenses)
      if(d.payments?.length) setPayments(d.payments)
      if(d.settings?.pgName) setSettings(prev=>({...prev,...d.settings}))
      setApiReady(true)
    }).catch(()=>setApiReady(false))
  },[])
  useEffect(()=>{ if(apiReady) syncTenants(tenants) },[tenants,apiReady])
  useEffect(()=>{ if(apiReady) syncRooms(rooms) },[rooms,apiReady])
  useEffect(()=>{ if(apiReady) syncExpenses(expenses) },[expenses,apiReady])
  useEffect(()=>{ if(apiReady) syncPayments(payments) },[payments,apiReady])
  useEffect(()=>{ if(apiReady) syncSettings(settings) },[settings,apiReady])
  useEffect(()=>localStorage.setItem('crm2-rooms',JSON.stringify(rooms)),[rooms])
  useEffect(()=>localStorage.setItem('crm2-settings',JSON.stringify(settings)),[settings])
  useEffect(()=>localStorage.setItem('crm2-expenses',JSON.stringify(expenses)),[expenses])
  useEffect(()=>localStorage.setItem('crm2-payments',JSON.stringify(payments)),[payments])
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),4000);return ()=>clearTimeout(t)},[toast])

  const totalBeds=rooms.reduce((a,r)=>a+Number(r.beds),0)
  const occupied=tenants.length
  const collected=tenants.filter(t=>t.paid).reduce((a,t)=>a+Number(t.rent),0)
  const dues=tenants.filter(t=>!t.paid)
  const dueAmount=dues.reduce((a,t)=>a+Number(t.rent),0)
  const vacating=tenants.filter(t=>t.vacateDate).sort((a,b)=>a.vacateDate.localeCompare(b.vacateDate))
  const missingAadhar=tenants.filter(t=>!t.aadhar)
  const filtered=tenants.filter(t=>(filter==='All'||(filter==='Paid'&&t.paid)||(filter==='Due'&&!t.paid)||(filter==='Vacating'&&t.vacateDate))&&(t.name+t.room+t.phone).toLowerCase().includes(query.toLowerCase()))
  const roomOccupancy=useMemo(()=>rooms.map(r=>({...r,filled:tenants.filter(t=>t.room===r.room).length})),[rooms,tenants])
  const totalExpenses=expenses.reduce((a,e)=>a+Number(e.amount),0)
  const profit=collected-totalExpenses
  const collectionPct=collected+dueAmount?Math.round(collected/(collected+dueAmount)*100):0
  const occupancyPct=totalBeds?Math.round(occupied/totalBeds*100):0
  const expenseByCategory=['Food','Staff','Bills','Maintenance','Other'].map(c=>({category:c,amount:expenses.filter(e=>e.category===c).reduce((a,e)=>a+Number(e.amount),0)})).filter(x=>x.amount>0)
  const addExpense=e=>{e.preventDefault(); if(!expenseForm.title.trim()||!(Number(expenseForm.amount)>0)){setToast('Please enter expense title and amount');return}
    setExpenses(xs=>[{id:Date.now(),...expenseForm,amount:Number(expenseForm.amount)},...xs]); setExpenseForm({title:'',category:'Food',amount:'',date:new Date().toISOString().slice(0,10)}); setToast('Expense added')}
  const totalDeposits=tenants.reduce((a,t)=>a+(Number(t.deposit)||0),0)
  const settleRefund=t=>Math.max(0,(Number(t.deposit)||0)-(t.paid?0:t.rent)-(Number(settleForm.damages)||0)-(Number(settleForm.other)||0))
  const completeSettlement=()=>{const t=settleForm.tenant; if(!t)return
    setTenants(ts=>ts.filter(x=>x.id!==t.id)); setModal(null)
    setToast(`Settlement done for ${t.name} — refund ${money(settleRefund(t))}, bed ${t.room}-${t.bed} is now vacant`)}
  const upcomingReminders=dues.map(t=>({tenant:t,due:tenantDueDate(t)})).sort((a,b)=>a.due-b.due)

  const currentMonth=new Date().toLocaleDateString('en-IN',{month:'long',year:'numeric'})
  const setPaid=(id,paid)=>{const t=tenants.find(x=>x.id===id); setTenants(ts=>ts.map(x=>x.id===id?{...x,paid}:x))
    if(t&&paid&&!t.paid){setPayments(ps=>[{id:Date.now(),tenantId:id,name:t.name,room:`${t.room}-${t.bed}`,amount:t.rent,month:currentMonth,date:new Date().toISOString().slice(0,10),mode:'UPI'},...ps])}
    if(t&&!paid&&t.paid){setPayments(ps=>ps.filter(x=>!(x.tenantId===id&&x.month===currentMonth)))}
    setToast(paid?'Rent marked as collected — added to payment history':'Rent marked as not collected')}
  const removeTenant=id=>{setTenants(ts=>ts.filter(t=>t.id!==id));setToast('Tenant removed')}

  const addTenant=e=>{e.preventDefault()
    if(form.name.trim().length<3){setToast('Enter tenant full name');return}
    if(!/^[6-9]\d{9}$/.test(form.phone)){setToast('Enter a valid 10-digit mobile number');return}
    if(!/^[6-9]\d{9}$/.test(form.emergency)){setToast('Enter a valid emergency mobile number');return}
    const room=rooms.find(r=>r.room===form.room); const roomTenants=tenants.filter(t=>t.room===form.room)
    if(roomTenants.length>=Number(room.beds)){setToast(`Room ${form.room} is full`);return}
    const bed=String.fromCharCode(65+roomTenants.length)
    setTenants(ts=>[...ts,{id:Date.now(),name:form.name.trim(),room:form.room,bed,phone:mask(form.phone),phoneRaw:form.phone,emergency:mask(form.emergency),aadhar:form.aadhar,rent:Number(form.rent),deposit:Number(form.deposit)||0,paid:false,joined:form.joined||new Date().toISOString().slice(0,10),sharing:form.sharing,food:form.food,vacateDate:''}])
    setModal(null);setForm({name:'',room:rooms[0]?.room||'',phone:'',emergency:'',aadhar:'',rent:6500,deposit:6500,sharing:'3 Sharing',food:'Veg',joined:new Date().toISOString().slice(0,10)})
    setToast(`${form.name} added to room ${form.room}`)}

  const saveRoom=e=>{e.preventDefault(); const f=roomForm
    if(!String(f.room).trim()){setToast('Enter room number');return}
    const duplicate=rooms.some(r=>r.room===String(f.room).trim()&&r.room!==f.original)
    if(duplicate){setToast(`Room ${f.room} already exists`);return}
    const clean={room:String(f.room).trim(),floor:Number(f.floor)||1,sharing:f.sharing,beds:Number(f.beds)||1,rent:Number(f.rent)||0}
    if(f.original){
      setRooms(rs=>rs.map(r=>r.room===f.original?clean:r))
      if(clean.room!==f.original) setTenants(ts=>ts.map(t=>t.room===f.original?{...t,room:clean.room}:t))
      setToast(`Room ${clean.room} updated`)
    } else { setRooms(rs=>[...rs,clean]); setToast(`Room ${clean.room} added`) }
    setModal(null)}

  const saveSettings=e=>{e.preventDefault(); setSettings(settingsForm); setModal(null); setToast('PG settings saved')}
  const onQrUpload=e=>{const file=e.target.files?.[0]; if(!file)return
    const reader=new FileReader(); reader.onload=()=>setSettingsForm(s=>({...s,qrName:file.name,qrData:reader.result})); reader.readAsDataURL(file)}

  const saveVacate=e=>{e.preventDefault(); const t=vacateForm.tenant; if(!vacateForm.date){setToast('Select vacating date');return}
    const left=daysLeft(vacateForm.date)
    setTenants(ts=>ts.map(x=>x.id===t.id?{...x,vacateDate:vacateForm.date}:x)); setModal(null)
    setToast(left>=15?`${t.name} vacate notice saved (${left} days before)`:`Saved, but only ${left} days notice — owner approval needed (15 days rule)`)}

  const reminderMessage=t=>`Hello ${t.name}, this is a friendly reminder from ${settings.pgName}. Your PG rent of ${money(t.rent)} is due on ${fmtDate(tenantDueDate(t))}. Please pay using the owner's QR code attached with this message. Thank you!`
  const openWhatsApp=t=>{
    if(t.phoneRaw){ window.open(`https://wa.me/91${t.phoneRaw}?text=${encodeURIComponent(reminderMessage(t))}`,'_blank') }
    else setToast('Sample tenant — add a real tenant number to send WhatsApp message')
  }

  const nav=[['dashboard',LayoutDashboard,'Dashboard'],['tenants',Users,'Tenants'],['rooms',BedDouble,'Rooms'],['payments',Wallet,'Payments & Reminders'],['expenses',ReceiptText,'Expenses'],['reports',ChartColumn,'Reports']]

  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><Building2 size={21}/></span><span><strong>PG Hostel CRM</strong><small>Owner Dashboard</small></span></div>
      <nav>{nav.map(([id,Icon,label])=><button key={id} className={view===id?'active':''} onClick={()=>changeView(id)}><Icon size={18}/>{label}
        {id==='payments'&&dues.length>0&&<span className="badge">{dues.length}</span>}
        {id==='tenants'&&vacating.length>0&&<span className="badge amber">{vacating.length}</span>}</button>)}</nav>
      <div className="side-pg">
        <strong>{settings.pgName}</strong><span>{settings.area}</span><span>{occupied}/{totalBeds} beds filled</span>
        <button onClick={()=>{setSettingsForm(settings);openModal('settings')}}><Pencil size={14}/> Edit PG name & settings</button>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div><h1>{nav.find(n=>n[0]===view)[2]}</h1><p>{settings.pgName} · {settings.area}</p></div>
        <button className="primary" onClick={()=>openModal('addTenant')}><Plus size={17}/> Add Tenant</button>
      </header>

      {loading?<Skeleton/>:<>
      {view==='dashboard'&&<>
        <section className="stats">
          <article><span className="stat-icon blue"><Users size={20}/></span><span>Total Tenants</span><strong>{occupied}</strong><small>{totalBeds-occupied} beds vacant</small></article>
          <article><span className="stat-icon green"><IndianRupee size={20}/></span><span>Rent Collected</span><strong>{money(collected)}</strong><small>this month</small></article>
          <article><span className="stat-icon red"><Wallet size={20}/></span><span>Pending Dues</span><strong>{money(dueAmount)}</strong><small>{dues.length} tenants pending</small></article>
          <article className="stat-click" role="button" tabIndex="0" onClick={()=>openModal('vacatingList')} onKeyDown={e=>{if(e.key==='Enter')openModal('vacatingList')}} title="Click to see who is vacating"><span className="stat-icon amber"><LogOut size={20}/></span><span>Vacating Soon</span><strong>{vacating.length}</strong><small>{missingAadhar.length} Aadhar pending · Click for details</small></article>
        </section>

        <section className="alert-strip">
          <CalendarClock size={20}/>
          <div><strong>WhatsApp rent reminders are ON</strong>
          {upcomingReminders[0]?<span>Next: {upcomingReminders[0].tenant.name} due {fmtDate(upcomingReminders[0].due)} · reminders {fmtDate(addDays(upcomingReminders[0].due,-2))} and {fmtDate(addDays(upcomingReminders[0].due,-1))} at 10:00 AM with owner QR</span>:<span>All tenants paid — no reminders pending</span>}</div>
          <button className="mini outline" onClick={()=>changeView('payments')}>View schedule</button>
        </section>

        <section className="two-col">
          <div className="panel"><div className="panel-head"><h2>Room occupancy</h2><button onClick={()=>changeView('rooms')}>Edit rooms</button></div>
            {roomOccupancy.map(r=><div className="occ-row" key={r.room}><span><strong>Room {r.room}</strong><small>{r.sharing} · {money(r.rent)}</small></span>
              <span className="occ-bar"><span style={{width:Math.min(100,r.filled/r.beds*100)+'%'}}/></span><b>{r.filled}/{r.beds}</b></div>)}
          </div>
          <div className="panel"><div className="panel-head"><h2>Owner alerts</h2></div>
            {vacating.map(t=><div className="alert-row" key={t.id}><LogOut size={17}/><span><strong>{t.name} vacating</strong><small>Room {t.room}-{t.bed} · {fmtDate(new Date(t.vacateDate))} · {daysLeft(t.vacateDate)} days left</small></span></div>)}
            {missingAadhar.map(t=><div className="alert-row" key={'a'+t.id}><ShieldCheck size={17}/><span><strong>Aadhar pending — {t.name}</strong><small>Room {t.room}-{t.bed} · collect Aadhar copy</small></span></div>)}
            {vacating.length===0&&missingAadhar.length===0&&<p className="hint">No alerts. Everything looks good.</p>}
            <div className="panel-head top-gap"><h2>Rent dues</h2><button onClick={()=>changeView('payments')}>Payments</button></div>
            {dues.length===0?<p className="hint">All tenants paid this month.</p>:dues.map(t=><div className="due-row" key={t.id}><span><strong>{t.name}</strong><small>Room {t.room}-{t.bed}</small></span><span className="due-amt">{money(t.rent)}</span>
              <button className="mini" onClick={()=>setPaid(t.id,true)}>Collected</button></div>)}
          </div>
        </section>
      </>}

      {view==='tenants'&&<section className="panel">
        <div className="toolbar"><div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name, room, phone…" aria-label="Search tenants"/></div>
        <div className="tabs">{['All','Paid','Due','Vacating'].map(f=><button key={f} className={filter===f?'active':''} onClick={()=>setFilter(f)}>{f}</button>)}</div></div>
        <div className="table-wrap"><table className="tenants-table"><thead><tr><th>Tenant</th><th>Emergency</th><th>Aadhar</th><th>Room</th><th>Rent</th><th>Deposit</th><th>Status</th><th>Vacate</th><th>Actions</th></tr></thead>
        <tbody>{filtered.map(t=><tr key={t.id}>
          <td><strong>{t.name}</strong><small>{t.phone} · {t.food} · Joined {fmtDate(new Date(t.joined))}</small></td>
          <td>{t.emergency||'—'}</td>
          <td>{t.aadhar?<span className="pill green"><Check size={12}/> Uploaded</span>:<span className="pill red">Pending</span>}<small className="block">{t.aadhar}</small></td>
          <td>{t.room}-{t.bed}<small className="block">{t.sharing}</small></td><td>{money(t.rent)}</td><td>{money(t.deposit||0)}</td>
          <td><span className={t.paid?'pill green':'pill red'}>{t.paid?'Collected':'Not collected'}</span></td>
          <td>{t.vacateDate?<span className="pill amber">{fmtDate(new Date(t.vacateDate))} · {daysLeft(t.vacateDate)}d</span>:'—'}</td>
          <td className="row-actions">
            <button className="mini outline" onClick={()=>{setVacateForm({tenant:t,date:t.vacateDate||''});openModal('vacate')}}><LogOut size={13}/> Record vacate notice</button>
            {t.vacateDate&&<button className="mini" onClick={()=>{setSettleForm({tenant:t,damages:0,other:0});openModal('settle')}}><Wallet size={13}/> Settle deposit</button>}
            <button className="icon-danger" onClick={()=>removeTenant(t.id)} aria-label="Remove tenant"><Trash2 size={15}/></button>
          </td></tr>)}</tbody></table>
        {filtered.length===0&&<p className="hint center">No tenants found.</p>}</div>
        <p className="hint">Vacate rule: the tenant must inform the owner at least <strong>15 days before</strong> vacating (by call or WhatsApp). The owner then records it here using “Record vacate notice”, and it appears as a dashboard alert.</p>
      </section>}

      {view==='rooms'&&<>
        <div className="toolbar"><p className="hint no-margin">Owner can add rooms and edit room number, price and sharing anytime.</p>
        <button className="primary" onClick={()=>{setRoomForm({original:null,room:'',floor:1,sharing:'3 Sharing',beds:3,rent:6500});openModal('room')}}><Plus size={16}/> Add Room</button></div>
        <section className="room-grid">{roomOccupancy.map(r=><article className="room-card" key={r.room}>
          <div className="room-top"><strong>Room {r.room}</strong><span className={r.filled>=r.beds?'pill red':'pill green'}>{r.filled>=r.beds?'Full':`${r.beds-r.filled} vacant`}</span></div>
          <p>Floor {r.floor} · {r.sharing} · {money(r.rent)}/month</p>
          <div className="beds">{Array.from({length:Number(r.beds)}).map((_,i)=>{const t=tenants.filter(x=>x.room===r.room)[i];return <div key={i} className={t?'bed filled':'bed'}><BedDouble size={16}/><span>{t?t.name:'Vacant bed'}</span></div>})}</div>
          <button className="details-btn" onClick={()=>{setRoomForm({original:r.room,...r});openModal('room')}}><Pencil size={14}/> Edit room / price / sharing</button>
        </article>)}</section>
      </>}

      {view==='payments'&&<>
        <section className="panel reminder-panel">
          <div className="reminder-head"><span className="wa-icon"><MessageCircle size={22}/></span>
            <div><h2>Automatic WhatsApp rent reminders</h2>
            <p>Each tenant's due date is calculated automatically from their <strong>joined date</strong>. Example: joined on the 12th, rent is due on the 12th every month, with reminders on the 10th and 11th at <strong>10:00 AM</strong> with the owner QR code.</p></div>
            <button className="mini outline" onClick={()=>{setSettingsForm(settings);openModal('settings')}}><Settings size={14}/> Reminder settings</button></div>
          <div className="schedule-list">
            {upcomingReminders.length===0?<p className="hint">All tenants paid — no reminders scheduled.</p>
            :upcomingReminders.map(({tenant:t,due})=><div className="schedule-row" key={t.id}>
              <span className="sched-name"><strong>{t.name}</strong><small>Joined {fmtDate(new Date(t.joined))} · Room {t.room}-{t.bed}</small></span>
              <span><small>Due date</small><strong>{fmtDate(due)}</strong></span>
              <span><small>1st reminder</small><strong>{fmtDate(addDays(due,-2))} · 10 AM</strong></span>
              <span><small>2nd reminder</small><strong>{fmtDate(addDays(due,-1))} · 10 AM</strong></span>
              <span className="due-amt">{money(t.rent)}</span>
            </div>)}
          </div>
          <div className="qr-row">
            {settings.qrData?<img src={settings.qrData} alt="Owner payment QR code" className="qr-img"/>
            :<div className="qr-placeholder"><QrCode size={54}/><span>Owner QR not uploaded</span></div>}
            <div><strong>Owner payment QR</strong><p className="hint">{settings.qrName?settings.qrName+' — this QR is attached with every reminder message.':'Upload your UPI QR in settings. It will be attached with every WhatsApp reminder.'}</p>
            <button className="mini outline" onClick={()=>{setSettingsForm(settings);openModal('settings')}}>Upload / change QR</button></div>
          </div>
          <p className="hint">Demo note: schedule and message are ready here. For automatic sending to real tenants, connect WhatsApp Business API with the Spring Boot backend.</p>
        </section>

        <section className="panel">
          <div className="pay-summary"><div><span>Collected</span><strong className="green-text">{money(collected)}</strong></div>
          <div><span>Not collected</span><strong className="red-text">{money(dueAmount)}</strong></div>
          <div><span>Total expected</span><strong>{money(collected+dueAmount)}</strong></div></div>
          {tenants.map(t=><div className="pay-row" key={t.id}>
            <label className="pay-check"><input type="checkbox" checked={t.paid} onChange={e=>setPaid(t.id,e.target.checked)} aria-label={`Rent collected from ${t.name}`}/></label>
            <span className="pay-name"><strong>{t.name}</strong><small>Room {t.room}-{t.bed} · Joined {fmtDate(new Date(t.joined))} · Due {fmtDate(tenantDueDate(t))}</small></span>
            <span className="due-amt">{money(t.rent)}</span>
            <button className={t.paid?'collect-btn active-green':'collect-btn'} onClick={()=>setPaid(t.id,true)}><Check size={14}/> Collected</button>
            <button className={!t.paid?'collect-btn active-red':'collect-btn'} onClick={()=>setPaid(t.id,false)}><X size={14}/> Not collected</button>
            {!t.paid&&<button className="mini wa" onClick={()=>{setReminderTenant(t);openModal('reminder')}}><MessageCircle size={14}/> Reminder preview</button>}
          </div>)}
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Payment history</h2><span className="hint">{payments.length} payments recorded</span></div>
          <div className="table-wrap"><table className="tenants-table"><thead><tr><th>Tenant</th><th>Room</th><th>Month</th><th>Paid on</th><th>Mode</th><th>Amount</th><th>Receipt</th></tr></thead>
          <tbody>{payments.map(pay=><tr key={pay.id}>
            <td><strong>{pay.name}</strong></td><td>{pay.room}</td><td>{pay.month}</td>
            <td>{fmtDate(new Date(pay.date))}</td><td>{pay.mode}</td><td><strong>{money(pay.amount)}</strong></td>
            <td><button className="mini outline" onClick={()=>{setReceipt(pay);openModal('receipt')}}><ReceiptText size={13}/> Receipt</button></td>
          </tr>)}</tbody></table></div>
          {payments.length===0&&<p className="hint">No payments recorded yet. Mark rent as collected to add entries.</p>}
        </section>
      </>}

      {view==='expenses'&&<section className="two-col">
        <form className="panel form" onSubmit={addExpense}><h2>Add expense</h2>
          <label>Expense title *<input value={expenseForm.title} onChange={e=>setExpenseForm({...expenseForm,title:e.target.value})} placeholder="e.g. Groceries, cook salary"/></label>
          <div className="form-row">
            <label>Category<select value={expenseForm.category} onChange={e=>setExpenseForm({...expenseForm,category:e.target.value})}><option>Food</option><option>Staff</option><option>Bills</option><option>Maintenance</option><option>Other</option></select></label>
            <label>Amount (₹) *<input type="number" value={expenseForm.amount} onChange={e=>setExpenseForm({...expenseForm,amount:e.target.value})} placeholder="0"/></label>
          </div>
          <label>Date<input type="date" value={expenseForm.date} onChange={e=>setExpenseForm({...expenseForm,date:e.target.value})}/></label>
          <button className="primary" type="submit"><Plus size={16}/> Add expense</button>
          <div className="pay-summary one"><div><span>Total expenses</span><strong className="red-text">{money(totalExpenses)}</strong></div></div>
        </form>
        <div className="panel"><h2>Expense list</h2>
          {expenses.map(e=><div className="due-row" key={e.id}><span><strong>{e.title}</strong><small>{e.category} · {fmtDate(new Date(e.date))}</small></span>
            <span className="due-amt">{money(e.amount)}</span>
            <button className="icon-danger" onClick={()=>setExpenses(xs=>xs.filter(x=>x.id!==e.id))} aria-label="Delete expense"><Trash2 size={15}/></button></div>)}
          {expenses.length===0&&<p className="hint">No expenses yet.</p>}
        </div>
      </section>}


      {view==='reports'&&<>
        <section className="stats">
          <article><span className="stat-icon green"><IndianRupee size={20}/></span><span>Income Collected</span><strong>{money(collected)}</strong><small>{collectionPct}% of expected rent</small></article>
          <article><span className="stat-icon red"><ReceiptText size={20}/></span><span>Total Expenses</span><strong>{money(totalExpenses)}</strong><small>{expenses.length} expense entries</small></article>
          <article><span className="stat-icon blue"><ChartColumn size={20}/></span><span>Net Profit</span><strong className={profit>=0?'green-text':'red-text'}>{money(profit)}</strong><small>income minus expenses</small></article>
          <article><span className="stat-icon amber"><BedDouble size={20}/></span><span>Occupancy</span><strong>{occupancyPct}%</strong><small>{occupied}/{totalBeds} beds filled</small></article>
        </section>
        <section className="two-col">
          <div className="panel"><h2>Expenses by category</h2>
            {expenseByCategory.map(x=><div className="occ-row" key={x.category}><span><strong>{x.category}</strong></span>
              <span className="occ-bar"><span style={{width:(totalExpenses?x.amount/totalExpenses*100:0)+'%'}}/></span><b>{money(x.amount)}</b></div>)}
            {expenseByCategory.length===0&&<p className="hint">No expenses yet.</p>}
          </div>
          <div className="panel"><h2>Owner summary</h2>
            <div className="due-row"><span><strong>Expected rent</strong><small>all tenants</small></span><span className="due-amt neutral">{money(collected+dueAmount)}</span></div>
            <div className="due-row"><span><strong>Collected</strong><small>{tenants.filter(t=>t.paid).length} tenants paid</small></span><span className="due-amt green-text">{money(collected)}</span></div>
            <div className="due-row"><span><strong>Pending dues</strong><small>{dues.length} tenants pending</small></span><span className="due-amt">{money(dueAmount)}</span></div>
            <div className="due-row"><span><strong>Vacant beds</strong><small>available for new tenants</small></span><span className="due-amt neutral">{totalBeds-occupied} beds</span></div>
            <div className="due-row"><span><strong>Security deposits held</strong><small>refundable at vacating</small></span><span className="due-amt neutral">{money(totalDeposits)}</span></div>
            <div className="due-row"><span><strong>Vacating soon</strong><small>tenants who gave 15-day notice</small></span><span className="due-amt neutral">{vacating.length} tenants</span></div>
          </div>
        </section>
      </>}


      </>}
      <footer>{settings.pgName} · {apiReady?'Connected to Spring Boot + database API.':'Demo mode with sample data — changes stay in your browser until the backend API is connected.'}</footer>
    </main>

    {!modalLoading&&modal==='addTenant'&&<div className="overlay" onClick={()=>setModal(null)}><form className="modal form" onClick={e=>e.stopPropagation()} onSubmit={addTenant}>
      <button type="button" className="close" onClick={()=>setModal(null)} aria-label="Close"><X size={19}/></button>
      <h2>Add new tenant</h2>
      <label>Full name *<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Tenant name"/></label>
      <div className="form-row">
        <label>Mobile number *<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value.replace(/\D/g,'').slice(0,10)})} placeholder="10-digit mobile" inputMode="numeric"/></label>
        <label>Emergency mobile *<input value={form.emergency} onChange={e=>setForm({...form,emergency:e.target.value.replace(/\D/g,'').slice(0,10)})} placeholder="Parent / guardian number" inputMode="numeric"/></label>
      </div>
      <label>Aadhar card upload
        <span className="upload-box"><FileUp size={19}/><span>{form.aadhar||'Upload Aadhar photo or PDF'}</span>
        <input type="file" accept="image/*,.pdf" onChange={e=>setForm({...form,aadhar:e.target.files?.[0]?.name||''})}/></span>
        <small className="hint">In this demo the file stays in your browser. In the real app it is saved in secure storage.</small></label>
      <div className="form-row">
        <label>Room<select value={form.room} onChange={e=>{const r=rooms.find(x=>x.room===e.target.value);setForm({...form,room:r.room,rent:r.rent,deposit:r.rent,sharing:r.sharing})}}>{rooms.map(r=><option key={r.room} value={r.room}>Room {r.room} · {r.sharing} · {money(r.rent)}</option>)}</select></label>
        <label>Rent (₹)<input type="number" value={form.rent} onChange={e=>setForm({...form,rent:e.target.value})}/></label>
        <label>Security deposit (₹)<input type="number" value={form.deposit} onChange={e=>setForm({...form,deposit:e.target.value})}/></label>
      </div>
      <label>Joined date *<input type="date" value={form.joined} onChange={e=>setForm({...form,joined:e.target.value})}/>
        <small className="hint">Rent due date is calculated automatically from this date every month. Reminders go 2 days before and 1 day before, at 10:00 AM.</small></label>
      <label>Food preference<select value={form.food} onChange={e=>setForm({...form,food:e.target.value})}><option>Veg</option><option>Non-Veg</option></select></label>
      <button className="primary" type="submit"><Plus size={16}/> Add tenant</button>
    </form></div>}

    {!modalLoading&&modal==='room'&&roomForm&&<div className="overlay" onClick={()=>setModal(null)}><form className="modal form" onClick={e=>e.stopPropagation()} onSubmit={saveRoom}>
      <button type="button" className="close" onClick={()=>setModal(null)} aria-label="Close"><X size={19}/></button>
      <h2>{roomForm.original?`Edit Room ${roomForm.original}`:'Add new room'}</h2>
      <div className="form-row">
        <label>Room number *<input value={roomForm.room} onChange={e=>setRoomForm({...roomForm,room:e.target.value})} placeholder="e.g. 104"/></label>
        <label>Floor<input type="number" value={roomForm.floor} onChange={e=>setRoomForm({...roomForm,floor:e.target.value})}/></label>
      </div>
      <div className="form-row">
        <label>Sharing<select value={roomForm.sharing} onChange={e=>setRoomForm({...roomForm,sharing:e.target.value,beds:e.target.value==='Single'?1:parseInt(e.target.value)||3})}>
          <option>Single</option><option>2 Sharing</option><option>3 Sharing</option><option>4 Sharing</option><option>5 Sharing</option><option>6 Sharing</option></select></label>
        <label>Price / rent (₹) *<input type="number" value={roomForm.rent} onChange={e=>setRoomForm({...roomForm,rent:e.target.value})}/></label>
      </div>
      <label>Total beds<input type="number" min="1" max="10" value={roomForm.beds} onChange={e=>setRoomForm({...roomForm,beds:e.target.value})}/></label>
      <button className="primary" type="submit"><Check size={16}/> {roomForm.original?'Save changes':'Add room'}</button>
    </form></div>}

    {!modalLoading&&modal==='settings'&&<div className="overlay" onClick={()=>setModal(null)}><form className="modal form" onClick={e=>e.stopPropagation()} onSubmit={saveSettings}>
      <button type="button" className="close" onClick={()=>setModal(null)} aria-label="Close"><X size={19}/></button>
      <h2>PG settings</h2>
      <label>PG name *<input value={settingsForm.pgName} onChange={e=>setSettingsForm({...settingsForm,pgName:e.target.value})} placeholder="Your PG name"/></label>
      <label>Area / address<input value={settingsForm.area} onChange={e=>setSettingsForm({...settingsForm,area:e.target.value})} placeholder="Uppal, Hyderabad"/></label>
      <label>Owner payment QR code
        <span className="upload-box"><QrCode size={19}/><span>{settingsForm.qrName||'Upload UPI QR image'}</span>
        <input type="file" accept="image/*" onChange={onQrUpload}/></span></label>
      {settingsForm.qrData&&<img src={settingsForm.qrData} alt="Owner QR preview" className="qr-img center"/>}
      <button className="primary" type="submit"><Check size={16}/> Save settings</button>
    </form></div>}

    {!modalLoading&&modal==='vacate'&&vacateForm.tenant&&<div className="overlay" onClick={()=>setModal(null)}><form className="modal form" onClick={e=>e.stopPropagation()} onSubmit={saveVacate}>
      <button type="button" className="close" onClick={()=>setModal(null)} aria-label="Close"><X size={19}/></button>
      <h2>Record vacate notice — {vacateForm.tenant.name}</h2>
      <p className="hint">The tenant informs the owner (call or WhatsApp) at least <strong>15 days before</strong> vacating. Record that date here — it will show as a dashboard alert so the bed can be planned in advance.</p>
      <label>Vacating date<input type="date" value={vacateForm.date} onChange={e=>setVacateForm({...vacateForm,date:e.target.value})}/></label>
      {vacateForm.date&&<p className={daysLeft(vacateForm.date)>=15?'ok-text':'warn-text'}>{daysLeft(vacateForm.date)} days notice {daysLeft(vacateForm.date)>=15?'— rule satisfied':'— less than 15 days, owner approval required'}</p>}
      <button className="primary" type="submit"><Bell size={16}/> Save vacate notice</button>
    </form></div>}

    {!modalLoading&&modal==='reminder'&&reminderTenant&&<div className="overlay" onClick={()=>setModal(null)}><div className="modal" onClick={e=>e.stopPropagation()}>
      <button className="close" onClick={()=>setModal(null)} aria-label="Close"><X size={19}/></button>
      <h2>WhatsApp reminder preview</h2>
      <p className="hint">{reminderTenant.name} joined {fmtDate(new Date(reminderTenant.joined))} · Due {fmtDate(tenantDueDate(reminderTenant))} · Reminders {fmtDate(addDays(tenantDueDate(reminderTenant),-2))} and {fmtDate(addDays(tenantDueDate(reminderTenant),-1))} at 10:00 AM</p>
      <div className="wa-bubble">
        <p>{reminderMessage(reminderTenant)}</p>
        {settings.qrData?<img src={settings.qrData} alt="Owner payment QR" className="qr-img"/>
        :<div className="qr-placeholder small"><QrCode size={42}/><span>Owner QR attached here</span></div>}
        <small>10:00 AM ✓✓</small>
      </div>
      <button className="primary wa-send" onClick={()=>openWhatsApp(reminderTenant)}><MessageCircle size={16}/> Send on WhatsApp now</button>
    </div></div>}

    {!modalLoading&&modal==='receipt'&&receipt&&<div className="overlay" onClick={()=>setModal(null)}><div className="modal" onClick={e=>e.stopPropagation()}>
      <button className="close" onClick={()=>setModal(null)} aria-label="Close"><X size={19}/></button>
      <div className="receipt">
        <div className="receipt-head"><Building2 size={26}/><div><strong>{settings.pgName}</strong><small>{settings.area}</small></div>
        <span className="pill green">PAID</span></div>
        <h2>Rent Receipt</h2>
        <div className="settle-rows">
          <div><span>Receipt no.</span><strong>RCPT-{String(receipt.id).slice(-6)}</strong></div>
          <div><span>Tenant</span><strong>{receipt.name}</strong></div>
          <div><span>Room</span><strong>{receipt.room}</strong></div>
          <div><span>Rent for</span><strong>{receipt.month}</strong></div>
          <div><span>Paid on</span><strong>{fmtDate(new Date(receipt.date))}</strong></div>
          <div><span>Payment mode</span><strong>{receipt.mode}</strong></div>
          <div className="settle-total"><span>Amount received</span><strong>{money(receipt.amount)}</strong></div>
        </div>
        <p className="hint center">Thank you for your payment.</p>
      </div>
      <button className="primary full wa-send" onClick={()=>{const t=tenants.find(x=>x.id===receipt.tenantId)
        const msg=`Hello ${receipt.name}, your rent payment is received.\n\n${settings.pgName} — Rent Receipt\nReceipt No: RCPT-${String(receipt.id).slice(-6)}\nRoom: ${receipt.room}\nRent for: ${receipt.month}\nPaid on: ${fmtDate(new Date(receipt.date))}\nMode: ${receipt.mode}\nAmount: ${money(receipt.amount)}\n\nThank you!`
        if(t?.phoneRaw){window.open(`https://wa.me/91${t.phoneRaw}?text=${encodeURIComponent(msg)}`,'_blank')}
        else setToast('Sample tenant — WhatsApp opens for tenants with a real number')}}><MessageCircle size={16}/> Send receipt on WhatsApp</button>
      <button className="primary full outline-btn" onClick={()=>window.print()}><ReceiptText size={16}/> Print / save receipt</button>
    </div></div>}

    {!modalLoading&&modal==='settle'&&settleForm.tenant&&<div className="overlay" onClick={()=>setModal(null)}><div className="modal" onClick={e=>e.stopPropagation()}>
      <button className="close" onClick={()=>setModal(null)} aria-label="Close"><X size={19}/></button>
      <h2>Deposit settlement — {settleForm.tenant.name}</h2>
      <p className="hint">Room {settleForm.tenant.room}-{settleForm.tenant.bed} · Vacating {settleForm.tenant.vacateDate?fmtDate(new Date(settleForm.tenant.vacateDate)):'—'}</p>
      <div className="settle-rows">
        <div><span>Security deposit</span><strong>{money(settleForm.tenant.deposit||0)}</strong></div>
        <div><span>Pending rent</span><strong className="red-text">− {money(settleForm.tenant.paid?0:settleForm.tenant.rent)}</strong></div>
        <label>Damage charges (₹)<input type="number" min="0" value={settleForm.damages} onChange={e=>setSettleForm({...settleForm,damages:e.target.value})}/></label>
        <label>Other deductions (₹)<input type="number" min="0" value={settleForm.other} onChange={e=>setSettleForm({...settleForm,other:e.target.value})}/></label>
        <div className="settle-total"><span>Refund to tenant</span><strong>{money(settleRefund(settleForm.tenant))}</strong></div>
      </div>
      <button className="primary full" onClick={completeSettlement}><Check size={16}/> Complete settlement &amp; vacate bed</button>
      <p className="hint center">Tenant will be removed and the bed becomes vacant.</p>
    </div></div>}

    {!modalLoading&&modal==='vacatingList'&&<div className="overlay" onClick={()=>setModal(null)}><div className="modal wide" onClick={e=>e.stopPropagation()}>
      <button className="close" onClick={()=>setModal(null)} aria-label="Close"><X size={19}/></button>
      <h2>Vacating soon — tenant details</h2>
      {vacating.length===0?<p className="hint">No tenants are vacating right now.</p>
      :vacating.map(t=><div className="vacate-detail" key={t.id}>
        <div className="vacate-head"><strong>{t.name}</strong><span className="pill amber">{fmtDate(new Date(t.vacateDate))} · {daysLeft(t.vacateDate)} days left</span></div>
        <div className="detail-grid">
          <span><small>Room</small>{t.room}-{t.bed} · {t.sharing}</span>
          <span><small>Mobile</small>{t.phone}</span>
          <span><small>Emergency</small>{t.emergency||'—'}</span>
          <span><small>Joined</small>{fmtDate(new Date(t.joined))}</span>
          <span><small>Rent</small>{money(t.rent)} · {t.paid?'Collected':'Not collected'}</span>
          <span><small>Aadhar</small>{t.aadhar?'Uploaded':'Pending'}</span>
          <span><small>Deposit</small>{money(t.deposit||0)}</span>
        </div>
      </div>)}
    </div></div>}

    {modal&&modalLoading&&<ModalSkeleton/>}
    {toast&&<div className="toast" role="status"><Check size={17}/>{toast}</div>}
  </div>
}
