// The original film has a single flattened image. Keep the face intact.
(() => {
  const body = document.body;
  const film = document.querySelector('.film');
  const video = film.querySelector('video');
  const canvas = document.querySelector('.weather');
  const ctx = canvas.getContext('2d');
  const light = document.querySelector('.light');
  const toggle = document.querySelector('.motion');
  const desktop = matchMedia('(min-width:1025px) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  let paused = false, frame, last, width, height, x = 0, y = 0;
  let pointer, pending, waves = [];
  const random = Math.random;
  const tau = Math.PI*2;
  // Start from the existing poster. Navigation and history never wait for the MP4.
  const root = document.documentElement;
  const replay = document.querySelector('.replay');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let skipClick = false;
  function finishOpening() {
    root.classList.remove('opening');
  }
  replay.addEventListener('click', () => {
    if (reduced.matches) return;
    finishOpening();
    replay.blur();
    window.scrollTo({top:0,behavior:'instant'});
    pointer = pending = null;
    x = y = 0;
    waves.length = 0;
    nextDrip = 0;
    root.classList.add('opening');
  });
  document.querySelector('.route:last-child').addEventListener('animationend', e => {
    if (e.animationName === 'enter') finishOpening();
  });
  document.addEventListener('pointerdown', e => {
    skipClick = root.classList.contains('opening') && !e.target.closest('a,button');
    finishOpening();
  }, {passive:true, capture:true});
  document.addEventListener('keydown', finishOpening, {capture:true});
  document.addEventListener('focusin', finishOpening);
  document.addEventListener('scroll', () => {if (scrollY > 2) finishOpening()}, {passive:true});
  window.addEventListener('pageshow', e => {if (e.persisted) finishOpening()});
  function motionPreference() {
    replay.hidden = !desktop.matches;
    if (reduced.matches) finishOpening();
  }
  motionPreference();
  reduced.addEventListener('change', motionPreference);

  // Draw each small streak from a cached image. Its lower end is the bright,
  // moving head. The rest is motion blur, not a uniformly bright line.
  const streak = document.createElement('canvas');
  streak.width = 12;
  streak.height = 96;
  const brush = streak.getContext('2d');
  const tint = brush.createLinearGradient(0,0,0,96);
  tint.addColorStop(0,'#b9cecf00');
  tint.addColorStop(.75,'#c3d8df83');
  tint.addColorStop(.96,'#e5f1f6e6');
  tint.addColorStop(1,'#f6ffff');
  brush.fillStyle = tint;
  brush.beginPath();
  brush.moveTo(5.6,0);
  brush.lineTo(2,92);
  brush.quadraticCurveTo(6,100,10,92);
  brush.lineTo(6.4,0);
  brush.fill();

  const ledges = Array.from(document.querySelectorAll('.route'));
  let drops = [], nextDrip = 0;
  function newDrop(d, scatter) {
    const depth = random()**1.6;
    d.x = random()*(width+height*.08);
    d.y = scatter ? random()*height : -random()*65;
    d.vx = 0;
    d.speed = 340 + 930*depth + random()*90;
    d.len = d.speed*(.025+random()*.025);
    d.size = .94+depth*2.4;
    d.opacity = (.22+.22*depth)*(.52+random()*.48);
    return d;
  }

  function resize() {
    width=innerWidth;
    height=innerHeight;
    waves.length=0;
    pending=null;
    if (!desktop.matches) return;
    const scale=Math.min(1.5,devicePixelRatio);
    canvas.width=width*scale;
    canvas.height=height*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    drops=Array.from({length:Math.min(420,Math.round(width*height/4200))},
      ()=>newDrop({},true));
  }

  function streakAt(px,py,slant,len,size,alpha) {
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.transform(1,0,slant,1,px,py);
    ctx.drawImage(streak,-size/2,-len,size,len);
    ctx.restore();
  }

  function rainfall(t,dt,active) {
    const wind=-.052+.012*Math.sin(t*.00069)+x*.075;
    for (const d of drops) {
      if (active) {
        const dx=d.x-pointer.x, dy=d.y-pointer.y;
        const pressure=Math.max(0,1-(dx*dx+dy*dy)/23500);
        d.vx+=dx*pressure*dt*48;
      }
      d.vx*=Math.exp(-5*dt);
      const slant=wind+d.vx/d.speed;
      d.x+=slant*d.speed*dt;
      d.y+=d.speed*dt;
      if (d.y>height+d.len || d.x < -12) {
        newDrop(d,false);
        continue;
      }
      // Leave the natural motion in the portrait visible, especially at eye level.
      const edge=Math.min(1, Math.max(0,(Math.abs(d.x/width-.755)-.09)*8));
      const intensity=.08+.92*edge;
      streakAt(d.x,d.y,slant,d.len,d.size,d.opacity*intensity);
    }
  }

  // Keep the drop, its short ballistic splash and its ripples on one timeline.
  // A foreground drop lands exactly at the click, regardless of frame rate.
  function release(px,py,ledge=null) {
    const small=Boolean(ledge);
    const distance=Math.min(py+8,small?height*.57:410);
    const duration=Math.max(.105,Math.min(.36,distance/1170+.065));
    const beads=Array.from({length:small?4:10},(_,i)=>{
      const side=i%2===0?1:-1;
      const speed=(small?88:190)*(.48+random()*.66);
      const angle=.32+random()*.99;
      return {vx:side*speed*Math.cos(angle),vy:speed*Math.sin(angle),
        size:(small ? .9 :1.55)*(.52+random()*.62)};
    });
    if(waves.length>=7) waves.shift();
    waves.push({px,py,age:-duration,duration,distance,beads,ledge,scroll:scrollY});
  }

  function drawImpacts(dt) {
    ctx.save();
    ctx.lineCap='round';
    ctx.strokeStyle='#d4e6e9';
    ctx.fillStyle='#e2f1f3';
    waves=waves.filter(w=>{
      const {px,py,ledge,distance,duration}=w;
      if (ledge && Math.abs(scrollY-w.scroll)>1) return false;
      const lastAge=w.age;
      const age=w.age+=dt;
      const scale=ledge ? .42 :1;
      if (age<0) {
        const u=1+age/duration;
        const above=distance*(1-.48*u-.52*u*u);
        const slant=ledge?-.05:-.023;
        const cx=px-slant*above, cy=py-above;
        const tail=Math.min(distance-above+4, (ledge?33:64)*(.65+u*.55));
        streakAt(cx,cy,slant,tail,ledge?3.4:5,ledge ? .6 :.88);
        ctx.globalAlpha=ledge ? .58 :.9;
        ctx.beginPath();
        ctx.ellipse(cx,cy,2*scale,3.6*scale,-slant,0,tau);
        ctx.fill();
        return true;
      }
      if (lastAge<0 && !ledge) {
        for(const d of drops) {
          const dx=d.x-px,dy=d.y-py;
          d.vx+=dx*Math.max(0,1-(dx*dx+dy*dy)/29000)*3.8;
        }
      }
      const life=ledge ? .39 :.91;
      if (age>life) return false;
      // Reflected glint at contact, followed by the two spreading wave fronts.
      if(age<.13) {
        ctx.globalAlpha=(1-age/.13)*.7;
        ctx.beginPath();
        ctx.ellipse(px,py,(6+age*84)*scale,1.45*scale,0,0,tau);
        ctx.fill();
      }
      for (const delay of [0,.105]) {
        const u=(age-delay)/(life-.105);
        if (u<0 || u>1) continue;
        const radius=(3+(ledge?41:86)*(1-(1-u)**1.65))*scale;
        ctx.globalAlpha=(delay ? .33 :.64)*(1-u)**1.8;
        ctx.lineWidth=1.15-u*.6;
        ctx.beginPath();
        ctx.ellipse(px,py,radius,radius*(ledge ? .11 :.24),0,0,tau);
        ctx.stroke();
      }
      for (const b of w.beads) {
        const travel=age*880/(2*b.vy);
        if (travel>=1) continue;
        const dx=b.vx*age, dy=age*(440*age-b.vy);
        ctx.globalAlpha=.8*(1-travel**2);
        ctx.beginPath();
        ctx.ellipse(px+dx,py+dy,b.size*.72,b.size*1.23,
          Math.atan2(-b.vx,880*age-b.vy),0,tau);
        ctx.fill();
      }
      return true;
    });
    ctx.restore();
  }

  function draw(t) {
    const dt=Math.min(.045,(t-last)/1000);
    last=t;
    const active=!root.classList.contains('opening') && pointer && t-pointer.time<1100;
    const tx=active?pointer.x/width-.5:0, ty=active?pointer.y/height-.5:0;
    const follow=1-Math.exp(-dt*(active?5:1.6));
    x+=(tx-x)*follow;
    y+=(ty-y)*follow;
    film.style.transform='translate3d('+(-x*width*.022)+'px,'+(-y*height*.024)+'px,0)';
    light.style.transform='translate3d('+x*14+'%,'+y*12+'%,0)';
    ctx.clearRect(0,0,width,height);
    rainfall(t,dt,active);
    if (pending) {
      release(pending.x,pending.y);
      pending=null;
      nextDrip=t+1700;
    }
    if (!root.classList.contains('opening') && t>=nextDrip && ledges.length) {
      // Occasionally catch a drop on one of the three existing hairlines.
      const ledge=ledges[Math.floor(random()*ledges.length)];
      const rect=ledge.getBoundingClientRect();
      if (rect.top>100 && rect.top<height) {
        release(rect.left+rect.width*(.14+.72*random()),rect.top,ledge);
      }
      nextDrip=t+1450+random()*1680;
    }
    if (waves.length) drawImpacts(dt);
    frame=requestAnimationFrame(draw);
  }

  // The web edition is split at keyframes. Assemble the same MP4 bytes
  // before assigning a single source, so video.loop never switches players.
  let loading, filmUrl;
  function startFilm() {
    if (loading) return;
    if (filmUrl) {
      video.play().catch(() => film.classList.remove('played'));
      return;
    }
    const request = loading = new AbortController();
    const pieces = Array.from({length: 5}, (_, i) => 'assets/rain/rain-' + i + '.mp4');
    Promise.all(pieces.map(async path => {
      const response = await fetch(path, {signal: request.signal});
      if (!response.ok) throw new Error('Video unavailable');
      return response.arrayBuffer();
    })).then(buffers => {
      if (loading !== request || !desktop.matches) return;
      filmUrl = URL.createObjectURL(new Blob(buffers, {type: 'video/mp4'}));
      video.src = filmUrl;
      if (!paused && !document.hidden) return video.play();
    }).catch(() => {
      request.abort();
      if (loading === request) film.classList.remove('played');
    }).finally(() => {
      if (loading === request) loading = null;
    });
  }
  function releaseFilm() {
    loading?.abort();
    loading = null;
    if (!filmUrl) return;
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(filmUrl);
    filmUrl = null;
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame=null;
    toggle.hidden=replay.hidden=!desktop.matches;
    if (!desktop.matches) finishOpening();
    toggle.classList.toggle('off',paused);
    toggle.setAttribute('aria-label',paused?'继续动态背景':'暂停动态背景');
    toggle.title=toggle.getAttribute('aria-label');
    body.classList.toggle('resting',paused||!desktop.matches);
    body.classList.toggle('sleeping',document.hidden);
    if(!desktop.matches||document.hidden||paused) {
      video.pause();
      pending=null;
      waves.length=0;
      ctx.clearRect(0,0,width,height);
      if(!desktop.matches) {
        film.classList.remove('played');
        film.style.transform=light.style.transform='';
        canvas.width=0;
        releaseFilm()
      }
      return;
    }
    startFilm();
    if(!canvas.width || !drops.length) resize();
    last=performance.now();
    frame=requestAnimationFrame(draw);
  }
  video.addEventListener('playing',()=>film.classList.add('played'));
  video.addEventListener('error',()=>film.classList.remove('played'));
  toggle.addEventListener('click',()=>{paused=!paused;sync()});
  window.addEventListener('pointermove',e=>{
    if(frame && e.pointerType!=='touch')pointer={x:e.clientX,y:e.clientY,time:performance.now()};
  },{passive:true});
  window.addEventListener('click',e=>{
    if(skipClick) {skipClick=false;return}
    if(frame && !root.classList.contains("opening") && e.detail && !e.target.closest('a,button,.strip,.info,.summary,#works'))pending={x:e.clientX,y:e.clientY};
  });
  window.addEventListener('resize',resize);
  desktop.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  resize();
  sync();
})();
