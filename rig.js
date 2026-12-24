// Local units around the pelvis. Each segment inherits its parent's angle.
function actor(c,face,x,y,s,t,pose='show',fall=0,glasses=false){
 const sin=Math.sin,w=sin(5*t),step=sin(18*t),run=pose=='run',seat=pose=='ride'
 c.save();c.translate(x,y+(run?8*Math.abs(step):2*w)*s);c.scale(s,s);c.rotate(fall*1.57)
 c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle='#171717';c.lineWidth=8
 function limb(x,y,a,b,l,m,hand=false){
 let h=x+l*sin(a),k=y+l*Math.cos(a),u=h+m*sin(a+b),v=k+m*Math.cos(a+b)
 c.beginPath();c.moveTo(x,y);c.lineTo(h,k);c.lineTo(u,v);c.lineTo(u+(hand?5:16),v+(hand?-3:0));c.stroke()
 if(hand){c.beginPath();c.arc(u,v,7,0,7);c.fill()
 if(['point','show','up','thumb','floor','salute'].includes(pose)&&x>=0){c.beginPath();c.moveTo(u,v);c.lineTo(u+(pose=='point'?22:4),v-(pose=='point'?0:18));c.stroke()}}
 }
 for(let d of [-1,1])limb(0,0,seat?1.52:run?.45+d*step:.48*d+.29,seat?-1.32:run?-.9-.5*d*step:-.56,44,43)
 c.rotate(pose=='push'?.35:pose=='hold'?-.14:.065*w)
 c.beginPath();c.moveTo(0,0);c.lineTo(0,-84);c.stroke()
 for(let d of [-1,1]){
 let [a,b]=({hold:[d*(2.2+.12*w),d*.78],floor:d>0?[-1.3,-.54]:[-.5,.3],salute:d>0?[1.39,1.61]:[1.14,.58],push:[1.15+d*.29,.55],ride:[1.14,.58],point:[d>0?1.32:-.4,d>0?.45:.9],up:[d*2.08,d*1.14],run:[-step*d,1.2],thumb:[d*.9,d*1.22],show:d>0?[1.2,1+.18*w]:[-.7,1.61],rest:[.42*d,-.63*d]})[pose]||[.5*d,-.3*d]
 limb(2*d,-61,a,b,39,38,true)}
 c.translate(0,-119);c.rotate(.11*w+(pose=='hold'?-.24:0))
 c.save();c.scale(.49,.49);c.translate(-104,-105)
 c.clip(new Path2D('M7 97 Q-8 43 34 20 L44 0 H131 L150 18 C203 5 230 42 176 71 L189 106 Q207 97 208 135 L198 149 L190 151 Q190 198 137 211 Q89 224 53 157 Q8 165 1 135 Q-7 105 17 110 Z'))
 c.drawImage(face,0,0);c.restore()
 if(glasses){c.rotate(-.2);c.fillRect(-6,-1,24,15);c.fillRect(23,-1,20,15);c.fillRect(-15,0,58,4)}
 c.restore()
}

