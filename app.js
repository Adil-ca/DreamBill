const $=id=>document.getElementById(id),split=s=>s.split('|'),sum=a=>a.reduce((x,y)=>x+y,0),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const cities=split('Kochi|Thiruvananthapuram|Kozhikode|Bengaluru|Mumbai|Chennai|Hyderabad|Dubai|Custom location'),homes=split('Living with family|Studio apartment|Modern apartment|Premium apartment|Luxury villa|Penthouse|Custom home'),rides=split('Public transport|Honda Activa|Royal Enfield|Maruti Suzuki Swift|Mahindra Thar|BMW|Mercedes-Benz|Porsche|Custom vehicle'),trips=split('Local weekends|Domestic holidays|Dubai|Bali|Thailand|Maldives|Europe|Japan|Custom destination'),dest=[24,25,23,26,27,28,29,30,31],food=split('Groceries|Restaurants|Food delivery|Shopping|Fitness|Entertainment|Gadgets|Streaming subscriptions|Personal care|Family support|Healthcare|Pets|Other monthly expenses'),presets=split('Essential|Comfortable|Premium|Luxury|Custom')
const costs=[[0,12000,28000,60000,90000,145000,0],[2000,5000,8500,22000,41000,85000,99000,180000,0],[5000,25000,60000,85000,55000,90000,150000,120000,0]]
let s,step=0,ml=false,year=false,change=0,sound=false,anim
function reset(d=false){
 s={city:0,h:0,r:0,own:0,currency:'₹',custom:['','','',''],house:[0,0,0,0],car:[2000,0,0,0,0],life:Array(13).fill(0),future:[0,0,0],annual:[0],preset:4,travel:{},income:['']}
 if(d){pick('h',3);pick('r',5);pick('t',5);s.travel[5][1]=4;s.life.splice(0,6,10000,7000,3000,15000,0,7500);s.future[0]=30000}
 year=false;change=0
}
const money=x=>s.currency+Number(x.toFixed(2)).toLocaleString('en-IN',{maximumFractionDigits:2}),tr=(en,m)=>ml?m:en,esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),price=(k,i)=>s.currency=='₹'?costs[k][i]:0
function pick(key,i){
 if(key=='h')s.house=[price(0,i),0,0,0]
 if(key=='r')s.car=[price(1,i),0,0,0,0]
 if(key=='t'){if(s.travel[i])delete s.travel[i];else s.travel[i]=[price(2,i),1,1,1];return}
 if(key=='preset'&&i<4)s.life=[5000,1500,500,1500,500,500,0,250,500,0,500,0,0].map(x=>s.currency=='₹'?x*[1,2,4,8][i]:0)
 s[key]=i
}
function bill(){
 let travel=sum(Object.values(s.travel).map(([cost,freq,count])=>cost*freq*count/12)),a=s.life
 let rows=[['Housing',sum(s.house)],['Transport',sum(s.car)],['Food & dining',sum(a.slice(0,3))],['Travel',travel],['Shopping',a[3]],['Entertainment',a[5]],['Other lifestyle',a[4]+sum(a.slice(6))],['Annual extras',s.annual[0]/12]]
 let spend=sum(rows.map(r=>r[1])),save=sum(s.future)
 return {rows,travel,spend,save,total:spend+save}
}
function go(i){step=i;render();scrollTo(0,0)}
function choose(k,i){pick(k,i);render()}
function fields(k,names,arr=s[k],trip=''){
 return names.map((n,i)=>'<label>'+n+'<input aria-label="'+n+'" type=number inputmode=decimal min="'+(trip&&i==2?1:0)+'" step=any value="'+arr[i]+'" oninput="edit(this,\''+k+'\','+i+',\''+trip+'\')" onchange="this.value=this.dataset.valid??this.value"></label>').join('')
}
function edit(el,k,i,id){
 let a=id?s.travel[id]:s[k],v=Math.max(+el.min,Math.min(id&&i?999:1e9,+el.value||0))
 if(id&&i)v=Math.floor(v)
 a[i]=v;el.dataset.valid=v;if(+el.value<0)el.value=v
 if(k=='life'){s.preset=4;document.querySelectorAll('.pill').forEach((b,i)=>b.classList.toggle('on',i==4))}
 if(k=='income'&&!el.value){a[i]='';el.dataset.valid=''}
 update()
}
function update(){
 let {total,travel}=bill()
 if($('running'))$('running').textContent=money(total)
 if($('flight'))$('flight').textContent=money(travel)+' / month'
 if($('check'))$('check').textContent=s.income[0]===''?'':money(s.income[0]-total)+' monthly balance · '+money((s.income[0]-total)*12)+' yearly'+(total?' · '+Math.round(100*s.income[0]/total)+'% covered':'')
}
function tiles(k,list,pics,kind){
 return '<div class="tiles '+(k=='r'?'ride':'')+'">'+list.map((n,i)=>{
 let on=k=='t'?!!s.travel[i]:s[k]==i
 return '<button aria-pressed="'+on+'" class="tile '+(on?'on':'')+'" onclick="choose(\''+k+'\','+i+')"><img alt="" src=p'+pics[i]+'.jpg><b>'+(on?'✓ ':'')+n+'</b><small>'+(kind==null?'':price(kind,i)?money(price(kind,i))+(k=='t'?' / person':' / mo'):'Set your budget')+'</small></button>'}).join('')+'</div>'
}
function custom(i){return '<label>Custom name<input maxlength=32 value="'+esc(s.custom[i])+'" oninput="s.custom['+i+']=this.value"></label>'}
function selected(list,key,i){return s[key]==list.length-1&&s.custom[i]?s.custom[i]:list[s[key]]}
function names(){return [selected(cities,'city',0),selected(homes,'h',1),selected(rides,'r',2),Object.keys(s.travel).map(i=>i==8&&s.custom[3]?s.custom[3]:trips[i]).join(' + ')||'No trips']}
function pictures(){return [s.h+8,s.r==8?14:s.r,dest[Object.keys(s.travel)[0]]??(s.city==8?31:s.city+16)]}
function pills(k,list){return list.map((x,i)=>'<button class="pill '+(i==s[k]?'on':'')+'" onclick="choose(\''+k+'\','+i+')">'+x+'</button>').join('')}
function currency(el){
 if(!confirm('Changing currency clears amounts and trips. Enter your own costs. No exchange rate is applied.')){el.value=s.currency;return}
 let city=s.city;reset();s.city=city;s.currency=el.value;s.car.fill(0);render()
}
function content(){
 switch(step){
 case 1:return '<label>Budget currency<select onchange="currency(this)">'+['₹','AED ','$','€','£'].map(x=>'<option value="'+x+'" '+(x==s.currency?'selected':'')+'>'+x+'</option>').join('')+'</select></label><p>Location labels your Story. Prices are illustrative and independent of city.</p>'+tiles('city',cities,[16,17,18,19,20,21,22,23,31])+(s.city==8?custom(0):'')
 case 2:return tiles('h',homes,[8,9,10,11,12,13,14],0)+(s.h==6?custom(1):'')+pills('own',['Rent','Own'])+fields('house',[s.own?'Ownership / EMI':'Rent','Maintenance','Utilities','Household contribution'])
 case 3:return '<small>Swipe to compare or choose below ↓</small>'+tiles('r',rides,[0,1,2,3,4,5,6,7,14],1)+'<select aria-label="Choose ride" onchange="choose(\'r\',this.selectedIndex)">'+rides.map((n,i)=>'<option '+(i==s.r?'selected':'')+'>'+n+'</option>').join('')+'</select>'+(s.r==8?custom(2):'')+fields('car',['Payment / allowance','Fuel','Insurance','Maintenance','Parking'])
 case 4:return '<div class=route><span>✈</span></div><p>Select any trips. Tap again to remove.</p>'+tiles('t',trips,dest,2)+Object.entries(s.travel).map(([i,a])=>'<div class=ticket><b>BOARDING PASS • '+trips[i]+'</b>'+(i==8?custom(3):'')+'<label>Style<select onchange="styleTrip('+i+',this.selectedIndex)">'+['Budget','Comfort','Luxury'].map((n,j)=>'<option '+(a[3]==j?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+fields('travel',['Per person / trip','Trips / year','Travellers'],a,i)+'</div>').join('')+'<h3 id=flight></h3>'
 case 5:return pills('preset',presets)+fields('life',food)+fields('annual',['Irregular costs / year'])
 case 6:return '<p>Optional. Savings are separate from spending.</p>'+fields('future',['Monthly savings','Emergency fund','Other goals'])
 case 7:return '<article>'+names().map((n,i)=>'<div class=row>'+esc(n)+'<button onclick="go('+(i+1)+')">Edit</button></div>').join('')+'<hr>Spending · '+money(bill().spend)+'<br>Savings · '+money(bill().save)+'</article><label>Printer sound<input type=checkbox '+(sound?'checked':'')+' onchange="sound=this.checked"></label>'
 }}
function styleTrip(i,j){let a=s.travel[i],m=[.65,1,2];a[0]=Math.round(a[0]*m[j]/m[a[3]]);a[3]=j;render()}
function reveal(){
 if(sound&&window.AudioContext){let a=new AudioContext;for(let i=0;i<14;i++){let o=a.createOscillator(),g=a.createGain();g.gain.value=.024;o.type='triangle';o.frequency.value=220+i*16;o.connect(g).connect(a.destination);o.start(a.currentTime+i*.045);o.stop(a.currentTime+i*.045+.02)}setTimeout(()=>a.close(),1000)}
 go(8)
}
function swap(i){let old=bill().total;pick('r',i);change=old-bill().total;render()}
const joke=()=>s.r==5?'That BMW is doing a lot of damage.':s.r==1?'Maybe the Activa was a good idea.':'My calculator needs a holiday.'
function result(){
 let {rows,spend,save,total}=bill(),m=year?12:1,big=rows.slice().sort((a,b)=>b[1]-a[1])[0]
 return `<div class=actions><button class="pill ${year?'':'on'}" onclick="year=false;render()">Monthly</button><button class="pill ${year?'on':''}" onclick="year=true;render()">Yearly</button></div>
 <article class=receipt>${Array.from({length:23},(_,i)=>'<i style="background:'+['#ffd447','#ff6347','#123c30'][i%3]+';left:'+i*4+'%;animation-delay:'+i*.024+'s"></i>').join('')}
 <small>YOUR DREAM LIFE COSTS</small><div class=big id=total>${money(total*m)}</div><b>Estimated take-home per ${year?'year':'month'}</b><p>${money(total*(year?1:12))} per ${year?'month':'year'}</p>
 <div class=photos>${pictures().map(i=>'<img alt="" src=p'+i+'.jpg>').join('')}</div>${names().map(esc).join(' · ')}
 <aside>${joke()}</aside>${change?'<p id=change>'+money(Math.abs(change))+(change>0?' saved':' more')+' / month</p>':''}
 ${[...rows,['Lifestyle spending',spend],['Savings',save],['Take-home',total]].map(([n,v])=>'<div class=row>'+n+'<b>'+money(v*m)+'</b></div>').join('')}
 <p>${spend?'Largest expense · '+big[0]:''}</p><canvas id=buddy width=260 height=260></canvas>
 <small>Illustrative estimate including savings. No taxes or live quotes.</small></article>
 <div class=actions><button class=cta onclick="sharebox.showModal();story()">Download My Story</button><button onclick="send(false)">Challenge a Friend</button></div>
 <h3>What if you changed rides?</h3><p>Choosing a ride replaces your transport amounts with its illustrative budget.</p>
 <div class=actions>${rides.slice(0,-1).map((n,i)=>'<button class="'+(i==s.r?'on':'')+'" onclick="swap('+i+')">'+n+'</button>').join('')}</div>
 <article><b>Reality check · private</b>${fields('income',['Monthly take-home'])}<p id=check></p></article>
 <div class=actions><button onclick="go(7)">Edit My Lifestyle</button><button onclick="reset();go(1)">Calculate Again</button><button onclick="copyLink()">Copy link</button></div><input readonly id=link aria-label="Website link"></input>`
}
function render(){
 cancelAnimationFrame(anim);document.documentElement.lang=ml?'ml':'en';$('lang').textContent=ml?'English':'മലയാളം'
 let titles=split(tr('|Where do you want to live?|Pick your dream home.|Your dream ride.|Where to next?|Choose your lifestyle.|Your future.|Check your bill.','|എവിടെ താമസിക്കണം?|സ്വപ്നത്തിലെ വീട്|നിങ്ങളുടെ വാഹനം|യാത്ര എങ്ങോട്ട്?|ജീവിതശൈലി|സമ്പാദ്യം|കണക്ക് നോക്കാം'))
 $('app').innerHTML=step==0?`<div class=hero><div><span class=tag>✦ Dream big. Know the number.</span><h1>${tr('HOW EXPENSIVE<br>ARE YOUR<br><mark>DREAMS?</mark>','നിങ്ങളുടെ<br>സ്വപ്നങ്ങൾക്ക്<br><mark>എത്ര വില?</mark>')}</h1><p>${tr('Pick your dream home, car, travel and lifestyle. Discover what it could cost every month.','വീടും വാഹനവും യാത്രകളും തിരഞ്ഞെടുക്കൂ. മാസച്ചെലവ് അറിയൂ.')}</p>
 <div class=buttons><button class=cta onclick="go(1)">${tr('Calculate My Dream Life','കണക്കാക്കൂ')} ↗</button> <button class=alt onclick="reset(true);go(8)">${tr('Try a Demo','ഡെമോ')}</button></div><aside>Warning: Your dreams may be expensive.</aside></div><canvas width=840 height=850 id=hero></canvas></div>`:
 '<section>'+(step==8?result():`<div class=row><span class=tag>0${step} / 07 · DreamBill</span><small>Illustrative · edit below</small></div><div class=bar><div style="width:${100*step/7}%"></div></div><h2>${titles[step]}</h2>${content()}<footer><button onclick="go(${step-1})">${tr('Back','പിന്നിൽ')}</button><small><span id=running></span> / mo</small><button class=cta onclick="${step==7?'reveal()':'go('+(step+1)+')'}">${step==7?tr('REVEAL MY DREAM BILL','ഫലം കാണൂ'):tr('Next →','അടുത്തത് →')}</button></footer>`)+'</section>'
 update()
 let strip=document.querySelector('.ride');if(strip)strip.scrollLeft=strip.querySelector('.on').offsetLeft-strip.offsetLeft-25
 if(step==8){$('link').value=location.href.split('#')[0];let start=performance.now(),end=bill().total*(year?12:1)
 function count(now){if(!$('total')||start!==window.countStart)return;let q=Math.min(1,(now-start)/720);$('total').textContent=money(q==1?end:Math.round(end*(1-(1-q)**3)));if(q<1)requestAnimationFrame(count)}
 window.countStart=start;if(!reduce)requestAnimationFrame(count)}
 if(ml)localize();if(step==0||step==8)paint()
}
reset()

function localize(){
 const en=split('Rent|Own|Maintenance|Utilities|Household contribution|Ownership / EMI|Payment / allowance|Fuel|Insurance|Parking|Per person / trip|Trips / year|Travellers|Monthly savings|Emergency fund|Other goals|Irregular costs / year|Download My Story|Edit My Lifestyle|Calculate Again|Challenge a Friend|Monthly|Yearly|Edit|Budget currency|Housing|Transport|Food & dining|Travel|Savings|Take-home|Lifestyle spending|Other lifestyle|Annual extras|YOUR DREAM LIFE COSTS|Monthly take-home|What if you changed rides?|Select any trips. Tap again to remove.|Optional. Savings are separate from spending.|Copy link|Printer sound|Estimated take-home per month|Estimated take-home per year|Warning: Your dreams may be expensive.').concat(food)
 const mal=split('വാടക|സ്വന്തം|അറ്റകുറ്റപ്പണി|വെള്ളം, വൈദ്യുതി|വീട്ടിലേക്കുള്ള വിഹിതം|വായ്പാ തവണ|യാത്രാ ചെലവ് / തവണ|ഇന്ധനം|ഇൻഷുറൻസ്|പാർക്കിങ്|ഒരാൾക്ക് ഒരു യാത്ര|വർഷത്തിൽ യാത്രകൾ|യാത്രക്കാർ|മാസ സമ്പാദ്യം|അടിയന്തര നിധി|മറ്റ് ലക്ഷ്യങ്ങൾ|വാർഷിക അധിക ചെലവ്|സ്റ്റോറി ഡൗൺലോഡ്|മാറ്റങ്ങൾ വരുത്തുക|വീണ്ടും കണക്കാക്കുക|സുഹൃത്തിനെ ക്ഷണിക്കുക|മാസം|വർഷം|മാറ്റുക|കറൻസി|വീട്|വാഹനം|ഭക്ഷണം|യാത്ര|സമ്പാദ്യം|കൈയിൽ വേണ്ട തുക|മാസച്ചെലവ്|മറ്റ് ചെലവുകൾ|അധിക ചെലവ്|സ്വപ്ന ജീവിതത്തിന്റെ വില|മാസവരുമാനം|വാഹനം മാറ്റിയാലോ?|യാത്രകൾ തിരഞ്ഞെടുക്കൂ. ഒഴിവാക്കാൻ വീണ്ടും അമർത്തൂ.|സമ്പാദ്യം നിർബന്ധമില്ല. ഇത് ചെലവിൽ ഉൾപ്പെടില്ല.|ലിങ്ക് പകർത്തുക|പ്രിന്റർ ശബ്ദം|മാസം കൈയിൽ വേണ്ട തുക|വർഷം കൈയിൽ വേണ്ട തുക|സ്വപ്നങ്ങൾക്ക് വില കൂടിയേക്കാം!|പലചരക്ക്|റസ്റ്റോറന്റ്|ഭക്ഷണ വിതരണം|ഷോപ്പിങ്|വ്യായാമം|വിനോദം|ഗാഡ്ജറ്റുകൾ|സ്ട്രീമിങ്|വ്യക്തിഗത പരിചരണം|കുടുംബ സഹായം|ആരോഗ്യം|വളർത്തുമൃഗങ്ങൾ|മറ്റ് മാസച്ചെലവുകൾ')
 const walk=document.createTreeWalker($('app'),NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){let node=walk.currentNode,i=en.indexOf(node.data.trim());if(i>=0)node.data=mal[i]}
}
