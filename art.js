// art.js - Rana's pixel art. Everything is drawn with filled rectangles on a 48x54 canvas.
(function (root) {
  const P = {
    skin:'#c68a64', skinD:'#a56f4d', blush:'#b8745a', lip:'#9c3b3b', mouth:'#4a1717', brow:'#3a2a24', eye:'#1c1412',
    frame:'#59646e', lens:'#d6eaf2', tie:'#e8603c', hair:'#1d1618', hairL:'#3b2d33', scarfW:'#e9e6f2', scarfDot:'#4d4f93', scarfD:'#bdb8d6',
    grey:'#8e9094', greyD:'#6f7175', greyL:'#a6a8ab', brown:'#5a3330', brownD:'#43241f', brownL:'#6e4540', button:'#2b1a17',
    jeans:'#7d8187', jeansD:'#62666b', shoe:'#efefef', shoeD:'#b9b9b9', white:'#fff'
  };
  const R = (g,x,y,w,h,c) => { g.fillStyle = c; g.fillRect(x,y,w,h); };

  // Outfit table: top = shirt, outer = jacket/sleeves, legs, long = robe (hides legs)
  const OUTFITS = {
    usual:  { top:P.grey,  outer:P.brown,  outerD:P.brownD, outerL:P.brownL, legs:P.jeans, legsD:P.jeansD, shoes:P.shoe },
    hoodie: { top:'#3b4a63', outer:'#3b4a63', outerD:'#2c384c', outerL:'#4b5d7a', legs:'#2e2e36', legsD:'#202026', shoes:P.shoe },
    suit:   { top:'#fafafa', outer:'#25252d', outerD:'#17171d', outerL:'#3a3a46', legs:'#25252d', legsD:'#17171d', shoes:'#111' },
    gym:    { top:'#f0f0f4', outer:'#f0f0f4', outerD:'#c9c9d2', outerL:'#ffffff', legs:'#2b3a67', legsD:'#1f2b4f', shoes:'#e8e8e8', bare:true, tank:true, shorts:true },
    pajamas:{ top:'#a9d2f0', outer:'#a9d2f0', outerD:'#86b6d8', outerL:'#c6e3f8', legs:'#a9d2f0', legsD:'#86b6d8', shoes:'#e8e8e8', dots:true },
    galabeya:{ top:'#f1ead8', outer:'#f1ead8', outerD:'#d6cdb4', outerL:'#fff8e6', legs:'#f1ead8', legsD:'#d6cdb4', shoes:'#8a5a3a', long:true },
    jersey: { top:'#cc2233', outer:'#cc2233', outerD:'#9d1a28', outerL:'#e63a4a', legs:'#ffffff', legsD:'#d8d8d8', shoes:'#fff', shortSleeve:true, shorts:true, sock:'#cc2233' },
    winter: { top:'#6b7f8c', outer:'#2f4a3a', outerD:'#213628', outerL:'#3f6049', legs:'#3a3a44', legsD:'#2a2a32', shoes:'#4a3526', longCoat:true },
    rain:   { top:'#f2c230', outer:'#f2c230', outerD:'#c99a18', outerL:'#ffd95c', legs:'#4a4f58', legsD:'#363a41', shoes:'#2f8f4e', hood:true, boots:true },
    beach:  { top:'#f4f4f4', outer:'#2fa7a0', outerD:'#1f7e79', outerL:'#4cc6bf', legs:'#ff8a2b', legsD:'#d96f17', shoes:'#e7c36a', shortSleeve:true, shorts:true, flip:true }
  };
  const OUTFIT_NAMES = Object.keys(OUTFITS);

  function legs(g,o,pose) {
    const d = pose.legs|0, lx = d===1?15:16, rx = d===2?26:25, lh = d===1?9:10, rh = d===2?9:10, y = 42;
    if (o.long) {
      R(g,14,41,20,10,o.top); R(g,14,41,2,10,o.outerD); R(g,32,41,2,10,o.outerD); R(g,23,41,2,10,o.outerD);
      R(g,16,52,6,2,o.shoes); R(g,26,52,6,2,o.shoes); return;
    }
    const leg = (x,h) => {
      if (o.shorts) { R(g,x,y,8,h,P.skin); R(g,x,y+h-2,8,2,P.skinD); R(g,x-1,y,10,5,o.legs); R(g,x-1,y+4,10,1,o.legsD);
        if (o.sock) { R(g,x,y+h-4,8,3,o.sock); R(g,x,y+h-6,8,1,P.white); } }
      else { R(g,x,y,8,h,o.legs); R(g,x,y,2,h,o.legsD); }
      if (o.dots) R(g,x+3,y+3+(x>20?2:0),1,1,P.white);
      if (o.boots) { R(g,x,y+h-4,8,4,o.shoes); R(g,x,y+h-4,8,1,'#58c27a'); }
      if (o.flip) { R(g,x-1,y+h,9,2,P.skin); R(g,x-1,y+h+1,9,1,o.shoes); }
      else { const sc = o.boots ? o.shoes : o.shoes; R(g,x-1,y+h,9,2,sc); R(g,x-1,y+h+1,9,1,o.boots?'#1f6b38':P.shoeD); }
    };
    leg(lx,lh); leg(rx,rh);
  }

  function torso(g,name,o) {
    if (o.tank) {                                   // tank top: bare shoulders and arms
      R(g,13,28,22,4,P.skin); R(g,16,31,16,12,o.outer); R(g,16,28,3,4,o.outer); R(g,29,28,3,4,o.outer);
      R(g,16,31,1,12,o.outerD); R(g,31,31,1,12,o.outerD); R(g,22,35,4,2,'#d62f3a'); return;
    }
    R(g,13,28,22,15,o.outer); R(g,13,28,22,2,o.outerL); R(g,13,28,2,15,o.outerD); R(g,33,28,2,15,o.outerD);
    if (o.longCoat) { R(g,13,42,22,8,o.outer); R(g,13,42,2,8,o.outerD); R(g,33,42,2,8,o.outerD); R(g,23,42,2,8,o.outerD); }
    if (name==='usual') {
      R(g,20,29,8,14,o.top); R(g,20,29,1,14,P.greyD); R(g,27,29,1,14,P.greyD);
      R(g,16,31,4,1,o.outerD); R(g,28,31,4,1,o.outerD); [33,37,41].forEach(y => R(g,29,y,2,2,P.button)); R(g,15,38,5,4,o.outerD);
    } else if (name==='hoodie') {
      R(g,15,28,18,3,'#4b5d7a'); R(g,22,31,1,7,P.white); R(g,26,31,1,7,P.white); R(g,18,37,12,5,o.outerD); R(g,27,33,3,2,'#e9b44c');
    } else if (name==='suit') {
      R(g,20,29,8,13,o.top); R(g,19,29,2,10,o.outerL); R(g,27,29,2,10,o.outerL); R(g,22,29,4,2,'#d62f3a'); R(g,23,31,2,10,'#d62f3a');
      R(g,21,40,2,2,'#e9b44c'); R(g,25,40,2,2,'#e9b44c'); R(g,16,36,4,1,o.outerL); R(g,28,36,4,1,o.outerL);
    } else if (name==='jersey') {
      R(g,21,28,6,2,o.outerD); R(g,20,33,2,8,P.white); R(g,19,34,1,1,P.white); R(g,25,33,5,8,P.white); R(g,26,34,3,6,o.outer);
      R(g,13,28,22,1,P.white); R(g,13,41,22,2,P.white);
    } else if (name==='winter') {
      R(g,16,28,16,3,'#c0392b'); R(g,26,31,5,10,'#c0392b'); R(g,26,31,1,10,'#962d22'); R(g,26,40,5,1,'#962d22');
      [33,37,41,45].forEach(y => R(g,22,y,2,2,'#e9d6a2'));
    } else if (name==='rain') {
      R(g,22,29,4,14,o.outerD); [32,36,40].forEach(y => R(g,23,y,2,2,'#555')); R(g,15,38,6,4,o.outerD); R(g,28,38,6,4,o.outerD);
      R(g,15,38,6,1,o.outerL); R(g,28,38,6,1,o.outerL);
    } else if (name==='beach') {
      R(g,20,29,8,14,o.top); R(g,20,29,1,14,'#cfcfcf'); R(g,27,29,1,14,'#cfcfcf');
      [[15,33,'#ff7aa8'],[17,38,'#fff'],[31,32,'#ff7aa8'],[33,37,'#ffd95c'],[14,40,'#ffd95c'],[30,40,'#fff'],[16,30,'#fff'],[32,29,'#ff7aa8']]
        .forEach(([x,y,c]) => R(g,x,y,2,2,c));
    } else if (name==='galabeya') {
      R(g,22,29,4,8,o.outerD); R(g,24,29,1,8,o.top); [31,34].forEach(y => R(g,23,y,1,1,'#8a5a3a'));
    } else if (name==='pajamas') {
      [[17,32],[28,35],[20,39],[30,31],[16,40],[25,30]].forEach(([x,y]) => R(g,x,y,1,1,P.white)); R(g,22,29,4,14,o.outerD); R(g,23,29,1,14,o.outerL);
    }
  }

  function arms(g,o,pose) {
    const a = pose.arms||'down';
    const sl = (x,y,w,h) => {
      if (o.bare) { R(g,x,y,w,Math.min(h,2),o.outer); if (h>2) R(g,x,y+2,w,h-2,P.skin); if (h>2) R(g,x,y+h-1,w,1,P.skinD); }
      else if (o.shortSleeve) { R(g,x,y,w,Math.min(h,5),o.outer); if (h>5) R(g,x,y+5,w,h-5,P.skin); }
      else { R(g,x,y,w,h,o.outer); R(g,x,y,1,h,o.outerD); } };
    const hand = (x,y) => { R(g,x,y,4,4,P.skin); R(g,x,y+3,4,1,P.skinD); };
    const t = pose.t|0;
    if (a==='shrug') { sl(7,31,7,4); sl(3,28,5,4); hand(0,25); sl(34,31,7,4); sl(40,28,5,4); hand(44,25); }
    else if (a==='up') { sl(8,26,5,12); hand(7,22); sl(35,26,5,12); hand(36,22); }
    else if (a==='wave') { sl(8,29,5,13); hand(8,42); sl(35,24,5,10); hand(36,20); R(g,41,19,1,2,P.skinD); R(g,43,17,1,3,P.skinD); }
    else if (a==='mug') {
      sl(8,29,5,13); hand(8,42); sl(30,32,10,5); hand(28,32);
      R(g,26,29,6,6,'#e8e1d0'); R(g,26,29,6,1,'#fff'); R(g,32,31,2,3,'#e8e1d0'); R(g,27,30,4,1,'#6b3f26');
      R(g,28,24+t,1,3,'#ffffffaa'); R(g,30,22+t,1,3,'#ffffff88');
    } else if (a==='umbrella') {
      sl(8,29,5,13); hand(8,42); sl(35,28,5,6); hand(38,30);
      R(g,41,7,1,25,'#4a4a52'); R(g,40,1,3,1,'#4a4a52');
      for (let i=0;i<32;i+=1) { const x=16+i, e=Math.abs(i-16); R(g,x,1+(e>11?2:e>6?1:0),1,6-(e>11?2:e>6?1:0),(Math.floor(i/6)%2)?'#fff':'#d62f3a'); }
      R(g,16,7,32,1,'#8a1f27');
    } else if (a==='phone') {
      sl(8,29,5,9); sl(35,29,5,9); R(g,19,32,10,12,'#1d1d24'); R(g,20,33,8,10,'#69e0ff'); R(g,21,34+t,6,1,'#fff'); R(g,21,38-t,4,1,'#c8f6ff');
      hand(13,37); hand(31,37);
    } else if (a==='type') {
      sl(8,29,5,8); sl(35,29,5,8); R(g,13,38,22,9,'#aeb2b8'); R(g,13,38,22,1,'#d4d7db'); R(g,22,41,4,3,'#eee'); R(g,13,46,22,1,'#7c8086');
      hand(12,35+t); hand(32,36-t);
    } else {
      const sw = pose.legs===1?1:0, sw2 = pose.legs===2?1:0;
      sl(8,29+sw,5,13); hand(8,42+sw); sl(35,29+sw2,5,13); hand(35,42+sw2);
    }
  }

  function head(g,o,name,pose) {
    const H = P.hair, HL = P.hairL;
    // neck
    R(g,21,25,6,4,P.skin); R(g,21,25,6,1,P.skinD);
    // short straight dark hair (chin length, straight fringe)
    R(g,18,5,12,1,H); R(g,16,6,16,2,H); R(g,15,8,18,3,H);
    R(g,15,11,3,6,H); R(g,30,11,3,6,H);            // hair pulled back above the ears
    R(g,16,17,2,3,P.skin); R(g,30,17,2,3,P.skin); R(g,16,19,2,1,P.skinD); R(g,30,19,2,1,P.skinD); // ears
    R(g,20,6,6,1,HL); R(g,17,8,2,1,HL); R(g,26,8,2,1,HL); R(g,16,12,1,3,HL);
    R(g,18,11,12,2,H);                              // fringe
    R(g,18,13,2,1,H); R(g,28,13,2,1,H);
    if (name==='pajamas') {                         // nightcap with pompom
      R(g,16,3,16,4,'#86b6d8'); R(g,19,1,10,2,'#86b6d8'); R(g,28,-1,4,4,P.white); R(g,22,4,1,1,P.white); R(g,26,5,1,1,P.white);
    }
    // face
    R(g,18,13,12,12,P.skin); R(g,19,25,10,1,P.skinD); R(g,18,24,12,1,P.skin);
    R(g,18,13,2,1,H); R(g,28,13,2,1,H);
    R(g,18,19,2,2,P.blush); R(g,28,19,2,2,P.blush);
    R(g,19,14,4,1,P.brow); R(g,25,14,4,1,P.brow);
    // glasses
    R(g,18,14,6,5,P.frame); R(g,25,14,6,5,P.frame); R(g,24,15,1,1,P.frame);
    R(g,19,15,4,3,P.lens); R(g,26,15,4,3,P.lens);
    R(g,17,15,1,1,P.frame); R(g,31,15,1,1,P.frame);
    if (pose.blink) { R(g,20,17,2,1,P.eye); R(g,27,17,2,1,P.eye); }
    else { R(g,21,16,2,2,P.eye); R(g,28,16,2,2,P.eye); R(g,21,16,1,1,P.white); R(g,28,16,1,1,P.white); }
    R(g,23,19,2,2,P.skinD);                         // nose
    if (pose.talk) { R(g,22,22,4,3,P.mouth); R(g,22,22,4,1,P.lip); R(g,23,24,2,1,'#b25a5a'); }
    else { R(g,22,22,4,1,P.lip); R(g,21,21,1,1,P.lip); R(g,26,21,1,1,P.lip); }
    if (pose.sweat) { R(g,33,12,2,3,'#7fd0ff'); R(g,13,16,2,3,'#7fd0ff'); }
    // two medium high ponytails, tied at the top corners of the head
    R(g,13,7,3,3,H); R(g,32,7,3,3,H);                               // hair pulled up to the ties
    R(g,11,4,5,4,P.tie); R(g,11,4,5,1,'#ff8a5c'); R(g,11,7,5,1,'#b94423');
    R(g,32,4,5,4,P.tie); R(g,32,4,5,1,'#ff8a5c'); R(g,32,7,5,1,'#b94423');
    R(g,10,8,6,6,H); R(g,10,14,5,6,H); R(g,11,20,4,4,H); R(g,12,24,2,1,H);   // left tail
    R(g,32,8,6,6,H); R(g,33,14,5,6,H); R(g,33,20,4,4,H); R(g,34,24,2,1,H);   // right tail
    R(g,11,9,1,10,HL); R(g,36,9,1,10,HL); R(g,10,12,1,6,'#0f0a0c'); R(g,37,12,1,6,'#0f0a0c');
    // outfit headwear / eyewear, drawn over the hair
    if (name==='gym') { R(g,15,10,18,2,'#d62f3a'); R(g,15,10,18,1,'#ff5b66'); }
    if (name==='winter') { R(g,15,3,18,7,'#c0392b'); R(g,15,9,18,2,'#8e2a20'); R(g,22,0,4,4,P.white); [17,21,25,29].forEach(x => R(g,x,5,1,3,'#962d22')); }
    if (name==='beach') { R(g,17,15,14,1,'#111'); R(g,18,15,6,4,'#111'); R(g,25,15,6,4,'#111'); R(g,19,16,2,1,'#5a5a6a'); R(g,26,16,2,1,'#5a5a6a'); }
    if (name==='rain') {                              // hood up, covers the ponytails
      R(g,14,2,20,6,o.outer); R(g,10,4,7,26,o.outer); R(g,31,4,7,26,o.outer); R(g,10,4,1,26,o.outerD); R(g,37,4,1,26,o.outerD);
      R(g,16,8,16,3,o.outer); R(g,16,10,16,1,o.outerD); R(g,14,2,20,1,o.outerL); R(g,21,29,2,2,'#555'); R(g,25,29,2,2,'#555');
    }
  }

  function knotScarf(g) {                         // grey scarf tied at the neck, tail hangs left of centre
    R(g,16,28,16,3,P.grey); R(g,16,28,16,1,P.greyL);
    R(g,17,30,5,4,P.greyD); R(g,18,31,3,2,P.grey);          // knot
    R(g,18,33,4,9,P.grey); R(g,18,33,1,9,P.greyD); R(g,21,33,1,9,P.greyD); R(g,18,41,4,1,P.greyD);
  }

  function drawPerson(g, look, outfit, pose) {
    pose = pose||{}; const name = OUTFITS[outfit]?outfit:'usual', o = OUTFITS[name];
    g.save(); g.translate(0, pose.bob?1:0);
    legs(g,o,pose); torso(g,name,o);
    if (name==='usual') knotScarf(g);
    arms(g,o,pose); head(g,o,name,pose);
    g.restore();
  }

  function renderPerson(look, outfit, pose, scale) {
    const c = document.createElement('canvas'); c.width = 48; c.height = 54;
    c.style.width = 48*(scale||2)+'px'; c.style.height = 54*(scale||2)+'px'; c.style.imageRendering = 'pixelated';
    const g = c.getContext('2d'); drawPerson(g, look, outfit, pose); return c;
  }

  // ---- her house: 60x56. s = {open, lit, smoke(0=none,1..3), roof, wall, plant, lights, flag, night, tw}
  function drawHouse(g, s) {
    g.clearRect(0,0,60,56);
    const roof = s.roof||'#b8432f', wall = s.wall||'#e9d9b8';
    const dk = c => c;                                    // roof shade lines are drawn in near-black alpha
    if (s.flag) { R(g,8,0,1,15,'#6b4423'); R(g,9,1,8,3,'#ce1126'); R(g,9,4,8,4,'#ffffff'); R(g,9,8,8,3,'#000000'); R(g,12,5,2,2,'#f2b705'); }
    R(g,44,6,7,14,'#8a4b3a'); R(g,44,9,7,1,'#6e3a2d'); R(g,44,13,7,1,'#6e3a2d'); R(g,43,5,9,2,'#5a2f25');   // chimney
    if (s.smoke) for (let i=0;i<4;i++) { const k=(s.smoke+i)%4; R(g,45+k+(i%2),3-i*3-(s.smoke%2),3+(i%2),2,i<2?'#e9e9ef':'#c9c9d3'); }
    R(g,6,28,48,26,wall); R(g,6,28,2,26,'rgba(0,0,0,.14)'); R(g,52,28,2,26,'rgba(0,0,0,.1)'); R(g,6,52,48,2,'rgba(0,0,0,.18)');
    for (let r=0;r<16;r++) { const w=8+r*3; R(g,30-w/2,10+r,w,1,roof); if (r%4===3) R(g,30-w/2,10+r,w,1,'rgba(0,0,0,.22)');
      if (r>2) for (let x=0;x<w;x+=6) R(g,30-w/2+x+(r%8<4?0:3),10+r,1,1,'rgba(0,0,0,.18)'); }
    R(g,2,26,56,2,'rgba(0,0,0,.35)'); R(g,2,25,56,1,roof);
    if (s.snow) { R(g,2,24,56,2,'#fff'); R(g,43,3,9,2,'#fff'); }
    // door
    if (s.open) { R(g,24,36,12,18,'#2a1c14'); R(g,24,36,12,18,'#3a2a1c'); R(g,25,40,10,14,'#ffcf7a'); R(g,24,36,3,18,'#7a4a2a'); }
    else { R(g,24,36,12,18,'#7a4a2a'); R(g,24,36,12,1,'#5a3519'); R(g,25,38,4,6,'#8f5a34'); R(g,31,38,4,6,'#8f5a34'); R(g,25,46,4,6,'#8f5a34'); R(g,31,46,4,6,'#8f5a34'); R(g,33,45,2,2,'#e9b44c'); }
    R(g,23,35,14,1,'#5a3519');
    // window
    R(g,40,35,12,11,'#5a3519'); R(g,41,36,10,9,s.lit?'#ffd86b':(s.night?'#33466b':'#8fc3e8')); R(g,45,36,2,9,'#5a3519'); R(g,41,40,10,1,'#5a3519');
    if (s.lit) R(g,41,36,10,2,'#fff2b0');
    R(g,39,46,14,2,'#7a4a2a'); if (s.snow) R(g,39,45,14,2,'#fff');
    // wooden sign
    R(g,9,46,13,2,'#6b4423'); R(g,9,44,13,7,'#b9854f'); R(g,9,44,13,1,'#d6a56b'); R(g,10,46,2,2,'#4a2f17'); R(g,13,46,2,1,'#4a2f17'); R(g,16,46,4,1,'#4a2f17'); R(g,13,48,6,1,'#4a2f17'); R(g,15,51,2,3,'#6b4423');
    // plant
    if (s.plant) { R(g,0,50,6,5,'#a8553a'); R(g,0,50,6,1,'#c36b4c'); R(g,1,44,2,7,'#3f9d4a'); R(g,3,42,2,8,'#58c26a'); R(g,0,46,2,3,'#58c26a'); R(g,4,46,2,3,'#3f9d4a'); }
    // string lights
    if (s.lights) { const cols=['#ff5b66','#ffd95c','#5bd0ff','#7dff8a']; for (let x=4;x<57;x+=5) { const on=((x/5|0)+(s.tw|0))%2===0 || !s.night;
      R(g,x,27,1,1,'#333'); R(g,x,28,2,2,on?cols[(x/5|0)%4]:'#555'); } }
    if (s.icicles) for (let x=4;x<56;x+=4) R(g,x,27,1,3+((x/4|0)%3),'#d9f1ff');
  }

  // ---- buddies: same 48x54 canvas as Rana, two walking frames, talking and blinking
  function personBuddy(g, c, pose) {
    const f = pose.frame|0, lx = f?15:16, rx = f?26:25, lh = f?9:10, rh = f?10:9;
    R(g,lx,42,8,lh,c.legs); R(g,rx,42,8,rh,c.legs); R(g,lx-1,42+lh,9,2,c.shoe); R(g,rx,42+rh,9,2,c.shoe);
    R(g,13,28,22,15,c.top); R(g,13,28,22,2,c.topL); R(g,13,28,2,15,c.topD); R(g,33,28,2,15,c.topD);
    if (c.stripe) { R(g,13,38,22,2,c.stripe); R(g,22,28,4,15,c.topD); }
    if (c.pocket) R(g,18,37,12,5,c.topD);
    const sw = f?1:0; R(g,8,29+sw,5,13,c.top); R(g,35,29+(1-sw),5,13,c.top); R(g,8,42+sw,4,4,c.skin); R(g,35,42+(1-sw),4,4,c.skin);
    R(g,21,25,6,4,c.skin);                                   // neck
    if (c.hair === 'long') { R(g,15,6,18,3,c.hairC); R(g,14,9,4,20,c.hairC); R(g,30,9,4,20,c.hairC); R(g,15,6,18,1,c.hairL); }
    R(g,18,12,12,13,c.skin); R(g,18,24,12,1,c.skinD);
    if (c.hair === 'long') { R(g,18,9,12,4,c.hairC); R(g,18,12,3,2,c.hairC); }
    if (c.hair === 'cap') { R(g,16,6,16,6,c.cap); R(g,16,5,16,1,c.capL); R(g,15,11,18,2,c.cap); R(g,18,13,14,1,c.capD); R(g,16,12,2,4,c.hairC); R(g,30,12,2,4,c.hairC); R(g,22,8,4,2,c.capL); }
    if (c.hair === 'helmet') { R(g,15,4,18,9,c.cap); R(g,15,4,18,1,c.capL); R(g,14,10,20,3,c.capD); R(g,17,8,14,1,c.stripe2); R(g,18,13,12,2,'#1b1b22'); R(g,16,12,2,6,c.cap); R(g,30,12,2,6,c.cap); }
    const ey = c.hair==='helmet' ? 17 : 16;
    if (pose.blink) { R(g,20,ey+1,2,1,'#1c1412'); R(g,27,ey+1,2,1,'#1c1412'); } else { R(g,20,ey,2,2,'#1c1412'); R(g,27,ey,2,2,'#1c1412'); }
    R(g,23,ey+3,2,2,c.skinD);
    if (pose.talk) { R(g,22,21,4,3,'#4a1717'); R(g,22,21,4,1,'#9c3b3b'); } else { R(g,22,22,4,1,'#9c3b3b'); }
    if (c.beard) { R(g,18,21,12,4,c.hairC); R(g,22,22,4,2,pose.talk?'#4a1717':c.skin); }
  }
  const BUDDIES = {
    cousin:   { skin:'#c98e68', skinD:'#a56f4d', hairC:'#2a1c14', hair:'cap', cap:'#d62f3a', capL:'#ff5b66', capD:'#a31f2a', top:'#4a4f5a', topL:'#5d6370', topD:'#363a43', pocket:true, legs:'#2f3a5a', shoe:'#f1f1f1', beard:true },
    partner:  { skin:'#d9a07a', skinD:'#b9805c', hairC:'#3a2418', hairL:'#5a3a28', hair:'long', top:'#9b7fd1', topL:'#b49be3', topD:'#7a5fb3', legs:'#2b2b36', shoe:'#f1f1f1' },
    delivery: { skin:'#c48a62', skinD:'#a06c48', hairC:'#2a1c14', hair:'helmet', cap:'#22252d', capL:'#3a3e49', capD:'#12141a', stripe2:'#ff8a1f', top:'#ff8a1f', topL:'#ffa84d', topD:'#d96f0a', stripe:'#e9f0a8', legs:'#2b2f3a', shoe:'#1b1b22' }
  };
  function drawBuddy(g, kind, pose) {
    pose = pose||{}; const f = pose.frame|0, talk = pose.talk, blink = pose.blink;
    if (BUDDIES[kind]) return personBuddy(g, BUDDIES[kind], pose);
    if (kind === 'cat') {
      R(g,4,30,3,14,'#e08a2e'); R(g,4,28,3,3,'#8a4a12'); R(g,6,40-f*2,3,4,'#e08a2e');            // tail
      R(g,9,36,25,11,'#e08a2e'); R(g,9,36,25,2,'#f2a84e'); [13,18,23,28].forEach(x => R(g,x,36,2,6,'#a85a14'));
      R(g,12,47,4,6+f,'#e08a2e'); R(g,18,47,4,6-f,'#c97620'); R(g,26,47,4,6-f,'#e08a2e'); R(g,31,47,4,6+f,'#c97620');
      R(g,30,28,13,12,'#e08a2e'); R(g,31,24,3,5,'#e08a2e'); R(g,39,24,3,5,'#e08a2e'); R(g,32,26,1,3,'#ffb0b0'); R(g,40,26,1,3,'#ffb0b0');
      R(g,32,29,2,2,'#a85a14'); R(g,38,29,2,2,'#a85a14');
      if (blink) { R(g,33,33,2,1,'#222'); R(g,38,33,2,1,'#222'); } else { R(g,33,32,2,2,'#2c8f4a'); R(g,38,32,2,2,'#2c8f4a'); R(g,34,32,1,2,'#111'); R(g,39,32,1,2,'#111'); }
      R(g,36,35,2,1,'#ff8aa0'); if (talk) R(g,35,37,4,3,'#7a2b2b'); else R(g,35,37,4,1,'#7a2b2b');
      R(g,43,34,3,1,'#fff'); R(g,43,36,3,1,'#fff');
    } else if (kind === 'dog') {
      R(g,3,32+f*2,4,6,'#c9a26b'); R(g,8,36,26,12,'#c9a26b'); R(g,8,36,26,2,'#dcb883'); R(g,14,40,10,6,'#e0c08d');
      R(g,10,48,4,5+f,'#c9a26b'); R(g,17,48,4,5-f,'#a98350'); R(g,26,48,4,5-f,'#c9a26b'); R(g,31,48,4,5+f,'#a98350');
      R(g,30,26,14,13,'#c9a26b'); R(g,40,32,7,6,'#e0c08d'); R(g,45,32,3,3,'#1b1b1b'); R(g,30,26,4,11,'#8a6a3e'); R(g,29,36,15,3,'#d62f3a'); R(g,36,39,2,2,'#e9b44c');
      if (blink) R(g,37,30,3,1,'#222'); else { R(g,37,29,3,3,'#222'); R(g,38,29,1,1,'#fff'); }
      if (talk) { R(g,40,38,6,3,'#7a2b2b'); R(g,41,40,3,2,'#ff8aa0'); }
    } else if (kind === 'pigeon') {
      R(g,6,40,10,4,'#6f737b'); R(g,13,34,19,12,'#8e929a'); R(g,13,34,19,2,'#a6aab2'); R(g,16,38,11,6,'#6f737b'); R(g,17,39,3,2,'#555a63');
      R(g,27,31,8,7,'#3fb28f'); R(g,28,32,3,2,'#a35fd1'); R(g,31,34,3,2,'#a35fd1'); R(g,29,29,8,7,'#8e929a'); R(g,36,32,4,2,'#e8a33c');
      if (blink) R(g,33,31,2,1,'#222'); else { R(g,33,30,2,2,'#ff9b2b'); R(g,34,30,1,1,'#111'); } if (talk) R(g,36,34,3,1,'#e8a33c');
      R(g,19+f*2,46,2,7,'#e07a8a'); R(g,25-f*2,46,2,7,'#e07a8a'); R(g,17+f*2,52,5,1,'#e07a8a'); R(g,23-f*2,52,5,1,'#e07a8a');
    } else if (kind === 'robot') {
      R(g,22,6,2,9,'#7c8696'); R(g,20,3,6,4,f?'#ff4b4b':'#ffb0b0');
      R(g,15,15,18,13,'#b7c2d0'); R(g,15,15,18,2,'#d4dce6'); R(g,15,26,18,2,'#8793a3'); R(g,17,19,14,6,'#1b2733');
      if (blink) { R(g,19,22,4,1,'#5df2ff'); R(g,26,22,4,1,'#5df2ff'); } else { R(g,19,20,4,4,'#5df2ff'); R(g,26,20,4,4,'#5df2ff'); R(g,20,20,1,1,'#fff'); R(g,27,20,1,1,'#fff'); }
      R(g,14,29,20,15,'#9aa6b5'); R(g,14,29,20,2,'#b7c2d0'); R(g,19,33,10,6,'#1b2733'); R(g,21,35,2,2,'#7dff8a'); R(g,25,35,2,2,f?'#ffd95c':'#ff7a7a');
      R(g,9,30+f,4,12,'#7c8696'); R(g,35,30+(1-f),4,12,'#7c8696'); R(g,9,42+f,4,3,'#d4dce6'); R(g,35,42+(1-f),4,3,'#d4dce6');
      R(g,16,44,6,8+f,'#7c8696'); R(g,26,44,6,8+(1-f),'#7c8696'); R(g,15,52+f,8,2,'#4a5361'); R(g,25,52+(1-f),8,2,'#4a5361');
      R(g,19,26,10,2,talk?'#5df2ff':'#2a3a4a');
    }
  }
  root.RanaArt = { P, OUTFITS, OUTFIT_NAMES, drawPerson, renderPerson, drawHouse, drawBuddy, BUDDY_KINDS: ['cousin','partner','delivery','cat','dog','pigeon','robot'] };
})(window);
