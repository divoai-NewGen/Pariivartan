/* Single, bottom-right page curl of the actual outgoing account screen. */
"use strict";

export class AccountPageTurn {
  constructor(canvas) {
    this.canvas=canvas;
    this.host=canvas.parentElement;
    this.ctx=canvas.getContext('2d',{alpha:true});
    this.imageData=new Map();
    this.disposed=false;
    this.generation=0;
    this.fallbackNode=null;
    // Prepare only the local, already-authorized visual assets; nothing leaves
    // the browser. Form values are never uploaded or persisted.
    this.assetsReady=Promise.allSettled([...this.host.querySelectorAll('img')].map(async img=>{
      const url=img.currentSrc||img.src;
      if(new URL(url,window.location.href).origin!==window.location.origin)return;
      if(this.imageData.has(url))return;
      const blob=await fetch(url).then(r=>{if(!r.ok)throw Error('Image unavailable');return r.blob();});
      const data=await new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);
      });
      this.imageData.set(url,data);
    }));
  }

  clonePage(w,h) {
    const copy=this.host.cloneNode(true);
    const live=[this.host,...this.host.querySelectorAll('*')],clones=[copy,...copy.querySelectorAll('*')];
    // Retain the exact computed layout and typography rather than creating
    // an unrelated colored overlay. Fixed pixel values avoid viewport drift.
    const props=('display position top right bottom left inset z-index width height min-width min-height max-width max-height box-sizing aspect-ratio margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left background background-color background-image background-size background-position background-repeat color font-family font-size font-weight font-style font-stretch line-height letter-spacing text-align text-transform text-decoration-line text-decoration-style text-decoration-color text-decoration-thickness text-underline-offset white-space vertical-align overflow-wrap word-break opacity filter text-shadow box-shadow transform transform-origin overflow-x overflow-y clip-path visibility object-fit object-position grid-template-columns grid-template-rows grid-column-start grid-column-end grid-row-start grid-row-end align-items justify-items align-content justify-content align-self justify-self flex-grow flex-shrink flex-basis flex-direction flex-wrap gap row-gap column-gap border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style border-top-color border-right-color border-bottom-color border-left-color border-top-left-radius border-top-right-radius border-bottom-left-radius border-bottom-right-radius appearance isolation mix-blend-mode').split(' ');
    live.forEach((node,i)=>{
      const replacement=clones[i],style=getComputedStyle(node);
      if(!replacement)return;
      for(const prop of props)replacement.style.setProperty(prop,style.getPropertyValue(prop));
      replacement.style.setProperty('animation','none');replacement.style.setProperty('transition','none');
      replacement.style.setProperty('pointer-events','none');replacement.style.setProperty('caret-color','transparent');
      replacement.removeAttribute('id');
      if(node.tagName==='IMG'){
        const data=this.imageData.get(node.currentSrc||node.src);
        if(data)replacement.setAttribute('src',data);
        replacement.removeAttribute('srcset');replacement.removeAttribute('loading');
      }
      if(node.tagName==='INPUT'){
        let val=node.value;
        if(node.name==='password'||node.name==='confirm'||node.name==='confirmPassword'||node.type==='password'){val='•'.repeat(Math.min(val.length,14));replacement.setAttribute('type','text');}
        replacement.setAttribute('value',val);
      }
    });
    copy.querySelectorAll('canvas').forEach(c=>c.remove());
    copy.setAttribute('aria-hidden','true');
    copy.style.setProperty('margin','0');copy.style.setProperty('width',w+'px');copy.style.setProperty('height',h+'px');
    copy.style.setProperty('min-height','0');copy.style.setProperty('max-height','none');
    copy.style.setProperty('position','relative');copy.style.setProperty('inset','auto');
    copy.style.setProperty('overflow','hidden');copy.style.setProperty('box-shadow','none');
    const style=document.createElement('style');
    style.textContent='input::placeholder{color:#a08b7e;opacity:1}';
    copy.prepend(style);
    return copy;
  }
  async capture(copy,w,h) {
    const xml=new XMLSerializer().serializeToString(copy);
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><foreignObject x="0" y="0" width="'+w+'" height="'+h+'">'+xml+'</foreignObject></svg>';
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
    const image=new Image();
    try{
      image.src=url;await image.decode();
      // Render the outgoing DOM only once. Every curl strip then reads the
      // same flat bitmap, avoiding repeated expensive SVG rasterization.
      const bitmap=document.createElement('canvas');
      const ratio=Math.min(devicePixelRatio||1,1.25,2000/Math.max(w,h));
      bitmap.width=Math.max(1,Math.round(w*ratio));bitmap.height=Math.max(1,Math.round(h*ratio));
      const context=bitmap.getContext('2d');
      if(!context)return image;
      context.drawImage(image,0,0,bitmap.width,bitmap.height);
      return bitmap;
    }
    finally{URL.revokeObjectURL(url);}
  }
  size(w,h) {
    const ratio=Math.min(window.devicePixelRatio||1,1.35,2100/Math.max(w,h));
    this.canvas.width=Math.max(1,Math.round(w*ratio));
    this.canvas.height=Math.max(1,Math.round(h*ratio));
    this.canvas.style.width=w+'px';this.canvas.style.height=h+'px';
  }
  draw(image,w,h,progress) {
    const ctx=this.ctx;
    const sx=this.canvas.width/w,sy=this.canvas.height/h;
    ctx.setTransform(sx,0,0,sy,0,0);ctx.clearRect(0,0,w,h);
    if(progress<=0){ctx.drawImage(image,0,0,w,h);return;}
    if(progress>=1)return;
    const nx=.79,ny=Math.sqrt(1-nx*nx),span=nx*w+ny*h;
    const radius=Math.min(w,h)*.105;
    const ease=progress*progress*(3-2*progress);
    const fold=(span+1)-(span+1+radius*1.8)*ease;
    if(fold>=span){ctx.drawImage(image,0,0,w,h);return;}
    if(fold<=-Math.PI*radius/2-2)return;
    const far=Math.hypot(w,h)*2,tx=-ny,ty=nx,pi=Math.PI;
    const at=(s,t)=>[nx*s+tx*t,ny*s+ty*t];
    const bandPath=(a,b)=>{
      ctx.beginPath();ctx.moveTo(...at(a,-far));ctx.lineTo(...at(b,-far));
      ctx.lineTo(...at(b,far));ctx.lineTo(...at(a,far));ctx.closePath();
    };
    // Soft shadow from the lifted page onto the incoming page underneath.
    if(fold>-radius){
      const gradient=ctx.createLinearGradient(...at(fold,0),...at(fold+radius*1.4,0));
      gradient.addColorStop(0,'rgba(42,20,15,.25)');gradient.addColorStop(.38,'rgba(42,20,15,.13)');gradient.addColorStop(1,'rgba(42,20,15,0)');
      ctx.save();bandPath(fold-1,fold+radius*1.4);ctx.clip();ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);ctx.restore();
    }
    if(fold>0){
      ctx.save();bandPath(-far,Math.min(fold+2.5,span+1));ctx.clip();ctx.drawImage(image,0,0,w,h);ctx.restore();
    }
    const roll=q=>q<=pi*radius?radius*Math.sin(q/radius):-(q-pi*radius);
    const drawBand=(a,b,theta)=>{
      a=Math.max(0,a);b=Math.min(span,b);if(b<=a)return;
      const s0=fold+roll(a-fold),s1=fold+roll(b-fold),scale=(s1-s0)/(b-a);
      if(Math.abs(scale)<.005)return;
      const c=s0-scale*a,d=scale-1;
      ctx.save();ctx.transform(1+d*nx*nx,d*nx*ny,d*nx*ny,1+d*ny*ny,nx*c,ny*c);
      ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
      const pad=Math.min(6,1.25/Math.max(Math.abs(scale),.15));
      bandPath(a-pad,b+pad);ctx.clip();
      const bend=Math.max(0,Math.sin(theta));
      if(theta<=pi/2){
        // The familiar outgoing screen remains printed on the front.
        ctx.drawImage(image,0,0,w,h);
        ctx.fillStyle='rgba(43,23,15,'+(bend*.25).toFixed(3)+')';ctx.fillRect(0,0,w,h);
        const highlight=Math.pow(Math.max(0,Math.cos((theta-.65)*2)),14)*bend*.3;
        if(highlight>.01){ctx.fillStyle='rgba(255,250,232,'+highlight.toFixed(3)+')';ctx.fillRect(0,0,w,h);}
      } else {
        // An understated ivory paper back — no saree, ornament, or second page.
        const shade=.09+.22*bend;
        ctx.fillStyle='#fbf6ed';ctx.fillRect(0,0,w,h);
        ctx.fillStyle='rgba(72,40,28,'+shade.toFixed(3)+')';ctx.fillRect(0,0,w,h);
        const highlight=Math.pow(Math.max(0,Math.cos((theta-2.0)*2.4)),10)*.16;
        ctx.fillStyle='rgba(255,255,255,'+highlight.toFixed(3)+')';ctx.fillRect(0,0,w,h);
      }
      ctx.restore();
    };
    const n=w<800?32:46;
    for(let i=0;i<n;i++)drawBand(fold+pi*radius*i/n,fold+pi*radius*(i+1)/n,pi*(i+.5)/n);
    if(fold+pi*radius<span)drawBand(fold+pi*radius,span,pi);
  }
  // Safe fallback if a browser cannot rasterize an HTML snapshot.
  fallback(copy,onSwap,onFinish) {
    copy.classList.add('page-turn-fallback');
    copy.style.setProperty('position','absolute');copy.style.setProperty('top','0');copy.style.setProperty('left','0');
    copy.style.setProperty('z-index','30');copy.style.setProperty('pointer-events','none');copy.inert=true;
    this.host.appendChild(copy);this.fallbackNode=copy;onSwap();
    if(typeof copy.animate!=="function"){copy.remove();this.fallbackNode=null;onFinish();return;}
    let anim;
    try{anim=copy.animate([
      {clipPath:'polygon(0 0,100% 0,100% 100%,100% 100%,0 100%)',transform:'none'},
      {clipPath:'polygon(0 0,100% 0,100% 36%,59% 79%,14% 100%,0 100%)',transform:'perspective(1400px) rotateY(-3deg)'},
      {clipPath:'polygon(0 0,54% 0,54% 0,0 63%,0 63%)',transform:'perspective(1400px) rotateY(-12deg)'},
      {clipPath:'polygon(0 0,0 0,0 0,0 0,0 0)',transform:'perspective(1400px) rotateY(-24deg)'}
    ],{duration:895,easing:'cubic-bezier(.45,.03,.25,1)',fill:'forwards'});}
    catch{copy.remove();this.fallbackNode=null;onFinish();return;}
    const done=()=>{copy.remove();if(this.fallbackNode===copy)this.fallbackNode=null;onFinish();};anim.onfinish=done;anim.oncancel=done;
  }
  cancel() {
    this.generation++;
    this.canvas.hidden=true;
    this.fallbackNode?.remove();
    this.fallbackNode=null;
  }
  dispose() {
    this.disposed=true;
    this.cancel();
    this.imageData.clear();
  }
  async play(onSwap,onFinish) {
    if(this.disposed)return;
    const generation=++this.generation;
    const current=()=>!this.disposed&&generation===this.generation;
    let swapped=false,ended=false;
    const swap=()=>{if(current()&&!swapped){swapped=true;onSwap();}};
    const finish=()=>{if(current()&&!ended){ended=true;swap();this.canvas.hidden=true;onFinish();}};
    const w=this.host.clientWidth,h=this.host.clientHeight;
    let copy;
    try{
      await Promise.race([this.assetsReady,new Promise(r=>setTimeout(r,180))]);
      if(!current())return;
      copy=this.clonePage(w,h);
      if(!this.ctx){this.fallback(copy,swap,finish);return;}
      const image=await Promise.race([this.capture(copy,w,h),new Promise((_,reject)=>setTimeout(()=>reject(Error('Snapshot timeout')),450))]);
      if(!current())return;
      this.size(w,h);
      this.canvas.hidden=false;
      this.draw(image,w,h,0); // Show the exact current page, then swap beneath it.
      swap();
      const start=performance.now(),duration=940;
      const frame=now=>{
        if(ended||!current())return;
        try{
          const t=Math.min(1,(now-start)/duration);
          this.draw(image,w,h,t);
          if(t>=1){finish();return;}
          requestAnimationFrame(frame);
        }catch(err){finish();}
      };
      requestAnimationFrame(frame);setTimeout(finish,1700);
    } catch(error){
      if(!current())return;
      if(copy&&!swapped)this.fallback(copy,swap,finish);else finish();
    }
  }
}
