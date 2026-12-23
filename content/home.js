(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
  // "St. Georgen", "Frankfurt a.M." and "Stuttgart-Vaihingen" match the written-out names.
  const even = t => t.toLowerCase().replace(/\bst\.\s*/g,'sankt ').replace(/\ba\.?\s?m\.?(?=\s|$)/g,'am main')
    .replace(/[-/,.()]+/g,' ').replace(/\s+/g,' ').trim();
  const no = t => even(t).replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ä/g,'ae').replace(/ß/g,'ss');
  const plain = t => even(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
  // All German places (public/orte.txt, source: GeoNames), loaded with the first tap.
  // Line: name|lat|lng|PLZ,PLZ…|district (only when the name exists more than once)
  let O = [];
  let placesRequest = null;
  const loadPlaces = () => placesRequest ||= fetch('/orte.txt')
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.text(); })
    .then(t => {
      O = t.trim().split('\n').map(l => {
        const [n,y,x,z,d=''] = l.split('|');
        return {n,y:+y,x:+x,z:z.split(','),d,a:no(n),b:plain(n)};
      });
    })
    .catch(e => { placesRequest=null; throw e; });
  const HOME = {y:48.768,x:9.186}; // Stuttgart
  const REGION_KM = 100; // farther jobs get a personal price
  const road = (p,q) => {
    const r = Math.PI / 180;
    const d = Math.sin((q.y-p.y)*r/2)**2 +
      Math.cos(p.y*r)*Math.cos(q.y*r)*Math.sin((q.x-p.x)*r/2)**2;
    return Math.max(5,Math.round(12742*Math.asin(Math.sqrt(d))*1.3/5)*5);
  };
  const near = p => road(p,HOME) <= REGION_KM;
  const placeName = p => (p.z ? p.z+' ' : '')+p.n;
  // True when the start of the name differs from the typed text by one slip.
  const slip = (name,typed) => {
    let i=0;
    while (i<typed.length && name[i]===typed[i]) i++;
    if (i<2) return false;
    return name.startsWith(typed.slice(i+1),i+1) || name.startsWith(typed.slice(i),i+1) || name.startsWith(typed.slice(i+1),i) ||
      (typed[i]===name[i+1] && typed[i+1]===name[i] && name.startsWith(typed.slice(i+2),i+2));
  };
  function searchPlaces(text,loose=false) {
    // The PLZ may stand before or after the name, also as "D-70173".
    const m = text.match(/(?:\bd\s?-\s?)?(\d{1,5})(?!\d)/i);
    const rest = m ? text.replace(m[0],' ') : text;
    const zip=m?m[1]:'', a=no(rest), b=plain(rest);
    if (!zip && !a) return [];
    const hits=[];
    for (const o of O) {
      const at = !a ? 0 : o.a===a||o.b===b ? 0 : o.a.startsWith(a)||o.b.startsWith(b) ? 1 :
        a.length>2 && (o.a.includes(' '+a)||o.a.includes('-'+a)||o.b.includes(' '+b)||o.b.includes('-'+b)) ? 2 :
        loose && slip(o.a,a) ? 2 : 3;
      if (at===3) continue;
      const codes = zip ? o.z.filter(z => z.startsWith(zip)) : o.z;
      if (!codes.length) continue;
      const base={n:o.n,y:o.y,x:o.x,d:o.d,score:[0,1.5,4][at]-(near(o)?1.2:0)-Math.log2(o.z.length)/2,far:road(o,HOME)};
      if (zip) for (const z of codes.slice(0,6)) hits.push({...base,z});
      else hits.push({...base,z:codes.length===1?codes[0]:''});
    }
    if (!hits.length && !loose && a.length>4) return searchPlaces(text,true);
    // Nearby and larger places first, so "Esslingen" means the one on the Neckar.
    return hits.sort((p,q) => (zip ? p.z.localeCompare(q.z) : 0) || p.score-q.score || p.far-q.far)
      .slice(0,5).map(({n,z,y,x,d}) => ({n,z,y,x,d}));
  }

  const P = {
    zi:{1:[390,490],2:[590,750],3:[850,1050],4:[1090,1350],5:[1390,1750]},
    mn:[0,30,35,60],
    km:{1:3.3,2:4,3:5,4:6,5:7},
    ob:{k:[320,450],z:[290,420],w4:[690,890],w6:[890,1190],w8:[1120,1490],w9:[1390,1790],h:[1690,2190]},
    fl:[.85,1,1.25]
  };

  const PM = {
    Bett:['Bett',10,15,25],
    Etagenbett:['Etagenbett',20,30,45],
    'Großer Schrank':['Großer Schrank',25,40,60],
    'Kleiner Schrank':['Kleiner Schrank',10,15,25],
    Tisch:['Tisch',5,5,10],
    Regal:['Regal',5,5,10]
  };

  const X = {
    Waschmaschine:['Waschmaschine anschließen',35],
    '20 Kartons':['20 leere Kartons liefern',60],
    Halteverbot:['Halteverbotszone',95],
    Küche:['Einbauküche abbauen',0],
    Klavier:['Klavier tragen',0],
    Tresor:['Tresor tragen',0],
    Einpacken:['Einpackservice',0,1],
    Entsorgen:['Einzelne Dinge entsorgen',0,1],
    Endreinigung:['Endreinigung',0,1]
  };

  const T = {
    art:[['u','Umzug'],['e','Entrümpelung'],['b','Beides']],
    zi:[1,2,3,4,5].map(n => [n,n < 5 ? String(n) : '5+']),
    ob:[['k','Keller'],['z','Ein Zimmer'],['w4','Wohnung bis 40 m²'],['w6','Wohnung bis 60 m²'],['w8','Wohnung bis 80 m²'],['w9','Wohnung über 80 m²'],['h','Haus bis 130 m²']],
    fl:[[0,'Wenig','Man kommt überall durch'],[1,'Normal','Normal eingerichtet'],[2,'Sehr voll','Bis unter die Decke']],
    mo:[['n','Nein, machen wir selbst'],['ab','Nur Abbau'],['auf','Nur Aufbau'],['x','Abbau und Aufbau']]
  };

  const drawings = {
    Bett:'bed',Etagenbett:'bunk','Großer Schrank':'wardrobe','Kleiner Schrank':'cupboard',
    Tisch:'table',Regal:'shelf',Waschmaschine:'washer','20 Kartons':'cartons',
    Halteverbot:'parking',Küche:'kitchen',Klavier:'piano',Tresor:'safe',
    Einpacken:'pack',Entsorgen:'dispose',Endreinigung:'clean',
    k:'cellar',z:'room',w4:'houseblock',w6:'houseblock',w8:'houseblock',w9:'houseblock',h:'home'
  };

  const labels = {
    Waschmaschine:'Wasch&shy;maschine anschließen',
    '20 Kartons':'20 leere Kartons',
    Halteverbot:'Halte&shy;verbot',
    Küche:'Einbauküche abbauen',
    Endreinigung:'End&shy;reinigung',
    Einpacken:'Einpacken',
    Entsorgen:'Einzelnes entsorgen',
    Klavier:'Klavier',
    Tresor:'Tresor',
    Etagenbett:'Etagen&shy;bett'
  };

  const F = ['Erdgeschoss','1. Stock','2. Stock','3. Stock','4. Stock','5. Stock'];
  const lifts = [['yes','Ja, auch für Möbel','lift'],['people','Nur für Personen','person'],['no','Nein','cellar']];
  const initialState = () => ({
    art:'',a:null,b:null,sa:'',ha:'',sb:'',hb:'',zi:0,ob:'',fl:'',
    von:0,va:false,nach:0,na:false,vl:'no',nl:'no',
    it:Object.create(null),mz:Object.create(null),mo:'',dat:''
  });
  let S = initialState();
  const contact = {name:'',reach:'',mode:'Fotos',notes:'',quote:false};
  let at = 'art';
  let editTarget = '';
  let directRequest = false;
  let monthOffset = 0;
  let otherText = '';
  let previousAt = 'art';
  let completed = new Set();
  let planDone = new Set();
  let trail = [];
  let index = 0;
  let session = Math.random().toString(36).slice(2);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const view = $('view');
  const has = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
  const U = () => S.art !== 'e';
  const E = () => S.art !== 'u';
  const nm = k => (T[k].find(o => String(o[0]) === String(S[k])) || ['',''])[1];
  const av = () => U()
    ? [...Object.keys(X).slice(0,5),'Einpacken',E() ? 'Tresor' : 'Entsorgen','Endreinigung']
    : ['Küche','Klavier','Tresor','Halteverbot','Endreinigung'];
  const ex = () => av().filter(k => S.it[k] && X[k][1]);
  const ph = () => Object.keys(S.it).filter(k => !has(X,k) || (!X[k][1] && av().includes(k)));
  const one = k => ['Küche','Halteverbot','Klavier','Tresor','Einpacken','Entsorgen','Endreinigung'].includes(k);
  const mc = () => ({ab:1,auf:2,x:3}[S.mo]);
  const mk = () => U() && mc() ? Object.keys(PM).filter(k => S.mz[k]) : [];
  const ms = () => mk().reduce((t,k) => t + PM[k][mc()] * S.mz[k],0);
  const mp = () => mk().length ? Math.max(P.mn[mc()],ms()) : 0;
  const mw = () => U() && mc() && !mk().length;
  const km = () => S.a && S.b ? road(S.a,S.b) : 0;
  const long = () => U() && km() > 200;
  const outside = () => !!S.a && (E() || S.b) && !(near(S.a) || (!E() && near(S.b)));
  const far = () => long() || outside();
  const ready = () => !!(S.art && S.a && (!U() || (S.b && S.zi)) && (!E() || (S.ob && S.fl !== '')));
  // A cellar or a whole house has no floor of its own to ask or charge for.
  const flat = () => !['k','h'].includes(S.ob);
  const euro = n => n.toLocaleString('de-DE') + '\u00a0€';

  function price(base=false) {
    let a=0,b=0;
    const ad = (x,y) => { a+=x;b+=y; };
    if (U()) {
      const t = ((S.va ? 0 : S.von) + (S.na ? 0 : S.nach))*25*(.6+S.zi*.4);
      const k = Math.max(0,km()-20)*P.km[S.zi];
      ad(...P.zi[S.zi]);
      ad(t+k,(t+k)*1.2);
    }
    if (E()) {
      const q = P.fl[S.fl]*(U() ? .9 : 1);
      const t = (S.va || !flat() ? 0 : S.von)*30*({k:1,z:1,w4:1.4,w6:1.8,w8:2.1,w9:2.4,h:2.5}[S.ob]);
      ad(P.ob[S.ob][0]*q+t,P.ob[S.ob][1]*q+t*1.2);
    }
    if (!base) ad(mp(),mp());
    if (!base) for (const k of ex()) {
      const x = X[k][1]*S.it[k];
      ad(x,x);
    }
    const e = n => (Math.round(n/10)*10).toLocaleString('de-DE');
    return e(a)+' – '+e(b)+'\u00a0€';
  }

  const currentPrice = base => far() ? 'Preis auf Anfrage' : price(base);
  const way = () => {
    const s = S.art === 'e'
      ? ['art','a','ob','fl','st','it','dat','pr']
      : S.art === 'b'
      ? ['art','a','b','zi','ob','fl','st','st2','mo','mz','it','dat','pr']
      : ['art','a','b','zi','st','st2','mo','mz','it','dat','pr'];
    return s.filter(k => k === 'mz' ? S.mo && S.mo !== 'n' : k !== 'st' || U() || flat());
  };

  const question = () => ({
    art:'Was steht bei Ihnen an?',
    a:U() ? 'Wo wohnen Sie jetzt?' : 'Wo steht das Haus oder die Wohnung?',
    b:'Wo ziehen Sie hin?',
    zi:'Wie viele Zimmer?',
    ob:'Was soll weg?',
    fl:'Wie voll ist es?',
    st:U() ? 'In welchem Stock wohnen Sie jetzt?' : 'In welchem Stock ist die Wohnung?',
    st2:'In welchen Stock ziehen Sie?',
    mo:'Sollen wir Möbel ab- oder aufbauen?',
    mz:'Welche Möbel, und wie viele?',
    it:'Noch etwas Besonderes?',
    dat:'Wann soll es losgehen?',
    pr:'Ihr Richtpreis',
    req:'Wie erreichen wir Sie?',
    done:'Noch nicht verschickt'
  }[at]);

  const icon = name => `<svg class="drawing" viewBox="0 0 80 64" aria-hidden="true"><use href="#pic-${name}"/></svg>`;
  const arrow = () => '<svg aria-hidden="true"><use href="#arrow"/></svg>';
  const tick = () => '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#check"/></svg>';
  const chevron = () => '<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><use href="#chevron"/></svg>';
  const radio = () => '<span class="radio" aria-hidden="true"></span>';
  const nextButton = (text='Weiter',disabled=false) => `<button class="main-button next" id="go" type="button"${disabled?' disabled':''}>${text}${arrow()}</button>`;
  const pressed = b => `aria-pressed="${!!b}"`;
  const stepTitle = () => `<h1 class="step-title" tabindex="-1" id="question">${question()}</h1>`;
  const localTotal = () => `<div class="local-total" aria-live="polite"><span>Preis bisher</span><strong>${currentPrice()}</strong></div>`;

  const today = () => {
    const d = new Date();
    return new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);
  };
  // Bookable: from tomorrow, one year ahead, no Sundays or public holidays in Baden-Württemberg.
  const holiday = d => {
    const y=d.getFullYear(), g=y%19, c=Math.floor(y/100);
    const h=(c-Math.floor(c/4)-Math.floor((8*c+13)/25)+19*g+15)%30;
    const i=h-Math.floor(h/28)*(1-Math.floor(29/(h+1))*Math.floor((21-g)/11));
    const l=i-(y+Math.floor(y/4)+i+2-c+Math.floor(c/4))%7;
    const easter=new Date(y,2,28+l,12);
    const after=Math.round((new Date(y,d.getMonth(),d.getDate(),12)-easter)/864e5);
    return [-2,1,39,50,60].includes(after) || ['1-1','1-6','5-1','10-3','11-1','12-25','12-26'].includes(`${d.getMonth()+1}-${d.getDate()}`);
  };
  const LAST_MONTH = 12;
  const bookable = d => d>today() && d.getDay()!==0 && !holiday(d);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const dateText = value => !value || value === 'x' ? 'Ich bin flexibel' :
    new Date(value+'T12:00:00').toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'});
  const ad = k => {
    if (!S[k]) return 'Noch offen';
    return esc((S['s'+k] ? S['s'+k]+(S['h'+k] ? ' '+S['h'+k] : '')+', ' : '') + placeName(S[k]));
  };
  const floorText = (k,l) => F[S[k]] + (S[k] ? ', '+({
    yes:'Aufzug auch für Möbel',people:'Aufzug nur für Personen',no:'ohne Aufzug'
  }[S[l]]) : '');
  const serviceName = () => S.art === 'b' ? 'Umzug und Entrümpelung' : nm('art');

  function updateIntro() {
    const copy = {
      u:['Tragen und Fahrt.','Ab-/Aufbau, Einpacken.'],
      e:['Räumen &amp; Entsorgen.','Endreinigung.'],
      b:['Tragen &amp; Entsorgen.','Ab-/Aufbau, Einpacken.']
    }[S.art];
    $('intro-copy').innerHTML = copy
      ? `<strong class="included-word">Inklusive:</strong> ${copy[0]}<br><strong>Nicht enthalten:</strong> ${copy[1]}`
      : 'Sie sehen sofort die Preisspanne und was drin ist. Ganz ohne Kontaktdaten.';
    $('start').disabled = !S.art;
    $('start').firstChild.nodeValue = editTarget ? 'Übernehmen' : 'Weiter';
    document.querySelectorAll('[data-service]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.service===S.art)));
  }

  function pose(id,x,y,scale=1,opacity=1,rotation=0) {
    const g = $(id);
    g.style.transform = `translate(${x}px,${y}px) scale(${scale}) rotate(${rotation}deg)`;
    g.style.opacity = String(opacity);
  }

  function fillCargo(id,count) {
    Array.from($(id).children).forEach((el,i) => {
      el.style.opacity = i < count ? '1' : '0';
      el.style.transform = i < count ? 'translateY(0px)' : 'translateY(-13px)';
    });
  }

  function updateScene() {
    const selected = !!S.art;
    const move = selected && U();
    const clear = selected && E();
    const both = S.art === 'b';
    const finished = ['pr','req','done'].includes(at) && ready();
    const route = move && S.a && S.b && !['art','a','b'].includes(at);
    const truckX = !selected ? 356 : both ? (route ? 532 : 430) : (route ? 505 : 343);
    const truckY = 184;
    const binX = both ? 245 : 411;
    const binY = 225;
    $('dusk').style.opacity = finished ? '1' : '0';
    $('sun').style.fill = finished ? '#F6A94E' : '#FBE8AF';
    $('sun').style.transform = finished ? 'translateY(24px)' : 'none';
    pose('truck',truckX,truckY,1,selected && !move ? 0 : 1);
    pose('new-home',0,0,1,clear && !move ? .16 : 1);
    $('home-light').style.opacity = move ? '1' : '0';
    $('truck-open').style.opacity = move && !finished ? '1' : '0';
    $('truck-brand').style.opacity = move && !finished ? '0' : '1';
    $('old-decor').style.opacity = finished ? '0' : '1';
    $('tidy-shine').style.opacity = finished ? '1' : '0';
    pose('container-back',binX,binY,1,clear ? 1 : 0);
    pose('container-front',binX,binY,1,clear ? 1 : 0);

    if (move && finished) {
      pose('sofa-travel',733,207,.84,1);
    } else if (move) {
      pose('sofa-travel',truckX+19,truckY+42,.73,1);
    } else if (clear && finished) {
      pose('sofa-travel',binX+32,binY+3,.8,1);
    } else {
      pose('sofa-travel',113,202,.91,1);
    }

    if (clear) {
      pose('box-travel',binX+53,binY-3,.9,1,-7);
      pose('little-box-travel',binX+112,binY+1,.63,1,9);
    } else if (move && finished) {
      pose('box-travel',717,238,.67,1);
      pose('little-box-travel',846,241,.58,1);
    } else if (move && S.zi) {
      pose('box-travel',truckX+133,truckY+54,.87,1);
      pose('little-box-travel',truckX+103,truckY+64,.58,1);
    } else {
      pose('box-travel',100,112,.88,1);
      pose('little-box-travel',84,123,.59,1);
    }

    fillCargo('truck-cargo',move ? S.zi*2 : 0);
    const count = S.ob ? Math.min(7,Math.max(1,
      ({k:3,z:2,w4:4,w6:5,w8:5,w9:6,h:6}[S.ob])+(S.fl === '' ? 0 : S.fl-1)
    )) : 0;
    fillCargo('container-cargo',clear ? count : 0);
    $('distance-label').style.opacity = route ? '1' : '0';
    $('distance-text').textContent = route ? `ca. ${km()} km` : '';
    $('scene-desc').textContent = !selected
      ? 'Ein gelbes Sofa steht im alten Zuhause. Davor wartet der Transporter. Rechts liegt das neue Zuhause.'
      : (finished ? 'Das alte Zuhause ist leer. ' : '') +
        (move ? (finished ? 'Das gelbe Sofa steht im neuen Zuhause. ' : 'Das gelbe Sofa steht im Transporter. ') : '') +
        (clear ? 'Die ausgeräumten Dinge liegen im Container. ' : '') +
        (route ? `Die geschätzte Strecke beträgt ${km()} Kilometer.` : '');
  }

  // Small house for the floor steps: it grows with the chosen floor and shows
  // whether the furniture takes the lift or the stairs. x=0 is the centre of
  // the house, y=0 the ground, every floor is FH high.
  const FH = 26;
  const WAY = i => i%2 ? 26 : 6;
  function buildTower() {
    const person = x => `<g transform="translate(${x} 0)" stroke="#20383D" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-1.6-7-2.6-.6M1.6-7 2.6-.6" stroke-width="2.4"/><path d="M-3.2-14h6.4v7.6h-6.4z" fill="#0F5C6E"/><circle cy="-16.6" r="2.7" fill="#E9BE98"/></g>`;
    const floors = [0,1,2,3,4,5].map(i => `<g class="tw-floor" data-row="${i}"><g transform="translate(0 ${-i*FH})">
      <path d="M-92-26H92V0H-92z" fill="#FFFDF8"/>
      <path class="tw-room" d="M-92-26h68V0h-68z" fill="#E8F1F2"/>
      <path class="tw-glass" d="M-85-20h20v12h-20zm36 0h16v12h-16z" stroke="#31515A" stroke-width="1"/>
      <path d="M-75-20v12m34-12v12" stroke="#31515A" stroke-width=".8"/>
      <path d="M56-26h36V0H56z" fill="#D9E4E6"/>
      <path class="tw-noshaft" d="M66-20h16v12H66zm8 0v12" fill="#B9D6DC" stroke="#31515A" stroke-width="1"/>
      <path d="M-24-26V0M56-26V0" stroke="#7E9BA2" stroke-width="1.2"/>
      <path d="M-92 0H92M-92-26V0M92-26V0" stroke="#20383D" stroke-width="2"/></g></g>`).join('');
    const flights = [0,1,2,3,4].map(i => {
      const left=i%2===0, n=6;
      let d=`M${left?-20:52} ${-i*FH}`;
      for (let s=0;s<n;s++) d+=`v${(-FH/n).toFixed(2)}h${left?12:-12}`;
      return `<path class="tw-flight" data-row="${i}" d="${d}" fill="none" stroke="#8FA9AF" stroke-width="2" stroke-linejoin="round"/>`;
    }).join('');
    $('tower').innerHTML = `
      <use href="#tree" x="352" y="84" width="54" height="92"/>
      <path d="M0 174h424" stroke="#91ADB3" stroke-width="2"/>
      <g id="tw-cam" class="tw-move">
        ${floors}${flights}
        <g id="tw-roof" class="tw-move"><path d="M-98 0h196v-6H-98z" fill="#0F5C6E" stroke="#122026" stroke-width="1.6" stroke-linejoin="round"/><path d="M-62-6v-7h13v7" fill="#C6D9DC" stroke="#20383D" stroke-width="1.4"/></g>
        <g id="tw-cabin"><path d="M58-24h32V-1H58z" fill="#FFF7E0" stroke="#122026" stroke-width="1.6"/>
          <g id="tw-lift-sofa" transform="translate(59.7 -16) scale(.2)"><use href="#sofa" width="143" height="73"/></g>
          <g id="tw-lift-person">${person(74)}</g></g>
        <g id="tw-carry">${person(-21)}<g transform="translate(-15.7 -19) scale(.22)"><use href="#sofa" width="143" height="73"/></g>${person(21)}</g>
      </g>
      <g id="tw-label" class="tw-move"><path d="M-92-13h80q5 0 5 5l6 8-6 8q0 5-5 5h-80q-5 0-5-5V-8q0-5 5-5Z" fill="#F5B727" stroke="#122026" stroke-width="1.5" stroke-linejoin="round"/><text id="tw-text" x="-52" y="4.6" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="700" fill="#122026"></text></g>`;
  }

  function updateTower(play=true) {
    if (at!=='st' && at!=='st2') return;
    if (!$('tw-cam')) buildTower();
    const from=at==='st';
    const n=from?S.von:S.nach;
    const lift=from?S.vl:S.nl;
    const top=Math.max(n,1);
    const scale=Math.min(1.35,156/((top+1)*FH+14));
    $('tw-cam').style.transform=`translate(230px,174px) scale(${scale})`;
    $('tw-roof').style.transform=`translateY(${-(top+1)*FH}px)`;
    $('tw-label').style.transform=`translate(${230-100*scale}px,${174-(n+.5)*FH*scale}px)`;
    $('tw-text').textContent=F[n];
    $('tower').querySelectorAll('.tw-floor').forEach(el => {
      const i=Number(el.dataset.row);
      el.classList.toggle('off',i>top);
      el.classList.toggle('home',i===n);
    });
    $('tower').querySelectorAll('.tw-flight').forEach(el => el.classList.toggle('off',Number(el.dataset.row)>=top));
    $('tower').classList.toggle('has-lift',lift!=='no');
    $('tw-lift-sofa').style.display=lift==='yes'?'':'none';
    $('tw-lift-person').style.display=lift==='people'?'':'none';
    $('tw-carry').style.display=lift==='yes'?'none':'';
    $('tower').setAttribute('aria-label',`${F[n]}. `+(lift==='yes'?'Die Möbel fahren mit dem Aufzug.':'Die Möbel werden über die Treppe getragen.'));

    // Moving out ends at the front door, moving in ends in the flat.
    const stairs=[...Array(n+1).keys()].map(i => `translate(${WAY(i)}px,${-i*FH}px)`);
    const shaft=['translateY(0px)',`translateY(${-n*FH}px)`];
    if (from) {stairs.reverse();shaft.reverse();}
    const run=(el,frames) => {
      el.getAnimations?.().forEach(a => a.cancel());
      el.style.transform=frames[frames.length-1];
      if (play && n && el.animate && !reduce.matches) {
        el.animate(frames.map(transform => ({transform})),{duration:420+n*170,delay:220,fill:'backwards',easing:'ease-in-out'});
      }
    };
    run($('tw-carry'),stairs);
    run($('tw-cabin'),lift==='people'?['translateY(0px)','translateY(0px)']:shaft);
  }

  function fitScene() {
    const phone = window.innerWidth <= 680;
    $('world').setAttribute('viewBox',at === 'art'
      ? (phone ? '9 -19 982 411' : '-35 0 1070 372')
      : '-18 0 1036 366');
  }

  function roomDrawing(n) {
    const cells = [
      [10,10,60,44],
      [10,10,30,44],[40,10,30,44]
    ];
    let paths = '';
    if (n===1) paths='<path d="M10 10h60v44H10z" fill="#D8E9EB"/>';
    if (n===2) paths='<path d="M10 10h31v44H10z" fill="#D8E9EB"/><path d="M41 10h29v44H41z" fill="#F5E4BD"/>';
    if (n>=3) {
      paths='<path d="M10 10h31v44H10z" fill="#D8E9EB"/><path d="M41 10h29v22H41z" fill="#F5E4BD"/><path d="M41 32h29v22H41z" fill="#B8D5DA"/>';
      if (n>=4) paths+='<path d="M10 10h31v22H10z" fill="#E8ECE5"/>';
      if (n===5) paths+='<path d="M10 32h15v22H10z" fill="#F5E4BD"/>';
    }
    return `<svg class="drawing" viewBox="0 0 80 64" aria-hidden="true"><g stroke="#31565F" stroke-width="2" stroke-linejoin="round">${paths}<path d="M10 10h60v44H10z" fill="none" stroke-width="2.7"/><path d="M28 54h10" stroke="#F8F7F4" stroke-width="4"/><path d="M28 54v-9q9 0 10 9" fill="none" stroke-width="1.4"/><path d="M17 10h11m27 44h7" stroke="#FFF" stroke-width="3"/></g></svg>`;
  }

  function fullDrawing(n) {
    return `<svg class="drawing" viewBox="0 0 80 64" aria-hidden="true">
      <path d="M6 7h68v50H6Z" fill="#F5F7F5" stroke="#31565F" stroke-width="1.8"/>
      <path d="M7 49h66v7H7Z" fill="#D9BE93"/>
      <path d="M15 14h17v15H15Z" fill="#CCE3E8" stroke="#31565F" stroke-width="1.4"/>
      <use href="#pic-cupboard" x="39" y="9" width="36" height="42"/>
      <use href="#pic-cartons" x="8" y="29" width="29" height="24"/>
      ${n>0?'<use href="#pic-box" x="27" y="22" width="30" height="27"/><use href="#pic-shelf" x="5" y="6" width="33" height="40"/>':''}
      ${n>1?'<use href="#pic-cartons" x="34" y="5" width="37" height="31"/><use href="#pic-cartons" x="11" y="17" width="38" height="31"/><use href="#pic-box" x="47" y="27" width="26" height="24"/>':''}
    </svg>`;
  }

  function assemblyDrawing(value) {
    if (value === 'n') return icon('home');
    const direction = value === 'ab' ? 'M34 13H9m7-6-7 6 7 6m30-6h25m-7-6 7 6-7 6'
      : value === 'auf' ? 'M9 13h25m-7-6 7 6-7 6m44-6H46m7-6-7 6 7 6'
      : 'M11 13h58m-51-6-7 6 7 6m44-12 7 6-7 6';
    return `<svg class="drawing" viewBox="0 0 80 64" aria-hidden="true"><use href="#pic-cupboard" x="8" y="10" width="64" height="53"/><path d="${direction}" fill="none" stroke="#0F5C6E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function choices(k) {
    const classes = k==='zi' ? ' rooms' : k==='ob' ? ' objects' : '';
    return `<div class="choices${classes}" role="group" aria-label="${esc(question())}">${T[k].map(o => {
      const image = k==='zi' ? roomDrawing(o[0]) :
        k==='ob' ? icon(drawings[o[0]]) :
        k==='fl' ? fullDrawing(o[0]) :
        assemblyDrawing(o[0]);
      const name = k==='zi' ? `${o[1]} Zimmer` : o[1];
      return `<button class="choice" type="button" data-value="${o[0]}" ${pressed(String(S[k])===String(o[0]))} aria-label="${esc(name+(o[2]?', '+o[2]:''))}">
        ${image}<span class="choice-text">${o[1]}${o[2]?`<small>${o[2]}</small>`:''}</span>${k==='zi'?'':chevron()}
      </button>`;
    }).join('')}</div>`;
  }

  function placeTemplate(k) {
    return `<form class="place-form" id="place-form">
      <label class="field">PLZ oder Ort
        <input id="place" type="text" autocomplete="off" placeholder="z. B. Stuttgart" value="${S[k]?esc(placeName(S[k])):''}" aria-controls="suggestions" aria-expanded="false" aria-autocomplete="list">
      </label>
      <div class="suggestions" id="suggestions" hidden></div>
      <div class="address-row">
        <label class="field">Straße <em>(optional)</em><input id="street" autocomplete="off" maxlength="60" value="${esc(S['s'+k])}"></label>
        <label class="field">Nr.<input id="number" autocomplete="off" maxlength="8" value="${esc(S['h'+k])}"></label>
      </div>
      <button class="main-button next" id="go" type="submit"${S[k]?'':' disabled'}>${editTarget?'Übernehmen':'Weiter'}${arrow()}</button>
      <p class="hint">Die Entfernung wird geschätzt. Den genauen Weg klären wir im Angebot.</p>
    </form>`;
  }

  function bindPlace(k) {
    const input = $('place');
    const suggestions = $('suggestions');
    let matches=[];
    let failed=false;
    const find = () => matches=searchPlaces(input.value);
    const collapse = () => {
      suggestions.hidden=true;
      input.setAttribute('aria-expanded','false');
    };
    const pick = o => {
      if (!o) return;
      S[k]=o;
      input.value=placeName(o);
      collapse();
      $('go').disabled=false;
      updateTop();
      updateScene();
      $('street').focus({preventScroll:true});
    };
    const show = () => {
      find();
      suggestions.innerHTML=matches.map((o,i) => `<button type="button" data-place="${i}"><span>${o.z||'Alle PLZ'}</span><b>${esc(o.n)}${o.d&&o.d!==o.n?`<small>${esc(o.d)}</small>`:''}</b></button>`).join('') ||
        `<p>${O.length?'Diesen Ort finden wir nicht. Bitte prüfen Sie die Schreibweise oder geben Sie die PLZ ein.':failed?'Die Orte konnten nicht geladen werden. Bitte prüfen Sie Ihre Verbindung und tippen Sie noch einmal.':'Orte werden geladen …'}</p>`;
      suggestions.hidden=!input.value.trim();
      input.setAttribute('aria-expanded',String(!suggestions.hidden));
    };
    const load = () => loadPlaces().then(() => {failed=false;},() => {failed=true;})
      .then(() => {if (input.isConnected && !S[k] && input.value.trim()) show();});
    load();
    input.addEventListener('input',() => {
      S[k]=null;
      $('go').disabled=true;
      if (!O.length) load();
      show();
      updateTop();
      updateScene();
    });
    input.addEventListener('keydown',e => {
      if (e.key==='Enter' && !S[k]) {
        e.preventDefault();
        pick(find()[0]);
      } else if (e.key==='ArrowDown' && !suggestions.hidden) {
        e.preventDefault();
        suggestions.querySelector('button')?.focus();
      } else if (e.key==='Escape') collapse();
    });
    suggestions.addEventListener('click',e => {
      const b=e.target.closest('[data-place]');
      if (b) pick(matches[Number(b.dataset.place)]);
    });
    suggestions.addEventListener('keydown',e => {
      const b=e.target.closest('button');
      if (!b) return;
      if (e.key==='ArrowDown') {e.preventDefault();b.nextElementSibling?.focus();}
      if (e.key==='ArrowUp') {e.preventDefault();(b.previousElementSibling||input).focus();}
      if (e.key==='Escape') {collapse();input.focus();}
    });
    $('street').addEventListener('input',e => S['s'+k]=e.target.value.trim());
    $('number').addEventListener('input',e => S['h'+k]=e.target.value.trim());
  }

  function floorDrawing(n) {
    return `<svg class="drawing" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 4h31v40H8z" fill="#FFF" stroke="#31565F" stroke-width="1.7"/>
      <path d="M5 3h37v4H5z" fill="#0F5C6E" stroke="#31565F" stroke-width="1.5"/>
      ${[0,1,2,3,4,5].map(i => `<path d="M11 ${38-i*5.7}h25v4H11z" fill="${n===i?'#F5B727':'#D4E5E8'}" stroke="${n===i?'#31565F':'#AAC5CA'}" stroke-width=".8"/>`).join('')}
      <path d="M4 44h39" stroke="#31565F" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }

  function floorPage() {
    const k=at==='st'?'von':'nach';
    const l=at==='st'?'vl':'nl';
    return `<div class="floor-picks" role="group" aria-label="Stockwerk">
      ${['EG','1','2','3','4','5'].map((name,i) => `<button type="button" class="floor-btn" data-floor="${i}" ${pressed(S[k]===i)} aria-label="${F[i]}">${floorDrawing(i)}<span>${name}</span></button>`).join('')}
    </div>
    <h2 class="subheading">Gibt es einen Aufzug?</h2>
    <div class="lift-choices" role="group" aria-label="Aufzug">
      ${lifts.map(([v,name,pic]) => `<button type="button" class="choice" data-lift="${v}" ${pressed(S[l]===v)}>${icon(pic)}<span class="choice-text">${name}</span>${radio()}</button>`).join('')}
    </div>
    ${nextButton(editTarget?'Übernehmen':'Weiter')}`;
  }

  function includedCopy() {
    const lines=[];
    if (U()) lines.push('Team, Transporter, Tragen und Fahrt. Normale Möbel, Kühlschrank, Waschmaschine und Kartons kommen mit.');
    if (E()) lines.push('Ausräumen, Abtransport, Entsorgung und besenreine Übergabe.');
    return `<div class="included-box"><strong>Im Grundpreis enthalten</strong>${lines.map(t=>`<p>${t}</p>`).join('')}</div>`;
  }

  function piece(name,type) {
    const assembly=type==='mz';
    const counts=assembly?S.mz:S.it;
    const selected=!!counts[name];
    const toggle=!assembly && one(name);
    const amount=assembly ? PM[name][mc()] : X[name][1];
    const priceText=amount ? '+ '+euro(amount) : X[name][2] ? 'auf Anfrage' : 'nach Fotos';
    const accessible=assembly?name:X[name][0];
    const n=counts[name]||0;
    return `<div class="piece${selected?' chosen':''}">
      <button type="button" class="piece-main" data-piece="${esc(name)}" data-kind="${type}" aria-label="${esc(accessible+', '+priceText+(toggle?'':', Anzahl '+n))}" ${pressed(selected)}>
        ${icon(drawings[name])}
        <span class="piece-name">${labels[name]||esc(name)}</span>
        <small>${priceText}${assembly?' / Stück':''}</small>
        ${toggle && selected?`<span class="piece-check">${tick()}Gewählt</span>`:''}
      </button>
      ${selected && !toggle?`<div class="counter">
        <button type="button" data-adjust="-1" data-name="${esc(name)}" data-kind="${type}" aria-label="${esc(accessible)}, eins weniger">−</button>
        <span aria-live="polite">${n}</span>
        <button type="button" data-adjust="1" data-name="${esc(name)}" data-kind="${type}" aria-label="${esc(accessible)}, eins mehr"${n>=20?' disabled':''}>+</button>
      </div>`:''}
    </div>`;
  }

  function furniturePage() {
    return `<p class="step-note">${nm('mo')} · mindestens ${euro(P.mn[mc()])}</p>
      <div class="pieces">${Object.keys(PM).map(n=>piece(n,'mz')).join('')}</div>
      <p class="hint">Einbauschrank oder etwas Besonderes? Das klären wir über Fotos.</p>
      ${localTotal()}
      ${nextButton(mk().length ? (editTarget?'Übernehmen':'Weiter') : 'Weiß ich noch nicht, weiter')}`;
  }

  function extrasPage() {
    const available=av();
    const groups=[
      ['Extra-Service',['Waschmaschine','20 Kartons','Halteverbot','Einpacken','Entsorgen','Endreinigung']],
      ['Schweres und Küche',['Klavier','Tresor','Küche']]
    ];
    const empty=!ex().length && !ph().length;
    return `${includedCopy()}
      ${groups.map(([title,names])=>{
        const list=names.filter(n=>available.includes(n));
        return list.length?`<h2 class="subheading">${title}</h2><div class="pieces">${list.map(n=>piece(n,'it')).join('')}</div>`:'';
      }).join('')}
      <p class="hint">Einbauküchen bauen wir ab und transportieren oder entsorgen sie. Preise nach Fotos oder auf Anfrage sind noch nicht eingerechnet.</p>
      <form class="other-form" id="other-form">
        <label class="field">Etwas anderes Schweres?
          <input id="other-item" maxlength="40" autocomplete="off" placeholder="z. B. Aquarium" value="${esc(otherText)}">
        </label>
        <button type="submit" class="secondary-button">Dazu</button>
      </form>
      <div class="other-list">${Object.keys(S.it).filter(n=>!has(X,n)).map(n=>`<button type="button" data-remove="${esc(n)}"><span>${S.it[n]} × ${esc(n)}, nach Fotos</span><u>Entfernen</u></button>`).join('')}</div>
      ${localTotal()}
      ${nextButton(editTarget?'Übernehmen':empty?'Nichts davon, weiter':'Weiter')}`;
  }

  function calendarPage() {
    const now=today();
    const first=new Date(now.getFullYear(),now.getMonth()+monthOffset,1,12);
    const year=first.getFullYear();
    const month=first.getMonth();
    const last=new Date(year,month+1,0,12).getDate();
    const offset=(first.getDay()+6)%7;
    const monthName=first.toLocaleDateString('de-DE',{month:'long',year:'numeric'});
    let dates='';
    for (let i=0;i<offset;i++) dates+='<span aria-hidden="true"></span>';
    for (let day=1;day<=last;day++) {
      const d=new Date(year,month,day,12);
      const val=iso(d);
      const unavailable=!bookable(d);
      const dateLabel=d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
      dates+=`<button type="button" class="day${val===iso(now)?' today':''}" data-date="${val}" aria-label="${esc(dateLabel)}" ${pressed(S.dat===val)}${unavailable?' disabled':''}>${day}</button>`;
    }
    return `<div class="calendar">
      <div class="month-head">
        <button type="button" data-month="-1" aria-label="Vorheriger Monat"${monthOffset===0?' disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#back-arrow"/></svg></button>
        <strong aria-live="polite">${monthName}</strong>
        <button type="button" data-month="1" aria-label="Nächster Monat"${monthOffset>=LAST_MONTH?' disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#arrow"/></svg></button>
      </div>
      <div class="calendar-grid" role="group" aria-label="${esc(monthName)}">
        ${['Mo','Di','Mi','Do','Fr','Sa','So'].map(day=>`<span class="day-label">${day}</span>`).join('')}
        ${dates}
      </div>
      <button class="secondary-button full flexible" type="button" data-date="x" ${pressed(S.dat==='x')}>
        ${icon('calendar')}Ich bin flexibel
      </button>
    </div>`;
  }

  const editRow = (k,label,value) => `<div class="edit-row">
    <span><small>${label}</small>${value}</span>
    <button type="button" class="text-button" data-edit="${k}" aria-label="${esc(label)} ändern">Ändern</button>
  </div>`;
  const amountRow = (label,amount,detail='') => `<div class="amount-row"><span>${label}${detail?`<small>${detail}</small>`:''}</span><strong>${amount}</strong></div>`;

  function priceMarkup() {
    if (far()) return 'Preis auf Anfrage';
    const [low,high]=price().split(' – ');
    return `<span>${low}</span> – <span>${high}</span>`;
  }

  function includedList() {
    const items=[];
    if (U()) {
      items.push('Team, Transporter, Tragen und Fahrt');
      items.push(`Normale Möbel aus ${S.zi===1?'einem Zimmer':S.zi+' Zimmern'}, Kühlschrank, Waschmaschine und Kartons`);
    }
    if (E()) {
      items.push('Ausräumen, Abtransport und Entsorgung');
      items.push('Besenreine Übergabe');
    }
    return `<ul class="included-list">${items.map(s=>`<li>${tick()}<span>${s}</span></li>`).join('')}</ul>`;
  }

  function extrasBreakdown() {
    const amounts=[];
    const pending=[];
    for (const k of mk()) {
      amounts.push(amountRow(`${S.mz[k]} × ${esc(k)}`,'+ '+euro(PM[k][mc()]*S.mz[k]),nm('mo')));
    }
    if (mp()>ms()) amounts.push(amountRow('Aufschlag zum Mindestpreis','+ '+euro(mp()-ms()),`${nm('mo')} mindestens ${euro(mp())}`));
    if (mw()) pending.push(amountRow(nm('mo'),'nach Fotos'));
    for (const k of ex()) {
      amounts.push(amountRow((S.it[k]>1?S.it[k]+' × ':'')+X[k][0],'+ '+euro(X[k][1]*S.it[k])));
    }
    for (const k of ph()) {
      pending.push(amountRow((S.it[k]>1?S.it[k]+' × ':'')+(has(X,k)?X[k][0]:esc(k)),has(X,k)&&X[k][2]?'auf Anfrage':'nach Fotos'));
    }
    const omissions=[];
    if (U() && (!S.mo || S.mo==='n')) omissions.push('Ohne Ab- und Aufbau');
    if (!S.it.Einpacken || !av().includes('Einpacken')) omissions.push('Einpacken ist nicht enthalten');
    if (E() && !S.it.Endreinigung) omissions.push('Endreinigung ist nicht enthalten');
    return `${amounts.length?`<p class="hint" style="margin:0 0 7px">Diese Beträge sind im Richtpreis oben bereits berücksichtigt.</p>${amounts.join('')}`:!pending.length?amountRow('Keine Extras gewählt',euro(0)):''}
      ${pending.length?`<p class="hint" style="margin:13px 0 4px"><strong>Noch nicht im Richtpreis</strong></p>${pending.join('')}`:''}
      ${omissions.length?`<p class="outside-price">${omissions.join('. ')}.</p>`:''}`;
  }

  function answerRows() {
    const rows=[
      editRow('art','Auftrag',serviceName()),
      editRow('a',U()?'Von':'Adresse',ad('a'))
    ];
    if (U()) {
      rows.push(editRow('b','Nach',ad('b')+` · ca. ${km()} km`));
      rows.push(editRow('zi','Zimmer',nm('zi')));
    }
    if (E()) {
      rows.push(editRow('ob','Was soll weg?',nm('ob')));
      rows.push(editRow('fl','Wie voll ist es?',nm('fl')));
    }
    if (U() || flat()) rows.push(editRow('st',U()?'Bisheriges Stockwerk':'Stockwerk',floorText('von','vl')));
    if (U()) {
      rows.push(editRow('st2','Neues Stockwerk',floorText('nach','nl')));
      rows.push(editRow('mo','Ab- und Aufbau',S.mo==='n'?'Ohne Ab- und Aufbau':nm('mo')));
      if (mc()) rows.push(editRow('mz','Möbel',mk().map(k=>`${S.mz[k]} × ${esc(k)}`).join(', ') || 'Noch offen'));
    }
    const selected=[...ex(),...ph()];
    rows.push(editRow('it','Extras',selected.map(k=>(S.it[k]>1?S.it[k]+' × ':'')+(has(X,k)?X[k][0]:esc(k))).join(', ')||'Keine'));
    rows.push(editRow('dat','Wunschtermin',dateText(S.dat)));
    return rows.join('');
  }

  function plan() {
    const fixed=S.dat && S.dat!=='x';
    const tasks=[
      [28,'Fotos schicken und Festpreis klären'],
      [14,U()?'Kartons besorgen und ausmisten':'Aussortieren, was bleiben soll'],
      [7,U()?'Kartons beschriften und Schlüsselübergabe klären':'Zugang und Schlüsselübergabe klären'],
      [1,'Zugänge freihalten und wichtige Dinge beiseitelegen'],
      [0,U()?(E()?'Umzug und Entrümpelung':'Umzugstag'):'Tag der Entrümpelung']
    ];
    const list=tasks.map(([days,text])=>{
      let label='';
      let datetime='';
      if (fixed) {
        const d=new Date(S.dat+'T12:00:00');
        d.setDate(d.getDate()-days);
        if (d<today() && days!==0) return '';
        label=d.toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'});
        datetime=` datetime="${iso(d)}"`;
      } else {
        label=days===0?'Am vereinbarten Termin':days===1?'Am Vortag':days===7?'Eine Woche vorher':days===14?'Zwei Wochen vorher':'Vier Wochen vorher';
      }
      return `<li><label><input type="checkbox" data-todo="${days}"${planDone.has(days)?' checked':''}><span><time${datetime}>${label}</time>${text}</span></label></li>`;
    }).join('');
    const summary=[
      serviceName(),
      U()?`${ad('a')} → ${ad('b')}`:ad('a'),
      U()?`${nm('zi')} Zimmer`:'',
      E()?`${nm('ob')}, ${nm('fl').toLowerCase()}`:'',
      U()?`${floorText('von','vl')} → ${floorText('nach','nl')}`:flat()?floorText('von','vl'):'',
      U()?S.mo==='n'?'Ohne Ab- und Aufbau':nm('mo'):'',
      [...ex(),...ph()].map(k=>(S.it[k]>1?S.it[k]+' × ':'')+(has(X,k)?X[k][0]:esc(k))).join(', '),
      dateText(S.dat)
    ].filter(Boolean);
    return `<details class="plan"><summary>Mein Umzugsplan</summary><div class="plan-body">
      <p>${summary.join('<br>')}</p>
      <h2>Ihre nächsten Schritte</h2>
      ${!fixed?'<p>Die Termine richten sich nach Ihrem späteren Wunschtag.</p>':''}
      <ul class="todo">${list}</ul>
      <div class="plan-actions">
        <button type="button" class="secondary-button" data-plan="print">Drucken oder als PDF speichern</button>
        <button type="button" class="secondary-button" data-plan="share">Teilen</button>
      </div>
      <p class="plan-status" id="plan-status" role="status"></p>
    </div></details>`;
  }

  function resultPage() {
    return `<div class="result-head">
      ${stepTitle()}
      <p class="big-price">${priceMarkup()}</p>
      <p class="tax">inklusive MwSt., unverbindlich</p>
      <p class="price-context">${long()?'Bei mehr als 200 km klären wir den Preis persönlich.':far()?'Ihr Ort liegt weiter weg von Stuttgart. Den Preis klären wir persönlich.':'Der untere Preis gilt bei wenig Möbeln und kurzen Wegen.'} Festpreis nach Fotos oder Besichtigung.</p>
    </div>
    <section class="result-block">
      <div class="block-heading"><h2 class="included-heading">Drin im Preis</h2></div>
      ${includedList()}
      <div class="base-amount">${amountRow('Grundpreis',far()?'auf Anfrage':price(true))}</div>
    </section>
    <section class="result-block">
      <div class="block-heading"><h2>Kommt dazu</h2><button class="text-button" type="button" data-edit="it">Extras ändern</button></div>
      ${extrasBreakdown()}
      ${U()?'<button type="button" class="text-button" data-edit="mo">Ab- und Aufbau ändern</button>':''}
    </section>
    <section class="result-block">
      <h2>Ihre Angaben</h2>
      <div class="edit-list">${answerRows()}</div>
    </section>
    <button type="button" class="main-button result-action" id="request">Fotos schicken, Festpreis bekommen${arrow()}</button>
    ${plan()}
    <p class="draft-note">Entwurf mit Beispielpreisen · Entfernung geschätzt</p>
    <button type="button" class="text-button start-over" id="restart">Neu beginnen</button>`;
  }

  function requestPage() {
    return `${stepTitle()}
      <p class="step-note"><strong>Unsere Seite ist noch im Aufbau.</strong> Anfragen werden noch nicht verschickt.</p>
      <form id="request-form">
        <div class="request-summary">
          <span><small>Wunschtermin</small><strong>${S.dat?dateText(S.dat):'Noch offen'}</strong></span>
          <button type="button" class="text-button" data-request-date>Termin ändern</button>
        </div>
        <label class="field">Name<input type="text" id="contact-name" name="name" autocomplete="name" required maxlength="100" value="${esc(contact.name)}"></label>
        <label class="field">Telefon oder E-Mail<input type="text" id="contact-reach" name="kontakt" autocomplete="off" required maxlength="150" value="${esc(contact.reach)}"></label>
        <h2 class="subheading">Wie möchten Sie uns alles zeigen?</h2>
        <div class="modes" role="group" aria-label="Art der Besichtigung">
          ${[['Fotos','camera'],['Videoanruf','video'],['Besichtigung','home']].map(([n,p])=>`<button type="button" class="mode-btn" data-mode="${n}" ${pressed(contact.mode===n)}>${icon(p)}<span>${n}</span></button>`).join('')}
        </div>
        <div id="photo-fields"${contact.mode==='Fotos'?'':' hidden'}>
          <input type="file" id="photos" class="photo-input" accept="image/*" multiple aria-describedby="photo-count">
          <label class="photo-button" for="photos">${icon('camera')}<span>Fotos auswählen<small id="photo-count" role="status">Optional, mehrere möglich</small></span></label>
        </div>
        <label class="quote-check"><input type="checkbox" id="contact-quote" name="kostenvoranschlag"${contact.quote?' checked':''}><span>Ich brauche einen schriftlichen Kostenvoranschlag<small>Zum Beispiel für Jobcenter, Sozialamt oder Arbeitgeber</small></span></label>
        <label class="field">Möchten Sie uns noch etwas sagen? <em>(optional)</em>
          <textarea id="contact-notes" maxlength="1500" placeholder="z. B. enge Treppe, Schlüssel beim Nachbarn">${esc(contact.notes)}</textarea>
        </label>
        <p class="privacy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></svg><span>Ihre Anfrage geht nur an uns, nicht an andere Firmen.</span></p>
        <button type="submit" class="main-button full">Anfrage abschicken${arrow()}</button>
      </form>`;
  }

  async function sharePlan() {
    const plan=view.querySelector('.plan-body');
    const text=['Mein Umzugsplan',plan.querySelector('p').innerText,'',
      `Richtpreis: ${currentPrice()}, inklusive MwSt., unverbindlich`,'',
      ...Array.from(plan.querySelectorAll('.todo label'),l => `${l.querySelector('input').checked?'✓':'○'} ${l.querySelector('time').textContent}: ${l.querySelector('time').nextSibling.textContent}`)
    ].join('\n');
    const status=$('plan-status');
    try {
      if (navigator.share) {
        await navigator.share({title:'Mein Umzugsplan',text});
        return;
      }
      await navigator.clipboard.writeText(text);
      status.textContent='Der Plan ist kopiert. Sie können ihn jetzt überall einfügen.';
    } catch (e) {
      if (e.name!=='AbortError') status.textContent='Teilen hat nicht geklappt. Bitte nutzen Sie „Drucken“.';
    }
  }

  function confirmationPage() {
    return `<div class="confirm">${icon('home')}${stepTitle()}
      <p>Ihre Angaben sind vollständig. Unsere Seite ist aber noch im Aufbau, deshalb haben wir Ihre Anfrage nicht erhalten. Ein Termin ist nicht vereinbart.</p>
      <button class="main-button" type="button" id="restart">Zur Startseite${arrow()}</button>
    </div>`;
  }

  function updateTop() {
    const w=way();
    const i=w.indexOf(at);
    const q=at==='req'||at==='done';
    const showPrice=ready() && !['art','pr','req','done'].includes(at);
    $('step-count').textContent=q ? (at==='done'?'Bestätigung':'Anfrage') :
      `Schritt ${Math.max(1,i+1)} von ${w.length}`;
    $('progress-fill').style.transform=`scaleX(${q?1:Math.max(0,(i+1)/w.length)})`;
    $('running').hidden=!showPrice;
    $('running').innerHTML=showPrice ? `<small>Preis bisher</small>${currentPrice()}` : '';
  }

  function render(options={}) {
    const focus=options.focus!==false;
    const animate=options.animate!==false;
    const wasHome=previousAt==='art';
    const isHome=at==='art';
    const oldHeight=$('scene').getBoundingClientRect().height;
    document.body.classList.toggle('working',!isHome);
    document.body.classList.toggle('result',at==='pr');
    document.body.classList.toggle('floors',at==='st'||at==='st2');
    document.body.classList.toggle('requesting',at==='req'||at==='done');
    updateIntro();
    fitScene();
    updateScene();
    updateTower();
    updateTop();
    view.className=at==='it'?'wide':'';
    if (isHome) {
      view.innerHTML='';
    } else {
      let html='';
      if (at==='pr') html=resultPage();
      else if (at==='req') html=requestPage();
      else if (at==='done') html=confirmationPage();
      else {
        html=stepTitle();
        if (at==='a'||at==='b') html+=placeTemplate(at);
        else if (at==='st'||at==='st2') html+=floorPage();
        else if (at==='mo') html+=`<p class="step-note">Zum Beispiel Betten, Schränke, Tische und Regale. Sofa, Stühle und Geräte tragen wir ohne Aufpreis.</p>${choices('mo')}`;
        else if (at==='mz') html+=furniturePage();
        else if (at==='it') html+=extrasPage();
        else if (at==='dat') html+=calendarPage();
        else html+=choices(at);
      }
      view.innerHTML=html;
      if (at==='a'||at==='b') bindPlace(at);
      if (animate && !reduce.matches) {
        void view.offsetWidth;
        view.classList.add('enter');
      }
    }

    if (focus) {
      window.scrollTo({top:0,left:0,behavior:'instant'});
      const heading=isHome?$('home-title'):$('question');
      heading?.focus({preventScroll:true});
    }
    if (animate && !reduce.matches && wasHome!==isHome && $('world').animate) {
      const newHeight=$('scene').getBoundingClientRect().height;
      if (oldHeight>0 && newHeight>0) {
        const ratio=Math.max(.4,Math.min(2.1,oldHeight/newHeight));
        $('world').getAnimations().forEach(a=>a.cancel());
        $('world').animate([
          {transform:`scale(${ratio})`,opacity:.74},
          {transform:'scale(1)',opacity:1}
        ],{duration:380,easing:'cubic-bezier(.22,.75,.22,1)'});
      }
    }
    previousAt=at;
    save();
  }

  function snapshot() {
    return {
      at,editTarget,directRequest,monthOffset,
      state:JSON.parse(JSON.stringify(S)),
      completed:[...completed]
    };
  }

  function restoreState(saved) {
    S={...saved,it:Object.assign(Object.create(null),saved.it),mz:Object.assign(Object.create(null),saved.mz)};
  }

  // Answers survive a reload in this tab. Name, phone, notes and the quote wish are never stored.
  const STORE='daheim-1';
  function save() {
    try {
      if (trail.length) trail[index]=snapshot();
      sessionStorage.setItem(STORE,JSON.stringify({session,index,trail,otherText,planDone:[...planDone]}));
    } catch (_) {}
  }
  function resume() {
    try {
      const saved=JSON.parse(sessionStorage.getItem(STORE));
      const here=history.state;
      const frame=saved && here?.daheim===saved.session && saved.trail[here.index];
      if (!frame) return false;
      // Everything is prepared first, so a damaged entry changes nothing.
      const current=saved.trail[saved.index]||frame;
      const state={...initialState(),...current.state};
      session=saved.session;
      trail=saved.trail;
      index=here.index;
      restoreState(state);
      completed=new Set(current.completed);
      planDone=new Set(saved.planDone);
      otherText=saved.otherText||'';
      if (S.dat && S.dat!=='x' && !bookable(new Date(S.dat+'T12:00:00'))) S.dat='';
      at=frame.at;
      editTarget=frame.editTarget;
      directRequest=frame.directRequest;
      monthOffset=frame.monthOffset;
      if ((at==='pr' && !ready()) || (!['art','req','done'].includes(at) && !way().includes(at))) at='art';
      return true;
    } catch (_) {
      return false;
    }
  }

  function remember() {
    trail[index]=snapshot();
  }

  function navigate(target,edit='',options={}) {
    remember();
    previousAt=at;
    at=target;
    editTarget=edit;
    if (at==='dat') {
      if (S.dat && S.dat!=='x') {
        const d=new Date(S.dat+'T12:00:00');
        const n=today();
        monthOffset=Math.max(0,(d.getFullYear()-n.getFullYear())*12+d.getMonth()-n.getMonth());
      } else monthOffset=0;
    }
    if (options.direct!==undefined) directRequest=options.direct;
    trail=trail.slice(0,index+1);
    index++;
    trail[index]=snapshot();
    try {history.pushState({daheim:session,index},'');} catch (_) {}
    render();
  }

  function validStep(k) {
    if (k==='art') return !!S.art;
    if (k==='a'||k==='b') return !!S[k];
    if (k==='zi') return !!S.zi;
    if (k==='ob') return !!S.ob;
    if (k==='fl') return S.fl!=='';
    if (k==='mo') return !!S.mo;
    if (k==='dat') return !!S.dat;
    if (k==='mz') return !!mc();
    return true;
  }

  function next() {
    if (!validStep(at)) return;
    completed.add(at);
    const w=way();
    if (editTarget) {
      if (editTarget==='req') {
        navigate('req','',{direct:directRequest});
        return;
      }
      if (at==='mo' && mc()) {
        navigate('mz','pr');
        return;
      }
      const missing=w.slice(0,-1).find(k=>!validStep(k)||!completed.has(k));
      if (missing) {
        navigate(missing,'pr');
        return;
      }
      navigate('pr');
      return;
    }
    const nextKey=w[w.indexOf(at)+1];
    if (nextKey) navigate(nextKey);
  }

  function returnToFrame(n) {
    if (!trail[n]) return;
    const frame=trail[n];
    const oldAt=at;
    const oldEdit=editTarget;
    previousAt=at;
    if (n>index || (oldEdit && !frame.editTarget) || (frame.at==='pr' && !ready())) {
      restoreState(frame.state);
      completed=new Set(frame.completed);
    }
    index=n;
    at=frame.at;
    editTarget=frame.editTarget;
    directRequest=frame.directRequest;
    monthOffset=frame.monthOffset;
    if (at==='pr' && !ready()) {
      restoreState(frame.state);
      completed=new Set(frame.completed);
    }
    if (at==='mz' && !mc()) {
      restoreState(frame.state);
      completed=new Set(frame.completed);
    }
    if (!['art','req','done'].includes(at) && !way().includes(at)) {
      restoreState(frame.state);
      completed=new Set(frame.completed);
    }
    if (oldAt==='done' && at==='req') directRequest=frame.directRequest;
    render();
  }

  let goingBack=false;
  function goBack() {
    if (goingBack) return;
    if (index>0) {
      if (history.state?.daheim===session) {
        goingBack=true;
        history.back();
        setTimeout(()=>{goingBack=false;},500);
      } else returnToFrame(index-1);
    } else {
      previousAt=at;
      at='art';
      editTarget='';
      render();
    }
  }

  window.addEventListener('popstate',event=>{
    goingBack=false;
    const state=event.state;
    if (state?.daheim===session && trail[state.index]) {
      returnToFrame(state.index);
    } else {
      previousAt=at;
      at='art';
      editTarget='';
      index=0;
      render();
    }
  });

  function refreshKeepingFocus(match) {
    const y=window.scrollY;
    render({focus:false,animate:false});
    window.scrollTo({top:y,left:0,behavior:'instant'});
    let target=null;
    if (typeof match==='function') target=Array.from(view.querySelectorAll('button,input')).find(match);
    else target=view.querySelector(match);
    target?.focus({preventScroll:true});
  }

  function updatePiece(name,kind,delta=1,toggle=false) {
    const obj=kind==='mz'?S.mz:S.it;
    if (kind==='mz' && !has(PM,name)) return;
    if (kind==='it' && !av().includes(name)) return;
    if (toggle && kind==='it' && one(name)) {
      if (obj[name]) delete obj[name];
      else obj[name]=1;
    } else {
      const n=Math.max(0,Math.min(20,(obj[name]||0)+delta));
      if (n) obj[name]=n;
      else delete obj[name];
    }
    refreshKeepingFocus(el=>el.dataset.piece===name && el.dataset.kind===kind);
  }

  $('services').addEventListener('click',e=>{
    if (at!=='art') return;
    const b=e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.service) {
      S.art=b.dataset.service;
      loadPlaces().catch(() => {});
      updateIntro();
      updateScene();
    } else if (b.id==='start' && S.art) {
      next();
    }
  });

  $('inquire').addEventListener('click',()=>{
    if (at==='art') navigate('req','',{direct:true});
  });
  $('quote').addEventListener('click',()=>{
    if (at!=='art') return;
    contact.quote=true;
    navigate('req','',{direct:true});
  });
  $('back').addEventListener('click',goBack);

  view.addEventListener('input',e=>{
    const t=e.target;
    if (t.id==='other-item') otherText=t.value;
    if (t.id==='contact-name') contact.name=t.value;
    if (t.id==='contact-reach') {contact.reach=t.value;t.setCustomValidity('');}
    if (t.id==='contact-notes') contact.notes=t.value;
  });

  view.addEventListener('change',e=>{
    const t=e.target;
    if (t.dataset.todo!==undefined) {
      if (t.checked) planDone.add(Number(t.dataset.todo));
      else planDone.delete(Number(t.dataset.todo));
      save();
    }
    if (t.id==='contact-quote') contact.quote=t.checked;
    if (t.id==='photos') {
      const n=t.files.length;
      $('photo-count').textContent=n ? (n===1?'1 Foto ausgewählt':n+' Fotos ausgewählt') : 'Optional, mehrere möglich';
    }
  });

  view.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled || !view.contains(b)) return;
    if (b.type==='submit') return;
    const d=b.dataset;
    if (b.id==='go') {
      next();
      return;
    }
    if (d.value!==undefined && T[at]) {
      const v=d.value;
      S[at]=at==='zi'||at==='fl'?Number(v):v;
      next();
      return;
    }
    if (d.floor!==undefined) {
      const key=at==='st'?'von':'nach';
      S[key]=Number(d.floor);
      view.querySelectorAll('[data-floor]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      updateTower();
      updateTop();
      return;
    }
    if (d.lift!==undefined) {
      const from=at==='st';
      S[from?'vl':'nl']=d.lift;
      S[from?'va':'na']=d.lift==='yes';
      view.querySelectorAll('[data-lift]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      updateTower();
      updateTop();
      return;
    }
    if (d.piece!==undefined) {
      updatePiece(d.piece,d.kind,1,true);
      return;
    }
    if (d.adjust!==undefined) {
      updatePiece(d.name,d.kind,Number(d.adjust));
      return;
    }
    if (d.remove!==undefined) {
      delete S.it[d.remove];
      refreshKeepingFocus('#other-item');
      return;
    }
    if (d.month!==undefined) {
      monthOffset=Math.max(0,monthOffset+Number(d.month));
      refreshKeepingFocus(`[data-month="${monthOffset===0?'1':d.month}"]`);
      return;
    }
    if (d.date!==undefined && at==='dat') {
      S.dat=d.date;
      next();
      return;
    }
    if (d.edit!==undefined && at==='pr') {
      navigate(d.edit,'pr');
      return;
    }
    if (d.plan==='print') {
      window.print();
      return;
    }
    if (d.plan==='share') {
      sharePlan();
      return;
    }
    if (b.id==='request') {
      navigate('req','',{direct:false});
      return;
    }
    if (d.requestDate!==undefined) {
      navigate('dat','req',{direct:directRequest});
      return;
    }
    if (d.mode!==undefined) {
      contact.mode=d.mode;
      view.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      $('photo-fields').hidden=contact.mode!=='Fotos';
      return;
    }
    if (b.id==='restart') {
      S=initialState();
      completed=new Set();
      planDone=new Set();
      contact.name='';contact.reach='';contact.notes='';contact.mode='Fotos';contact.quote=false;
      otherText='';
      directRequest=false;
      previousAt=at;
      at='art';
      editTarget='';
      index=0;
      trail=[snapshot()];
      try {history.replaceState({daheim:session,index:0},'');} catch (_) {}
      render();
    }
  });

  view.addEventListener('submit',e=>{
    e.preventDefault();
    const form=e.target;
    if (form.id==='place-form') {
      if (S[at]) next();
      return;
    }
    if (form.id==='other-form') {
      const n=$('other-item').value.trim();
      if (!n) {
        $('other-item').focus();
        return;
      }
      const key=[...av(),...Object.keys(S.it)].find(x=>x.toLowerCase()===n.toLowerCase())||n;
      S.it[key]=one(key)?1:Math.min(20,(S.it[key]||0)+1);
      otherText='';
      refreshKeepingFocus('#other-item');
      return;
    }
    if (form.id==='request-form' && at==='req') {
      const name=$('contact-name');
      const reach=$('contact-reach');
      const value=reach.value.trim();
      name.setCustomValidity(name.value.trim()?'':'Bitte geben Sie Ihren Namen ein.');
      if (!name.validity.valid) {
        name.reportValidity();
        name.addEventListener('input',()=>name.setCustomValidity(''),{once:true});
        return;
      }
      const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const phone=/^[+()0-9\s./-]+$/.test(value) && value.replace(/\D/g,'').length>=5;
      reach.setCustomValidity(email||phone?'':'Bitte geben Sie eine Telefonnummer oder E-Mail-Adresse ein.');
      if (!form.reportValidity()) return;
      navigate('done');
    }
  });

  window.addEventListener('resize',fitScene,{passive:true});

  try {
    history.scrollRestoration='manual';
  } catch (_) {}
  if (!resume()) {
    trail=[snapshot()];
    try {history.replaceState({daheim:session,index:0},'');} catch (_) {}
  }
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',() => {if (document.hidden) save();});
  $('world').querySelectorAll('.moving,.fade,.cargo-item').forEach(el=>el.style.transition='none');
  render({focus:false,animate:false});
  void $('world').getBoundingClientRect();
  $('world').querySelectorAll('.moving,.fade,.cargo-item').forEach(el=>el.style.removeProperty('transition'));
})();
