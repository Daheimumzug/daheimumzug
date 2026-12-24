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
  const PIECE_KM = 30; // the same limit for a pick-up of single pieces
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

  // Prices are in content/preise.json: ob whole objects, fl fill level,
  // m1 the first single piece, m2 each further one (stairs are within the range).
  const P = window.PREISE;

  const M = {Sofa:'sofa',Sessel:'armchair',Tisch:'table',Schrank:'cupboard','Kommode oder Regal':'shelf','Bett mit Matratze':'bed',Matratze:'mattress',Waschmaschine:'washer',Kühlschrank:'fridge'};
  const ROOM_FROM = 6; // from here on a whole room can be cheaper

  const X = {
    Halteverbot:['Halteverbotszone',P.halteverbot],
    Küche:['Einbauküche abbauen und entsorgen',0],
    Klavier:['Klavier tragen',0],
    Tresor:['Tresor tragen',0],
    Teppichboden:['Teppichboden entfernen',0],
    'Garten räumen':['Gartenmöbel, kleines Gartenhaus und Grünschnitt abholen',0],
    Dübellöcher:['Kleine Dübellöcher schließen',0],
    Streichen:['Innenwände weiß streichen',0],
    Endreinigung:['Endreinigung von Küche, Bad, Böden und Fenstern',0]
  };

  // Shown but not selectable until the trade is registered.
  const soon = [['Laminat oder Vinyl verlegen','floor']];

  const T = {
    ob:[['k','Keller oder Garage'],['z','Ein Zimmer'],['w4','Wohnung bis 40 m²'],['w6','Wohnung bis 60 m²'],['w8','Wohnung bis 80 m²'],['w9','Wohnung über 80 m²'],['h','Haus bis 130 m²'],['h2','Haus bis 200 m²'],['h3','Haus über 200 m²'],
      ['f1','Büro oder Praxis'],['f2','Laden oder Lokal'],['f3','Lager oder Werkstatt'],['f4','Etwas anderes','Scheune, Garten, Dachboden']],
    fl:[[0,'Wenig','Man kommt überall durch'],[1,'Normal','Normal eingerichtet'],[2,'Sehr voll','Bis unter die Decke']]
  };

  const drawings = {
    Halteverbot:'parking',Küche:'kitchen',Klavier:'piano',Tresor:'safe',Teppichboden:'carpet','Garten räumen':'garden',Dübellöcher:'holes',Streichen:'paint',Endreinigung:'clean',
    w4:'houseblock',w6:'houseblock',w8:'houseblock',w9:'houseblock',
    h:'home',h2:'home',h3:'home',f1:'houseblock',f2:'shop',f3:'cartons',f4:'box'
  };

  const labels = {
    Halteverbot:'Halte&shy;verbot',
    Küche:'Einbau&shy;küche',
    Teppichboden:'Teppich&shy;boden',
    Dübellöcher:'Dübel&shy;löcher',
    Streichen:'Weiß streichen',
    Endreinigung:'End&shy;reinigung',
    Waschmaschine:'Wasch&shy;maschine',
    Kühlschrank:'Kühl&shy;schrank'
  };

  const F = ['Erdgeschoss','1. Stock','2. Stock','3. Stock','4. Stock','5. Stock'];
  const lifts = [['yes','Ja, auch für Möbel','lift'],['people','Nur für Personen','person'],['no','Nein','cellar']];
  const initialState = () => ({
    // art: m single pieces, k cellar, z room, w flat, h house, f company or other. ob adds the size or kind.
    art:'',a:null,sa:'',ha:'',ob:'',fl:'',
    von:0,va:false,vl:'no',
    it:Object.create(null),mo:Object.create(null),dat:''
  });
  let S = initialState();
  // Requests are only accepted where the admin area runs; elsewhere the page says so.
  const LIVE = !!window.ANFRAGE;
  let photoFiles = [];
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
  const nm = k => (T[k].find(o => String(o[0]) === String(S[k])) || ['',''])[1];
  const av = () => Object.keys(X);
  const ex = () => av().filter(k => S.it[k] && X[k][1]);
  const ph = () => Object.keys(S.it).filter(k => !has(X,k) || !X[k][1]);
  const one = k => has(X,k);
  const single = () => S.art==='m';
  const known = () => Object.keys(M).filter(k => S.mo[k]);
  const others = () => Object.keys(S.mo).filter(k => !has(M,k));
  const sum = keys => keys.reduce((n,k) => n+S.mo[k],0);
  const pieceList = () => [...known(),...others()].map(k => (S.mo[k]>1?S.mo[k]+' × ':'')+esc(k)).join(', ');
  const far = () => !!S.a && (single() ? road(S.a,HOME)>PIECE_KM : !near(S.a));
  const ready = () => single() ? !!(S.a && pieceList()) : !!(S.art && S.a && S.ob && S.fl !== '');
  // A cellar, a whole house or a company has no floor of its own to ask or charge for.
  const flat = () => !['k','h','f'].includes(S.art);
  const sized = art => ['w','h','f'].includes(art);
  // No example price: too far away, or too different from job to job.
  const open = () => far() ? 'auf Anfrage' : (single() ? !known().length : S.ob && !P.ob[S.ob]) ? 'nach Fotos' : '';
  const euro = n => n.toLocaleString('de-DE') + '\u00a0€';
  const span = (a,b) => a.toLocaleString('de-DE')+' – '+euro(b);

  function price(base=false) {
    if (single()) {
      const more=sum(known())-1;
      return span(P.m1[0]+more*P.m2[0],P.m1[1]+more*P.m2[1]);
    }
    let a=0,b=0;
    const ad = (x,y) => { a+=x;b+=y; };
    const q = P.fl[S.fl];
    const t = (S.va || !flat() ? 0 : S.von)*30*({k:1,z:1,w4:1.4,w6:1.8,w8:2.1,w9:2.4,h:2.5,h2:2.5}[S.ob]);
    const tens = n => Math.round(n/10)*10;
    ad(tens(P.ob[S.ob][0]*q+t),tens(P.ob[S.ob][1]*q+t*1.2));
    if (!base) for (const k of ex()) {
      const x = X[k][1]*S.it[k];
      ad(x,x);
    }
    return span(a,b);
  }

  const currentPrice = base => open() || price(base);
  const priceLabel = () => open() ? 'Preis' : 'Preis bisher';
  const way = () => single() ? ['art','mo','a','st','dat','pr'] : ['art','a','ob','fl','st','it','dat','pr']
    .filter(k => k === 'ob' ? !S.art || sized(S.art) : k !== 'st' || flat());

  const question = () => ({
    art:'Was soll weg?',
    mo:'Welche Möbel sollen weg?',
    a:single() ? 'Wo holen wir es ab?' : 'Wo sollen wir räumen?',
    ob:{h:'Wie groß ist das Haus?',f:'Was sollen wir räumen?'}[S.art] || 'Wie groß ist die Wohnung?',
    fl:'Wie voll ist es?',
    st:'In welchem Stock ist es?',
    it:'Noch etwas Besonderes?',
    dat:single() ? 'Wann sollen wir kommen?' : 'Wann soll es losgehen?',
    pr:open() ? 'Ihr Preis' : 'Ihr Richtpreis',
    req:'Wie erreichen wir Sie?',
    done:LIVE ? 'Ihre Anfrage ist da' : 'Noch nicht verschickt'
  }[at]);

  const icon = name => `<svg class="drawing" viewBox="0 0 80 64" aria-hidden="true"><use href="#pic-${name}"/></svg>`;
  const arrow = () => '<svg aria-hidden="true"><use href="#arrow"/></svg>';
  const tick = () => '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#check"/></svg>';
  const chevron = () => '<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><use href="#chevron"/></svg>';
  const radio = () => '<span class="radio" aria-hidden="true"></span>';
  const nextButton = (text='Weiter',disabled=false) => `<button class="main-button next" id="go" type="button"${disabled?' disabled':''}>${text}${arrow()}</button>`;
  const pressed = b => `aria-pressed="${!!b}"`;
  const stepTitle = () => `<h1 class="step-title" tabindex="-1" id="question">${question()}</h1>`;
  const localTotal = () => `<div class="local-total" aria-live="polite"><span>${priceLabel()}</span><strong>${currentPrice()}</strong></div>`;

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
  function updateIntro() {
    $('intro-copy').innerHTML = single()
      ? '<strong class="included-word">Inklusive:</strong> Raustragen, Abtransport, Entsorgen.<br><strong>Nicht enthalten:</strong> Sondermüll.'
      : S.art
      ? '<strong class="included-word">Inklusive:</strong> Räumen, Entsorgen, besenrein.<br><strong>Nicht enthalten:</strong> Sondermüll, Endreinigung.'
      : 'Entrümpelung in Stuttgart und Umgebung. Preisspanne sofort sehen, ganz ohne Kontaktdaten.';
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
    const finished = ['pr','req','done'].includes(at) && ready();
    const binX = 411;
    const binY = 225;
    $('dusk').style.opacity = finished ? '1' : '0';
    $('sun').style.fill = finished ? '#F6A94E' : '#FBE8AF';
    $('sun').style.transform = finished ? 'translateY(24px)' : 'none';
    // Only the chosen pieces leave, the rest of the flat stays as it is.
    const cleared = finished && !single();
    $('old-decor').style.opacity = cleared ? '0' : '1';
    $('tidy-shine').style.opacity = cleared ? '1' : '0';
    if (finished) pose('sofa-travel',binX+32,binY+3,.8);
    else pose('sofa-travel',113,202,.91);
    if (selected) {
      pose('box-travel',binX+53,binY-3,.9,1,-7);
      pose('little-box-travel',binX+112,binY+1,.63,1,9);
    } else {
      pose('box-travel',100,112,.88);
      pose('little-box-travel',84,123,.59);
    }

    const count = single() ? Math.min(7,1+sum(Object.keys(S.mo))) : S.art ? Math.min(7,Math.max(1,
      ({k:3,z:2,w4:4,w6:5,w8:5,w9:6,h:6,h2:7,h3:7,f1:5,f2:5,f3:6}[S.ob] || 4)+(S.fl === '' ? 0 : S.fl-1)
    )) : 0;
    fillCargo('container-cargo',count);
    $('scene-desc').textContent = finished && !cleared
      ? 'Das gelbe Sofa und die Kisten liegen im Container. Die übrigen Sachen bleiben in der Wohnung.'
      : finished
      ? 'Die Wohnung ist leer und sauber. Das gelbe Sofa und die Kisten liegen im Container.'
      : selected ? 'Das gelbe Sofa steht noch in der Wohnung. Die ersten Kisten liegen schon im Container.'
      : 'Ein gelbes Sofa und Kisten stehen in der Wohnung. Davor warten Container und Transporter.';
  }

  // Small house for the floor step: it grows with the chosen floor and shows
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
    if (at!=='st') return;
    if (!$('tw-cam')) buildTower();
    const n=S.von;
    const lift=S.vl;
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

    // The furniture ends at the front door.
    const stairs=[...Array(n+1).keys()].map(i => `translate(${WAY(i)}px,${-i*FH}px)`).reverse();
    const shaft=[`translateY(${-n*FH}px)`,'translateY(0px)'];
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

  function choices(k) {
    const list = k==='ob' ? T.ob.filter(o => o[0][0]===S.art) : T[k];
    return `<div class="choices${k==='ob'?' objects':''}" role="group" aria-label="${esc(question())}">${list.map(o => {
      const image = k==='ob' ? icon(drawings[o[0]]) : fullDrawing(o[0]);
      const name = k==='ob' ? o[1].replace(/^(Wohnung|Haus) /,'') : o[1];
      return `<button class="choice" type="button" data-value="${o[0]}" ${pressed(String(S[k])===String(o[0]))} aria-label="${esc(o[1]+(o[2]?', '+o[2]:''))}">
        ${image}<span class="choice-text">${name}${o[2]?`<small>${o[2]}</small>`:''}</span>${chevron()}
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
      <p class="hint">${single()?`Richtpreis bis etwa ${PIECE_KM} km um Stuttgart. Weiter weg nennen wir Ihnen den Preis persönlich.`:'Wir räumen in Stuttgart und im Umkreis von etwa 100 km.'}</p>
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
    const k='von';
    const l='vl';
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
    return `<div class="included-box"><strong>Im Grundpreis enthalten</strong><p>Ausräumen, Abtransport, Entsorgung und besenreine Übergabe.</p></div>`;
  }

  function piece(name) {
    const priceText=X[name][1] ? '+ '+euro(X[name][1]) : X[name][2] ? 'auf Anfrage' : 'nach Fotos';
    const selected=!!S.it[name];
    return `<div class="piece${selected?' chosen':''}">
      <button type="button" class="piece-main" data-piece="${esc(name)}" aria-label="${esc(X[name][0]+', '+priceText)}" ${pressed(selected)}>
        ${icon(drawings[name])}
        <span class="piece-name">${labels[name]||esc(name)}</span>
        <small>${priceText}</small>
        ${selected?`<span class="piece-check">${tick()}Gewählt</span>`:''}
      </button>
    </div>`;
  }

  function singlePiece(name) {
    const n=S.mo[name]||0;
    return `<div class="piece${n?' chosen':''}">
      <button type="button" class="piece-main" data-mo="${esc(name)}" aria-label="${esc(name)}${n?`, ${n} gewählt, noch eins dazu`:' auswählen'}">
        ${icon(M[name])}
        <span class="piece-name">${labels[name]||esc(name)}</span>
      </button>
      ${n?`<div class="counter"><button type="button" data-mo="${esc(name)}" data-by="-1" aria-label="${esc(name)}, eins weniger">−</button><span>${n}</span><button type="button" data-mo="${esc(name)}" data-by="1" aria-label="${esc(name)}, eins mehr"${n>=20?' disabled':''}>+</button></div>`:''}
    </div>`;
  }

  function piecesPage() {
    const total=sum(Object.keys(S.mo));
    return `<div class="included-box"><strong>Wir holen alles direkt aus der Wohnung</strong><p>Raustragen, zerlegen wenn nötig, Abtransport und Entsorgung sind im Preis drin.</p></div>
      <div class="pieces singles">${Object.keys(M).map(singlePiece).join('')}</div>
      <form class="other-form" id="other-form">
        <label class="field">Etwas anderes?
          <input id="other-item" maxlength="40" autocomplete="off" placeholder="z. B. Klavier" value="${esc(otherText)}">
        </label>
        <button type="submit" class="secondary-button">Dazu</button>
      </form>
      <div class="other-list">${others().map(n=>`<button type="button" data-remove="${esc(n)}"><span>${S.mo[n]} × ${esc(n)}, nach Fotos</span><u>Entfernen</u></button>`).join('')}</div>
      <p class="hint">Elektrogeräte bringen wir in Ihrem Auftrag zur Sammelstelle. Bitte vorher abklemmen.</p>
      ${sum(known())>=ROOM_FROM?`<div class="room-tip"><p><strong>So viele Stücke?</strong> Ein ganzes Zimmer kann dann günstiger sein.</p><button type="button" class="secondary-button" id="as-room">Preis für ein Zimmer</button></div>`:''}
      ${total?localTotal():''}
      ${nextButton(editTarget?'Übernehmen':'Weiter',!total)}`;
  }

  function extrasPage() {
    const empty=!ex().length && !ph().length;
    return `${includedCopy()}
      <div class="pieces">${av().map(piece).join('')}${soon.map(([name,pic])=>`<div class="piece coming"><div class="piece-main">${icon(pic)}<span class="piece-name">${name}</span><span class="soon">Demnächst</span></div></div>`).join('')}</div>
      <p class="hint">Sondermüll wie Farben, Öl oder Asbest klären wir vorher mit Ihnen. Bei Häusern von vor November 1993 prüfen wir erst, ob im alten Boden Asbest sein kann. Preise nach Fotos oder auf Anfrage sind noch nicht eingerechnet.</p>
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
    if (open()) return 'Preis '+open();
    const [low,high]=price().split(' – ');
    return `<span>${low}</span> – <span>${high}</span>`;
  }

  function includedList() {
    const items=single() ? ['Raustragen aus der Wohnung, auch über Treppen','Zerlegen, wenn nötig','Abtransport und Entsorgung'] : ['Ausräumen, Abtransport und Entsorgung',S.art==='f'?'Möbel, Regale und Inventar':'Möbel, lose Teppiche, Kleidung und Hausrat','Besenreine Übergabe'];
    return `<ul class="included-list">${items.map(s=>`<li>${tick()}<span>${s}</span></li>`).join('')}</ul>`;
  }

  function extrasBreakdown() {
    const amounts=[];
    const pending=[];
    for (const k of ex()) {
      amounts.push(amountRow((S.it[k]>1?S.it[k]+' × ':'')+X[k][0],'+ '+euro(X[k][1]*S.it[k])));
    }
    for (const k of ph()) {
      pending.push(amountRow((S.it[k]>1?S.it[k]+' × ':'')+(has(X,k)?X[k][0]:esc(k)),has(X,k)&&X[k][2]?'auf Anfrage':'nach Fotos'));
    }
    const omissions=[];
    omissions.push('Sondermüll ist nicht enthalten');
    if (!S.it.Endreinigung) omissions.push('Endreinigung ist nicht enthalten');
    return `${amounts.length?(open()?'':'<p class="hint" style="margin:0 0 7px">Diese Beträge sind im Richtpreis oben bereits berücksichtigt.</p>')+amounts.join(''):!pending.length?amountRow('Keine Extras gewählt',euro(0)):''}
      ${pending.length?`<p class="hint" style="margin:13px 0 4px"><strong>${open()?'Preis klären wir mit Ihnen':'Noch nicht im Richtpreis'}</strong></p>${pending.join('')}`:''}
      ${omissions.length?`<p class="outside-price">${omissions.join('. ')}.</p>`:''}`;
  }

  function singleAmounts() {
    const more=sum(known())-1;
    return amountRow('Erstes Stück',span(...P.m1))+(more>0?amountRow(more===1?'1 weiteres Stück':more+' weitere Stücke','+ '+span(more*P.m2[0],more*P.m2[1])):'');
  }

  function answerRows() {
    if (single()) return [
      editRow('art','Was soll weg?','Einzelne Möbel'),
      editRow('mo','Möbel',pieceList()),
      editRow('a','Adresse',ad('a')),
      editRow('st','Stockwerk',floorText('von','vl')),
      editRow('dat','Wunschtermin',dateText(S.dat))
    ].join('');
    const rows=[
      editRow('art','Was soll weg?',{w:'Wohnung',h:'Haus',f:'Firma oder anderes'}[S.art]||nm('ob')),
      editRow('a','Adresse',ad('a'))
    ];
    if (sized(S.art)) rows.push(editRow('ob',S.art==='f'?'Art':'Größe',nm('ob')));
    rows.push(editRow('fl','Wie voll ist es?',nm('fl')));
    if (flat()) rows.push(editRow('st','Stockwerk',floorText('von','vl')));
    const selected=[...ex(),...ph()];
    rows.push(editRow('it','Extras',selected.map(k=>(S.it[k]>1?S.it[k]+' × ':'')+(has(X,k)?X[k][0]:esc(k))).join(', ')||'Keine'));
    rows.push(editRow('dat','Wunschtermin',dateText(S.dat)));
    return rows.join('');
  }

  const planTitle = () => single() ? 'Mein Abholplan' : 'Mein Räumungsplan';
  function plan() {
    const fixed=S.dat && S.dat!=='x';
    const tasks=single() ? [
      [7,'Fotos schicken und Festpreis klären'],
      [1,'Möbel leer räumen und Weg freihalten'],
      [0,'Tag der Abholung']
    ] : [
      [28,'Fotos schicken und Festpreis klären'],
      [14,'Aussortieren, was bleiben soll'],
      [7,'Zugang und Schlüsselübergabe klären'],
      [1,'Zugänge freihalten und wichtige Dinge beiseitelegen'],
      [0,'Tag der Entrümpelung']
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
    const count=(n,k) => (n>1?n+' × ':'')+(has(X,k)?X[k][0]:esc(k));
    // Whatever the shown price does not cover gets its own line, also when the plan is shared or printed.
    const extra=open() ? '' : (single() ? others().map(k=>count(S.mo[k],k)) : ph().map(k=>count(S.it[k],k))).join(', ');
    const summary=(single() ? [
      'Abholung einzelner Möbel',
      extra ? known().map(k=>count(S.mo[k],k)).join(', ') : pieceList(),
      ad('a'),
      floorText('von','vl'),
      dateText(S.dat)
    ] : [
      'Entrümpelung',
      ad('a'),
      `${nm('ob')}, ${nm('fl').toLowerCase()}`,
      flat()?floorText('von','vl'):'',
      (extra ? ex() : [...ex(),...ph()]).map(k=>count(S.it[k],k)).join(', '),
      dateText(S.dat)
    ]).concat(extra ? 'Noch nicht im Richtpreis: '+extra : '').filter(Boolean);
    return `<details class="plan"><summary>${planTitle()}</summary><div class="plan-body">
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
      ${open()?'':'<p class="tax">inklusive MwSt., unverbindlich</p>'}
      <p class="price-context">${far()?'Ihr Ort liegt weiter weg von Stuttgart. Den Preis klären wir persönlich.':open()?'Das ist jedes Mal anders. Deshalb schauen wir es uns erst an.':single()?'Der obere Preis gilt bei schweren Stücken und vielen Treppen.':'Der untere Preis gilt bei wenig Inhalt und kurzen Wegen.'} Festpreis nach Fotos oder Besichtigung.</p>
    </div>
    <section class="result-block">
      <div class="block-heading"><h2 class="included-heading">Drin im Preis</h2></div>
      ${includedList()}
      <div class="base-amount">${single() && !open() ? singleAmounts() : amountRow(single()?'Preis':'Grundpreis',currentPrice(true))}</div>
      ${single()?'<p class="outside-price">Sondermüll ist nicht enthalten.</p>':''}
    </section>
    ${single() ? (others().length && known().length && !far() ? `<section class="result-block">
      <div class="block-heading"><h2>Noch nicht im Richtpreis</h2></div>
      ${others().map(k=>amountRow((S.mo[k]>1?S.mo[k]+' × ':'')+esc(k),'nach Fotos')).join('')}
    </section>` : '') : `<section class="result-block">
      <div class="block-heading"><h2>Kommt dazu</h2><button class="text-button" type="button" data-edit="it">Extras ändern</button></div>
      ${extrasBreakdown()}
    </section>`}
    <section class="result-block">
      <h2>Ihre Angaben</h2>
      <div class="edit-list">${answerRows()}</div>
    </section>
    <button type="button" class="main-button result-action" id="request">Fotos schicken, Festpreis bekommen${arrow()}</button>
    ${plan()}
    <p class="draft-note">Entwurf mit Beispielpreisen</p>
    <button type="button" class="text-button start-over" id="restart">Neu beginnen</button>`;
  }

  function requestPage() {
    return `${stepTitle()}
      ${LIVE?'':'<p class="step-note"><strong>Unsere Seite ist noch im Aufbau.</strong> Anfragen werden noch nicht verschickt.</p>'}
      <form id="request-form">
        <div class="request-summary">
          <span><small>Wunschtermin</small><strong>${S.dat?dateText(S.dat):'Noch offen'}</strong></span>
          <button type="button" class="text-button" data-request-date>Termin ändern</button>
        </div>
        ${directRequest && ready() ? `<p class="hint" style="margin:0 0 16px">Ihre Angaben aus dem Preisrechner schicken wir mit (${esc(placeName(S.a))}).</p>` : ''}
        <label class="field">Name<input type="text" id="contact-name" name="name" autocomplete="name" required maxlength="100" value="${esc(contact.name)}"></label>
        <label class="field">Telefon oder E-Mail<input type="text" id="contact-reach" name="kontakt" autocomplete="off" required maxlength="150" value="${esc(contact.reach)}"></label>
        <h2 class="subheading">Wie möchten Sie uns alles zeigen?</h2>
        <div class="modes" role="group" aria-label="Art der Besichtigung">
          ${[['Fotos','camera'],['Videoanruf','video'],['Besichtigung','home']].map(([n,p])=>`<button type="button" class="mode-btn" data-mode="${n}" ${pressed(contact.mode===n)}>${icon(p)}<span>${n}</span></button>`).join('')}
        </div>
        <div id="photo-fields"${contact.mode==='Fotos'?'':' hidden'}>
          <input type="file" id="photos" class="photo-input" accept="image/*" multiple aria-describedby="photo-count">
          <label class="photo-button" for="photos">${icon('camera')}<span>Fotos auswählen<small id="photo-count" role="status">${photoText()}</small></span></label>
        </div>
        <label class="quote-check"><input type="checkbox" id="contact-quote" name="kostenvoranschlag"${contact.quote?' checked':''}><span>Ich brauche einen schriftlichen Kostenvoranschlag<small>Zum Beispiel für Erben, Betreuung oder Sozialamt</small></span></label>
        <label class="field">Möchten Sie uns noch etwas sagen? <em>(optional)</em>
          <textarea id="contact-notes" maxlength="1500" placeholder="z. B. enge Treppe, Schlüssel beim Nachbarn">${esc(contact.notes)}</textarea>
        </label>
        <p class="privacy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></svg><span>Ihre Anfrage geht nur an uns, nicht an andere Firmen.</span></p>
        <input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
        <p class="send-error" id="send-error" role="alert" hidden></p>
        <button type="submit" class="main-button full" id="send">Anfrage abschicken${arrow()}</button>
      </form>`;
  }

  const photoText = () => {
    const n=photoFiles.length;
    return n ? (n===1?'1 Foto ausgewählt':n+' Fotos ausgewählt') : LIVE ? 'Optional, bis zu 12' : 'Optional, mehrere möglich';
  };
  // Smaller copy of a photo. Place and camera data of the original are not sent.
  async function smallPhoto(file) {
    const image=await createImageBitmap(file,{imageOrientation:'from-image'});
    const k=Math.min(1,1600/Math.max(image.width,image.height));
    const c=document.createElement('canvas');
    c.width=Math.round(image.width*k);
    c.height=Math.round(image.height*k);
    c.getContext('2d').drawImage(image,0,0,c.width,c.height);
    return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('Foto')),'image/jpeg',.78));
  }
  function requestRows() {
    const box=document.createElement('div');
    box.innerHTML=answerRows();
    const names={'Was soll weg?':'Objekt','Wie voll ist es?':'Füllstand'};
    return Array.from(box.children,row=>{
      const small=row.querySelector('small'), label=small.textContent;
      small.remove();
      return [names[label]||label,row.querySelector('span').textContent.trim()];
    });
  }
  async function sendRequest(form) {
    const button=$('send'), error=$('send-error');
    button.disabled=true;
    error.hidden=true;
    try {
      const body=new FormData();
      body.set('website',form.elements.website.value);
      body.set('daten',JSON.stringify({
        name:contact.name.trim(),reach:contact.reach.trim(),mode:contact.mode,quote:contact.quote,notes:contact.notes,
        service:single()?'Abholung einzelner Möbel':'Entrümpelung',date:S.dat==='x'?'':S.dat||'',price:ready()?currentPrice():'',rows:ready()?requestRows():[]
      }));
      if (contact.mode==='Fotos') for (const file of photoFiles) {
        try {body.append('foto',await smallPhoto(file),'foto.jpg');} catch (_) {}
      }
      const answer=await fetch('/api/anfrage',{method:'POST',body});
      if (!answer.ok) throw new Error((await answer.json().catch(()=>({}))).error||'');
      photoFiles=[];
      navigate('done');
    } catch (e) {
      error.textContent=(e.message && !/fetch/i.test(e.message) ? e.message+' ' : '')+'Ihre Anfrage wurde nicht verschickt. Bitte versuchen Sie es noch einmal.';
      error.hidden=false;
      button.disabled=false;
    }
  }

  async function sharePlan() {
    const plan=view.querySelector('.plan-body');
    const text=[planTitle(),plan.querySelector('p').innerText,'',
      open()?`Preis: ${open()}`:`Richtpreis: ${currentPrice()}, inklusive MwSt., unverbindlich`,'',
      ...Array.from(plan.querySelectorAll('.todo label'),l => `${l.querySelector('input').checked?'✓':'○'} ${l.querySelector('time').textContent}: ${l.querySelector('time').nextSibling.textContent}`)
    ].join('\n');
    const status=$('plan-status');
    try {
      if (navigator.share) {
        await navigator.share({title:planTitle(),text});
        return;
      }
      await navigator.clipboard.writeText(text);
      status.textContent='Der Plan ist kopiert. Sie können ihn jetzt überall einfügen.';
    } catch (e) {
      if (e.name!=='AbortError') status.textContent='Teilen hat nicht geklappt. Bitte nutzen Sie „Drucken“.';
    }
  }

  function confirmationPage() {
    if (LIVE) return `<div class="confirm">${icon('home')}${stepTitle()}
      <p>Vielen Dank! Wir sehen uns alles an und melden uns mit einem Festpreis bei Ihnen. Ein Termin ist noch nicht vereinbart.</p>
      <button class="main-button" type="button" id="restart">Zur Startseite${arrow()}</button>
    </div>`;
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
    $('running').innerHTML=showPrice ? `<small>${priceLabel()}</small>${currentPrice()}` : '';
  }

  function render(options={}) {
    const focus=options.focus!==false;
    const animate=options.animate!==false;
    const wasHome=previousAt==='art';
    const isHome=at==='art';
    const oldHeight=$('scene').getBoundingClientRect().height;
    document.body.classList.toggle('working',!isHome);
    document.body.classList.toggle('result',at==='pr');
    document.body.classList.toggle('floors',at==='st');
    document.body.classList.toggle('requesting',at==='req'||at==='done');
    updateIntro();
    fitScene();
    updateScene();
    updateTower();
    updateTop();
    view.className=at==='it'||at==='mo'?'wide':'';
    if (isHome) {
      view.innerHTML='';
    } else {
      let html='';
      if (at==='pr') html=resultPage();
      else if (at==='req') html=requestPage();
      else if (at==='done') html=confirmationPage();
      else {
        html=stepTitle();
        if (at==='a') html+=placeTemplate(at);
        else if (at==='mo') html+=piecesPage();
        else if (at==='st') html+=floorPage();
        else if (at==='it') html+=extrasPage();
        else if (at==='dat') html+=calendarPage();
        else html+=choices(at);
      }
      view.innerHTML=html;
      if (at==='a') bindPlace(at);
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
    S={...saved,it:Object.assign(Object.create(null),saved.it),mo:Object.assign(Object.create(null),saved.mo)};
  }

  // Answers survive a reload in this tab. Name, phone, notes and the quote wish are never stored.
  const STORE='daheim-4';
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
    if (k==='mo') return !!pieceList();
    if (k==='a') return !!S.a;
    if (k==='ob') return !!S.ob;
    if (k==='fl') return S.fl!=='';
    if (k==='dat') return !!S.dat;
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

  function updatePiece(name) {
    if (!has(X,name)) return;
    if (S.it[name]) delete S.it[name];
    else S.it[name]=1;
    refreshKeepingFocus(el=>el.dataset.piece===name);
  }

  function updateSingle(name,by) {
    const n=Math.min(20,Math.max(0,(S.mo[name]||0)+by));
    if (n) S.mo[name]=n;
    else delete S.mo[name];
    return n;
  }

  // The step stays in the history with its pieces, so "Zurück" shows them again.
  function switchToRoom() {
    const here=snapshot();
    S.art='z';
    S.ob='z';
    navigate(way().slice(0,-1).find(k=>!validStep(k)||!completed.has(k))||'pr',editTarget);
    trail[index-1]=here;
    save();
  }

  $('services').addEventListener('click',e=>{
    if (at!=='art') return;
    const b=e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.service) {
      S.art=b.dataset.service;
      if (!sized(S.art)) S.ob=S.art;
      else if (S.ob[0]!==S.art) S.ob='';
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
      photoFiles=[...t.files].slice(0,12);
      $('photo-count').textContent=photoText();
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
      S[at]=at==='fl'?Number(v):v;
      next();
      return;
    }
    if (d.floor!==undefined) {
      S.von=Number(d.floor);
      view.querySelectorAll('[data-floor]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      updateTower();
      updateTop();
      return;
    }
    if (d.lift!==undefined) {
      S.vl=d.lift;
      S.va=d.lift==='yes';
      view.querySelectorAll('[data-lift]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      updateTower();
      updateTop();
      return;
    }
    if (d.piece!==undefined) {
      updatePiece(d.piece);
      return;
    }
    if (d.mo!==undefined) {
      const left=updateSingle(d.mo,Number(d.by||1));
      refreshKeepingFocus(el=>el.dataset.mo===d.mo && el.dataset.by===(left?d.by:undefined));
      return;
    }
    if (b.id==='as-room') {
      switchToRoom();
      return;
    }
    if (d.remove!==undefined) {
      delete (at==='mo'?S.mo:S.it)[d.remove];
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
      photoFiles=[];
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
      if (at==='mo') {
        updateSingle([...Object.keys(M),...others()].find(x=>x.toLowerCase()===n.toLowerCase())||n,1);
        otherText='';
        refreshKeepingFocus('#other-item');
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
      if (LIVE) sendRequest(form);
      else navigate('done');
    }
  });

  document.querySelectorAll('.compare input').forEach(r=>r.addEventListener('input',()=>r.parentNode.style.setProperty('--cut',r.value+'%')));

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
