/* ================= CONFIG =================
 * ENQUIRY_EMAIL: where enquiries are sent.
 * ========================================== */
const ENQUIRY_EMAIL = "louise@lulworthmanagement.co.uk";
/* To switch to Formspree (no email app needed):
 * 1. Create a form at https://formspree.io and copy its endpoint, e.g. https://formspree.io/f/abcdwxyz
 * 2. Set FORMSPREE_ENDPOINT below. When set, the form POSTs there instead of opening mailto:.
 *    (Formspree needs the site to be online; mailto works from file:// too.) */
const FORMSPREE_ENDPOINT = "";

const b=document.querySelector('.burger'),m=document.querySelector('.menu');
b&&b.addEventListener('click',()=>{const o=m.classList.toggle('open');b.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
document.querySelectorAll('.req-form').forEach(f=>{
const el=n=>f.elements[n],today=new Date().toISOString().split('T')[0];el('checkin').min=today;el('checkout').min=today;
el('checkin').addEventListener('change',()=>el('checkout').min=el('checkin').value||today);
const rules={description:v=>v.trim().length>4?'':'Please describe what you are looking for.',location:v=>v.trim()?'':'Please tell us where you would like to stay.',
checkin:v=>v?'':'Please choose a check-in date.',checkout:v=>!v?'Please choose a check-out date.':(el('checkin').value&&v<=el('checkin').value?'Check-out must be after check-in.':''),
adults:v=>v>=1&&v<=30?'':'At least 1 adult, please.',children:v=>v===''||(v>=0&&v<=20)?'':'Please enter 0–20 children.',
pmin:v=>v===''||v>=0?'':'Please enter a valid amount.',pmax:v=>!v?'Please enter a maximum price.':(el('pmin').value&&+v<+el('pmin').value?'Max must be at least the min.':''),
purpose:v=>v?'':'Please select a purpose of stay.',fullname:v=>v.trim().length>1?'':'Please enter your full name.',
email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'':'Please enter a valid email address.',phone:v=>/^[+\d][\d\s()-]{6,}$/.test(v)?'':'Please enter a valid phone number.',
consent:(v,e)=>e.checked?'':'Please confirm you are happy to be contacted.'};
const check=n=>{const e=el(n),msg=rules[n](e.value,e),box=f.querySelector(`[data-err="${n}"]`);box.textContent=msg;e.classList.toggle('invalid',!!msg);e.setAttribute('aria-invalid',!!msg);return !msg};
Object.keys(rules).forEach(n=>el(n).addEventListener('blur',()=>check(n)));
f.addEventListener('submit',async ev=>{ev.preventDefault();const bad=Object.keys(rules).filter(n=>!check(n));if(bad.length){el(bad[0]).focus();return}
const needs=[...f.querySelectorAll('[name=needs]:checked')].map(c=>c.value),v=n=>el(n).value.trim();
const body=["NEW ACCOMMODATION ENQUIRY","","-- Requirements --",v('description'),"","-- Stay --","Location: "+v('location'),"Check-in: "+v('checkin'),"Check-out: "+v('checkout'),
"Adults: "+v('adults'),"Children: "+(v('children')||'0'),"Price per night: £"+(v('pmin')||'0')+" – £"+v('pmax'),"Purpose: "+v('purpose'),"",
"-- Additional needs --",(needs.join(', ')||'None selected'),v('needsText'),"","-- Contact --","Name: "+v('fullname'),"Email: "+v('email'),"Phone: "+v('phone')].join("\n");
const subject="Accommodation enquiry – "+v('location')+" ("+v('checkin')+" to "+v('checkout')+")";
if(FORMSPREE_ENDPOINT){try{await fetch(FORMSPREE_ENDPOINT,{method:'POST',headers:{Accept:'application/json'},body:new FormData(f)})}catch(e){}}
else{window.location.href="mailto:"+ENQUIRY_EMAIL+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body)}
const s=f.parentNode.querySelector('.success');s.querySelector('.s-name').textContent=v('fullname').split(' ')[0];s.querySelector('.s-mail').textContent=ENQUIRY_EMAIL;
f.hidden=true;s.classList.add('show');s.scrollIntoView({behavior:'smooth',block:'center'})});});
