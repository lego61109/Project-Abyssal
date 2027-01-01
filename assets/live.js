// Moving version of the anchor banner. Draws at the screen's own resolution, up to 4K.
{
  const cv=document.getElementById('live'),c=cv.getContext('2d');
  const W=1500,H=845,CX=781,TAU=Math.PI*2;            // drawing space, same as the still picture
  const still=matchMedia('(prefers-reduced-motion: reduce)');

  // Anchor outline
  const anchor=new Path2D();
  anchor.addPath(new Path2D('M743 245a38 38 0 1 0 76 0a38 38 0 1 0-76 0zM762 245a19 19 0 1 1 38 0a19 19 0 1 1-38 0z'));
  const body=new Path2D(`M766 279L765 299H712a13.5 13.5 0 0 0 0 27H765L761 470L759 550C755 590 737 606 715 605C681 600 657 574 648 536L646 530L666 533L628 479L600 548L623 537C641 606 699 646 781 678
    C863 646 921 606 939 537L962 548L934 479L896 533L916 530L914 536C905 574 881 600 847 605C825 606 807 590 803 550L801 470L797 326H850a13.5 13.5 0 0 0 0-27H797L796 279Z`);
  anchor.addPath(body);

  // Water and light beams are soft: a small canvas behind, blurred by CSS, keeps it fast
  const water=document.getElementById('water');water.width=375;water.height=211;
  const w=water.getContext('2d');
  const beams=[[120,70,-60,.5],[430,60,-40,.35],[640,120,-15,1],[760,80,25,.8],[900,70,70,.45],[1150,60,90,.35],[1400,90,120,.5]];
  const drawWater=t=>{
    w.setTransform(.25,0,0,.25,0,0);
    w.globalCompositeOperation='source-over';
    const g=w.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#01012c');g.addColorStop(.55,'#00000f');g.addColorStop(1,'#020238');
    w.fillStyle=g;w.fillRect(0,0,W,H);
    w.globalCompositeOperation='lighter';
    beams.forEach(([x,wide,lean,power],i)=>{
      const a=power*(.62+.38*Math.sin(t*.45+i*1.9)),sway=Math.sin(t*.22+i*2.3)*38;
      for(let k=1;k<=6;k++){
        const s=wide*k/6;
        const b=w.createLinearGradient(0,0,0,H*1.05);
        b.addColorStop(0,`rgba(8,16,215,${a*.13})`);b.addColorStop(.5,`rgba(4,6,170,${a*.07})`);b.addColorStop(1,'rgba(0,0,120,0)');
        w.fillStyle=b;w.beginPath();
        w.moveTo(x-s,-5);w.lineTo(x+s,-5);w.lineTo(x+lean+sway+s*2.3,H);w.lineTo(x+lean+sway-s*2.3,H);w.fill();
      }
    });
  };

  // Bubbles and drifting specks: fixed seed, so every visit looks the same
  let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const bubbles=Array.from({length:26},()=>({x:rnd()*W,y:rnd(),r:2+rnd()**3*11,v:.022+rnd()*.035,p:rnd()*TAU}));
  const specks=Array.from({length:90},()=>({x:rnd()*W,y:rnd()*H,r:.6+rnd()*1.3,p:rnd()*TAU,d:4+rnd()*12}));

  const draw=t=>{
    const k=cv.width/W;
    drawWater(t);
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,cv.width,cv.height);
    c.setTransform(k,0,0,k,0,0);

    for(const s of specks){
      c.globalAlpha=.22+.2*Math.sin(t*.9+s.p);c.fillStyle='#4a62ff';
      c.beginPath();c.arc((s.x+t*s.d*.5)%W,s.y+Math.sin(t*.4+s.p)*s.d,s.r,0,TAU);c.fill();
    }
    c.globalAlpha=1;

    // Anchor: slow swing and bob, pulsing glow
    c.save();
    c.translate(CX,120+Math.sin(t*.7)*7);c.rotate(Math.sin(t*.5)*.045);c.translate(-CX,-120);
    const pulse=.5+.5*Math.sin(t*1.1);
    const halo=c.createRadialGradient(CX,490,20,CX,490,330);
    halo.addColorStop(0,`rgba(16,28,255,${.3+.16*pulse})`);halo.addColorStop(1,'rgba(0,0,255,0)');
    c.globalCompositeOperation='lighter';c.fillStyle=halo;c.fillRect(CX-340,150,680,680);
    c.lineJoin='round';
    for(let i=6;i;i--){c.strokeStyle=`rgba(10,20,255,${.03+.016*pulse})`;c.lineWidth=i*8;c.stroke(body);c.beginPath();c.arc(CX,245,28.5,0,TAU);c.lineWidth=19+i*8;c.stroke()}
    c.globalCompositeOperation='source-over';
    const metal=c.createLinearGradient(0,205,0,680);
    metal.addColorStop(0,'#0610d0');metal.addColorStop(.58,'#1428ff');metal.addColorStop(1,'#0712d8');
    c.fillStyle=metal;c.fill(anchor,'nonzero');
    // ripples of light sliding over the metal
    c.clip(anchor,'nonzero');c.globalCompositeOperation='lighter';
    for(let i=0;i<9;i++){
      const y=190+((i*62+t*26)%560);
      c.beginPath();
      for(let x=590;x<=972;x+=12){const q=y+Math.sin(x*.03+t*1.2+i)*13+Math.sin(x*.071-t*.8+i*2)*6;x===590?c.moveTo(x,q):c.lineTo(x,q)}
      c.strokeStyle=`rgba(70,110,255,${.2+.14*Math.sin(t+i*1.7)})`;c.lineWidth=9;c.stroke();
      c.strokeStyle='rgba(120,160,255,.2)';c.lineWidth=3;c.stroke();
    }
    c.restore();

    for(const b of bubbles){
      const y=H+30-((b.y+t*b.v)%1)*(H+60),x=b.x+Math.sin(t*1.3+b.p)*b.r*1.6;
      c.fillStyle='rgba(40,70,255,.14)';c.strokeStyle='rgba(96,130,255,.6)';c.lineWidth=1.3;
      c.beginPath();c.arc(x,y,b.r,0,TAU);c.fill();c.stroke();
      c.fillStyle='rgba(190,210,255,.75)';c.beginPath();c.arc(x-b.r*.35,y-b.r*.35,b.r*.17,0,TAU);c.fill();
    }
  };

  let seen=true,running=false;
  const START=6;
  const tick=ms=>{
    if(!seen||still.matches){running=false;return}
    draw(START+ms/1000);requestAnimationFrame(tick);
  };
  const go=()=>{if(!running&&seen&&!still.matches){running=true;requestAnimationFrame(tick)}};
  new ResizeObserver(()=>{
    const px=Math.min(3840,Math.round(cv.clientWidth*devicePixelRatio));
    if(!px)return;
    cv.width=px;cv.height=Math.round(px*H/W);draw(START+performance.now()/1000);
  }).observe(cv);
  new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;go()}).observe(cv);
  still.addEventListener('change',go);
}
