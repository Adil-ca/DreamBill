const face=new Image(),images=Array.from({length:32},(_,i)=>{let a=new Image;a.src='p'+i+'.jpg';return a})
face.src='face.png'
const ready=Promise.all([face,...images].map(i=>i.decode())).then(()=>true).catch(()=>false)
function photo(c,i,x,y,w,h,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.shadowColor='#0003';c.shadowBlur=20;c.shadowOffsetY=12;c.fillStyle='white';c.fillRect(-w/2-10,-h/2-10,w+20,h+34);c.shadowColor='transparent'
 let img=images[i],a=i<8?Math.max(img.width/w,img.height/h):Math.min(img.width/w,img.height/h)
 c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();c.drawImage(img,-img.width/a/2,-img.height/a/2,img.width/a,img.height/a);c.restore()
}
async function paint(){
 let el=$('hero')||$('buddy');if(!el)return
 if(!await ready){el.replaceWith('Image unavailable. Reload to retry.');return}
 function tick(ms){
 if(!el.isConnected)return
 let c=el.getContext('2d'),t=ms/1000,v=Math.sin(t*2);c.clearRect(0,0,840,850)
 if(el.id=='buddy')actor(c,face,130,172,.96,t,'hold')
 else{
 c.fillStyle='#ffd447';c.beginPath();c.arc(410,419,315,0,7);c.fill()
 photo(c,11,232,218+14*v,339,293,-.18);photo(c,28,586,205-12*v,324,288,.15)
 photo(c,5,428,362+8*v,450,229,-.04)
 c.save();c.translate(554,440);c.rotate(.12);c.fillStyle='#fff';c.shadowColor='#0003';c.shadowBlur=16;c.fillRect(0,0,212,365);c.shadowBlur=0;c.fillStyle='#123c30';c.font='34px Cash';c.fillText('DreamBill',20,52)
 for(let i=0;i<8;i++){c.fillRect(20,80+23*i,80+i%3*10,5);c.fillRect(146,80+23*i,45,5)}
 c.font='52px Display';c.fillText('₹ ???',28,324);c.restore();actor(c,face,392,680,1.65,t,'hold')
 c.fillStyle='#123c30';c.font='67px Note';c.fillText('₹',120,557+v*9);c.fillText('✦',710,459-v*6)}
 if(!reduce)anim=requestAnimationFrame(tick)}
 tick(0)
}
let png
async function story(){
 let a=$('poster'),c=a.getContext('2d'),k=$('theme').selectedIndex,d=k==0,ink=d?'#f6dfab':'#171717',bg=d?'#111311':k==1?'#ffd447':'#cbf7d5',b=bill()
 png=null;$('save').removeAttribute('href');$('msg').textContent='Drawing…'
 try{
 await document.fonts.ready;if(!await ready)throw Error()
 c.fillStyle=bg;c.fillRect(0,0,1080,1920)
 function line(text,y,size,font='Display',color=ink,x=540,max=925){c.fillStyle=color;c.font=size+'px '+font+', Malayalam, sans-serif';c.textAlign='center';c.fillText(text,x,y,max)}
 if(k==1){
 c.fillStyle='#fffdf7';c.fillRect(65,142,950,1635)
 for(let i=0;i<24;i++){c.fillStyle=bg;c.beginPath();c.arc(85+i*40,1777,14,0,7);c.fill()}
 line('DREAMBILL   /   01',235,39,'Cash');line('MY DREAM LIFE COSTS',369,72)
 line(money(b.total),553,165,'Cash',ink,540,885);line('A MONTH',638,48)
 ;[...b.rows,['Savings',b.save]].filter(x=>x[1]).forEach(([n,v],i)=>{line(n,753+i*64,38,'Plus',ink,318,424);line(money(v),753+i*64,40,'Cash',ink,765,392)})
 actor(c,face,908,1376,1.12,0,'hold')
 }else{
 line('D r e a m B i l l',227,47);line('MY DREAM LIFE',397,109,d?'SerifIt':'Display');line('C O S T S',490,42)
 let pics=pictures()
 if(d){photo(c,pics[0],308,748,420,380);photo(c,pics[2],772,748,420,380);photo(c,pics[1],540,875,401,196)}
 else pics.forEach((v,i)=>photo(c,v,222+315*i,753+(i%2)*65,343,348,(i-1)*.13))
 line(money(b.total),1176,172,'Cash');line('A MONTH',1275,48)}
 let n=names();line(n.slice(0,2).join('  /  '),1370,42,'Plus',ink,k==1?470:540,k==1?690:900);line(n.slice(2).join('  /  '),1435,42,'Plus',ink,k==1?470:540,k==1?690:900)
 line(joke(),1545,59,'Note',ink,540,862);line('Calculate yours.   DreamBill',1665,46);line('Estimated take-home  •  Built by @adil_io_',1720,30,'Plus')
 let blob=await new Promise(r=>a.toBlob(r));if(!blob)throw Error()
 if($('save').href)URL.revokeObjectURL($('save').href)
 png=new File([blob],'DreamBill_Story_'+$('theme').value+'.png',{type:'image/png'})
 $('save').download=png.name;$('save').href=URL.createObjectURL(blob);$('msg').textContent='If downloads are blocked, open in your device browser.'
 }catch{$('msg').textContent='Could not create the card. Reload and try again.'}
}
async function copyLink(){let el=$('link');el.select();try{await navigator.clipboard.writeText(el.value);alert('Link copied')}catch{prompt('Copy this link',el.value)}}
async function send(card){
 if(card&&!png)return
 let data=card?{files:[png]}:{title:'DreamBill',text:'How expensive are your dreams?',url:$('link').value}
 try{if(navigator.share&&(!card||navigator.canShare?.(data)))await navigator.share(data);else if(card)$('save').click();else await copyLink()}catch(e){if(e.name!='AbortError'){if(card)$('save').click();else await copyLink()}}
}
render()
