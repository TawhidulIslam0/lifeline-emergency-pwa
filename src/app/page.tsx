"use client";

import { FormEvent, useEffect, useState } from "react";
import { clearProfile, EmergencyContact, EmergencyProfile, loadProfile, saveProfile } from "@/lib/emergency-store";

const blank: EmergencyProfile = { fullName: "", bloodType: "", allergies: "", medications: "", conditions: "", emergencyNotes: "", contacts: [], updatedAt: "" };
const input = "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100";

export default function Home() {
  const [profile, setProfile] = useState<EmergencyProfile>(blank);
  const [editing, setEditing] = useState(true);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => { loadProfile().then((value) => { if (value) { setProfile(value); setEditing(false); } }).finally(() => setReady(true)); }, []);
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(console.error);
  }, []);
  const update = (field: keyof Omit<EmergencyProfile, "contacts" | "updatedAt">, value: string) => setProfile((p) => ({ ...p, [field]: value }));
  const updateContact = (id: string, field: keyof EmergencyContact, value: string) => setProfile((p) => ({ ...p, contacts: p.contacts.map((c) => c.id === id ? { ...c, [field]: value } : c) }));
  const addContact = () => setProfile((p) => ({ ...p, contacts: [...p.contacts, { id: crypto.randomUUID(), name: "", relationship: "", phone: "" }] }));

  async function save(event: FormEvent) {
    event.preventDefault();
    const value = { ...profile, updatedAt: new Date().toISOString() };
    await saveProfile(value); setProfile(value); setEditing(false); setNotice("Saved locally — available offline.");
  }
  async function erase() {
    if (window.confirm("Erase all emergency data stored in this browser?")) { await clearProfile(); setProfile(blank); setEditing(true); setNotice(""); }
  }
  if (!ready) return <main className="grid min-h-screen place-items-center">Loading your emergency card…</main>;

  return <main className="min-h-screen bg-slate-50 pb-10">
    <header className="bg-slate-950 px-5 py-5 text-white"><div className="mx-auto flex max-w-3xl justify-between"><div><p className="text-xs font-bold tracking-[.2em] text-teal-300">OFFLINE READY</p><h1 className="text-2xl font-bold">LifeLine</h1></div><span className="rounded-full bg-teal-400/15 px-3 py-1 text-sm font-semibold text-teal-200">Emergency info</span></div></header>
    <div className="mx-auto max-w-3xl px-5 pt-7">{notice && <p role="status" className="mb-4 rounded-xl bg-teal-100 px-4 py-3 font-medium text-teal-900">{notice}</p>}
      {!editing ? <Card profile={profile} onEdit={() => setEditing(true)} /> :
        <form onSubmit={save} className="space-y-5">
          <section className="rounded-2xl bg-teal-900 p-5 text-white"><h2 className="text-xl font-bold">Your emergency profile</h2><p className="mt-1 text-sm text-teal-100">Stored on this device and available without a connection.</p></section>
          <Box title="Critical medical information">
            <Label text="Full name"><input required className={input} value={profile.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="Your full name" /></Label>
            <Label text="Blood type"><select className={input} value={profile.bloodType} onChange={(e) => update("bloodType", e.target.value)}><option value="">Select blood type</option>{["A+","A-","B+","B-","AB+","AB-","O+","O-","Unknown"].map((x) => <option key={x}>{x}</option>)}</select></Label>
            <Label text="Allergies"><textarea className={input} value={profile.allergies} onChange={(e) => update("allergies", e.target.value)} placeholder="e.g. Penicillin, peanuts" rows={2} /></Label>
            <Label text="Medical conditions"><textarea className={input} value={profile.conditions} onChange={(e) => update("conditions", e.target.value)} rows={2} /></Label>
            <Label text="Current medications"><textarea className={input} value={profile.medications} onChange={(e) => update("medications", e.target.value)} rows={2} /></Label>
            <Label text="Important notes"><textarea className={input} value={profile.emergencyNotes} onChange={(e) => update("emergencyNotes", e.target.value)} placeholder="Communication needs, physician, directives…" rows={3} /></Label>
          </Box>
          <Box title="Emergency contacts">{profile.contacts.map((c, i) => <div className="mb-5 border-b border-slate-100 pb-5 last:mb-0 last:border-0 last:pb-0" key={c.id}><div className="flex justify-between"><strong>Contact {i + 1}</strong><button type="button" onClick={() => setProfile((p) => ({ ...p, contacts: p.contacts.filter((x) => x.id !== c.id) }))} className="text-sm font-bold text-red-600">Remove</button></div><input className={input} value={c.name} onChange={(e) => updateContact(c.id, "name", e.target.value)} placeholder="Name" aria-label="Contact name" /><input className={input} value={c.relationship} onChange={(e) => updateContact(c.id, "relationship", e.target.value)} placeholder="Relationship" aria-label="Contact relationship" /><input className={input} value={c.phone} onChange={(e) => updateContact(c.id, "phone", e.target.value)} placeholder="Phone number" type="tel" aria-label="Contact phone" /></div>)}<button type="button" onClick={addContact} className="rounded-lg bg-teal-50 px-4 py-2 font-bold text-teal-800">+ Add contact</button></Box>
          <button className="w-full rounded-xl bg-teal-700 px-4 py-4 text-lg font-bold text-white shadow-md">Save emergency card</button>
          {profile.updatedAt && <><button type="button" onClick={() => setEditing(false)} className="w-full font-semibold text-slate-600">Cancel editing</button><button type="button" onClick={erase} className="w-full text-sm font-semibold text-red-600">Erase all local data</button></>}
        </form>}
    </div>
  </main>;
}

