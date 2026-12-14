
// $("id") is a shortcut to find an element on the page
const $=i=>document.getElementById(i);

// Turn on the call button once a number is set in config.js
if(PHONE)document.querySelectorAll('.call').forEach(c=>{c.href='tel:+'+PHONE;c.textContent='Call us'});
const panel=document.querySelector('#drawer form').elements;

// Holds what the visitor chose on a space page
let plan='';

// Shows the home page or a space page based on the address, e.g. #kitchen
function route(){const h=location.hash.slice(1),pg=$('p-'+h);
document.querySelectorAll('.page').forEach(e=>e.hidden=e!==pg);$('home').hidden=!!pg;
if(pg)scrollTo(0,0);else if(h&&$(h))$(h).scrollIntoView()}
addEventListener('hashchange',route);route();

// Matches each space to a service in the enquiry form
const SV={'Living room': 'Complete home makeover', 'TV unit': 'TV unit', 'Kitchen': 'Modular kitchen', 'Wardrobe': 'Wardrobes', 'Dining': 'Complete home makeover', 'Whole home': 'Complete home makeover'};

// "Continue to enquiry": copy the chosen options into the form
document.querySelectorAll('.plan').forEach(f=>f.onsubmit=e=>{e.preventDefault();plan=f.dataset.n+': '+[...f.querySelectorAll('select')].map(x=>x.name+' '+x.value).join(', ');
panel.service.value=SV[f.dataset.n];panel.msg.value=plan;openEnquiry()});

// Enquiry form: build the message and send it through WhatsApp
document.querySelectorAll('.enq').forEach(form=>form.onsubmit=e=>{e.preventDefault();const v=form.elements,out=form.querySelector('output'),link=$('fab').href;
const t=`Hello Orvestra, I am ${v.nm.value} (${v.ph.value}). City: ${v.city.value}. Interested in: ${v.service.value}. ${v.msg.value}`;
if(PHONE){open('https://wa.me/'+PHONE+'?text='+encodeURIComponent(t),'_blank');return}
const show=ok=>out.textContent=(ok?'Message copied. Paste it into our WhatsApp chat: ':'Copy this into our WhatsApp chat: ')+t;
navigator.clipboard?navigator.clipboard.writeText(t).then(()=>show(1),()=>show()):show();open(link,'_blank')});
// Every "Enquire" link opens the side panel instead of scrolling down
function openEnquiry(){if(!$('drawer').open)$('drawer').showModal()}
document.addEventListener('click',e=>{if(e.target.closest('a[href="#contact"]')){e.preventDefault();openEnquiry()}else if(e.target.id==='x'||e.target===$('drawer'))$('drawer').close()});
