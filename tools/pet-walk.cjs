// Run from repo root with Playwright and Chromium installed.
// Coordinates in a 160-unit square: rear/front joint, belly line, leg width, coat, paw.
const rigs = {
  1:[36,94,98,13,'cb8042','ffefda'],2:[44,103,108,12,'796044','a58a6b'],
  3:[31,92,122,7,'cc8541','ffc5a8'],4:[42,97,114,15,'efd5b1','fbe7ca'],
  5:[28,91,125,6,'bb794b','ecb9a3'],7:[88,110,120,3,'97654e','c68773'],
  8:[40,99,119,10,'525032','555437'],9:[42,104,122,10,'623419','784222'],
  10:[67,91,112,3,'e8a399','cc8279'],11:[37,99,118,13,'dc9141','fff4e2'],
  12:[47,104,115,13,'765643','412d28'],13:[55,101,122,8,'92847e','c69f91'],
  14:[92,113,122,3,'8a6254','ae7b72'],15:[49,99,112,14,'e1a25b','f6ce92'],
  16:[64,108,121,6,'947e72','e4ac98'],17:[42,95,105,16,'ede4d6','fffaf1'],
  18:[45,103,104,11,'a56226','dfaf71'],19:[65,109,120,8,'ce8937','e8ad5f'],
  20:[45,101,110,12,'282425','f4ebde'],21:[43,102,110,15,'805333','fff2df'],
  22:[42,101,111,13,'d98d38','f4c383'],23:[31,103,121,13,'ebad65','fff3df'],
  24:[43,99,110,14,'837975','908685']
};
async function render([id,rig,src]) {
  const img=new Image(); img.src=src; await img.decode();
  const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
  canvas.width=12*128; canvas.height=128;
  const [rear,front,y,width,coat,paw]=rig;
  const bird=[7,10,14].includes(id), hop=[4,10,13].includes(id);
  const stride=[3,5,7,8,10,14,16,19,23].includes(id)?40:64;
  const tau=2*Math.PI;
  for(let frame=0;frame<12;frame++){
    c.setTransform(.8,0,0,.8,128*frame,0);
    c.save(); c.beginPath(); c.rect(0,0,160,160); c.clip();
    const t=frame/12, bounce=hop?10*Math.max(0,-Math.sin(t*tau)):1.4*(1-Math.cos(2*t*tau));
    function leg(x,phase,back,far){
      // Stance travels backwards at ground speed. Swing clears the ground and eases into contact.
      const p=(t+phase)%1, u=Math.max(0,p*2-1), lift=Math.sin(Math.PI*u);
      const dx=stride*(p<.5?.25-p:-.25+.5*u-lift*Math.cos(u*Math.PI)/Math.PI);
      const foot=x+dx, bottom=136-(far?2:0)-lift*Math.min(11,(136-y)*.55)-(hop?bounce*.55:0);
      const root=y-bounce-7, knee=x+dx*.48+(back?-1:1)*(bird?3:5+lift*3);
      const mid=(root+bottom)*.5, w=width;
      c.save();
      if(far)c.filter="brightness(0.80)";
      const shade=c.createLinearGradient(x,root,foot,bottom);
      shade.addColorStop(0,'#'+coat);shade.addColorStop(.55,'#'+coat);shade.addColorStop(1,'#'+paw);
      c.strokeStyle=shade;c.lineCap='round';c.lineJoin='round';c.lineWidth=w;
      c.beginPath();c.moveTo(x,root);c.quadraticCurveTo(knee,mid,foot,bottom-w*.38);c.stroke();
      c.fillStyle=shade;c.beginPath();c.ellipse(foot+w*.25,bottom-w*.34,w*.65,w*.35,0,0,tau);c.fill();
      if(bird){c.lineWidth=1.8;c.beginPath();c.moveTo(foot-4,bottom);c.lineTo(foot,bottom-2);c.lineTo(foot+8,bottom);c.stroke();}
      c.restore();
    }
    const shift=hop?.09:.25;
    if(!bird)leg(rear+4,.5,true,true);
    leg(bird?rear:front-5,bird?(hop?.04:.5):.5+shift,false,true);
    if(!bird)leg(rear,0,true,false);
    leg(front,bird?0:shift,false,false);
    // Round the junction with the original coat, preserving the bird's long tail.
    c.save();c.translate(0,-bounce);
    c.beginPath();c.moveTo(0,0);c.lineTo(160,0);c.lineTo(160,y-9);
    c.lineTo(front+width+3,y-9);
    c.quadraticCurveTo(front+width,y+6,front-5,y+3);
    c.quadraticCurveTo((front+rear)/2,y-7,rear+8,y+1);
    c.quadraticCurveTo(rear-width,y+9,rear-width-4,y-9);
    if(bird||id===16||id===20||id===19||id===8){
      const edge=id===16?38:rear-width-6;
      c.lineTo(edge,y-9);
      if(id===16) c.bezierCurveTo(42,125,45,138,17,136);
      else c.lineTo(edge,id===20?116:136);
      c.lineTo(0,136);
    }else c.lineTo(0,y-12);
    c.closePath();c.clip();
    c.drawImage(img,0,0,160,160);
    c.restore();c.restore();
  }
  return canvas.toDataURL('image/webp',.9).split(',')[1];
}
(async()=>{
  const fs=require('fs'), browser=await require('playwright').chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
  try{
    const page=await browser.newPage();
    for(const [id,rig] of Object.entries(rigs)){
      const file='images/pets/p'+id.padStart(2,'0');
      const src='data:image/webp;base64,'+fs.readFileSync(file+'.webp').toString('base64');
      fs.writeFileSync(file+'-walk.webp',Buffer.from(await page.evaluate(render,[+id,rig,src]),'base64'));
    }
  }finally{await browser.close();}
})();