function Card({ profile, onEdit }: { profile: EmergencyProfile; onEdit: () => void }) {
  return <section className="space-y-5"><div className="rounded-3xl bg-red-600 p-6 text-white shadow-lg"><p className="text-sm font-bold tracking-widest text-red-100">EMERGENCY MEDICAL CARD</p><h2 className="mt-3 text-4xl font-bold">{profile.fullName}</h2><div className="mt-6 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-white/15 p-4"><p className="text-xs font-bold text-red-100">BLOOD TYPE</p><p className="mt-1 text-3xl font-bold">{profile.bloodType || "—"}</p></div><div className="rounded-2xl bg-white/15 p-4"><p className="text-xs font-bold text-red-100">ALLERGIES</p><p className="mt-1 text-lg font-semibold">{profile.allergies || "None listed"}</p></div></div></div>
  <Box title="Emergency contacts">{profile.contacts.length ? profile.contacts.map((c) => <a key={c.id} className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0" href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}><span><strong className="block">{c.name || "Unnamed contact"}</strong><span className="text-sm text-slate-500">{c.relationship}</span></span><span className="rounded-lg bg-teal-50 px-3 py-2 font-bold text-teal-800">Call</span></a>) : <p className="text-slate-500">No contacts added.</p>}</Box>
  <Box title="Medical details"><Detail label="Conditions" value={profile.conditions} /><Detail label="Medications" value={profile.medications} /><Detail label="Important notes" value={profile.emergencyNotes} /></Box><button onClick={onEdit} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-bold text-slate-800">Edit emergency information</button></section>;
}
function Box({ title, children }: { title: string; children: React.ReactNode }) { return <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><h2 className="mb-4 text-lg font-bold text-slate-900">{title}</h2>{children}</section>; }
function Label({ text, children }: { text: string; children: React.ReactNode }) { return <label className="mt-4 block font-semibold first:mt-0">{text}{children}</label>; }
function Detail({ label, value }: { label: string; value: string }) { return <div className="border-b border-slate-100 py-3 last:border-0"><p className="text-sm font-bold text-slate-500">{label}</p><p className="mt-1 whitespace-pre-wrap text-slate-800">{value || "Not listed"}</p></div>; }
