import {createRequire} from 'module';import {pathToFileURL} from 'url';import path from 'path';
const {chromium}=createRequire(process.env.PLAYWRIGHT_FROM||import.meta.url)('playwright');
const [,,out,...names]=process.argv;const base=pathToFileURL(path.resolve('index.html')).href;
const b=await chromium.launch({channel:'chrome',headless:true});
const J={
 count:[1280,720,'2026-12-31T20:15:30',5000],final:[1280,720,'2026-12-31T23:59:52',4400],early:[1280,720,'2026-12-31T23:59:57',4300],party:[1280,720,'2026-12-31T23:59:57',12500],
 big:[1920,1080,'2026-12-31T23:59:57',12500],after:[1280,720,'2027-01-01T09:00:00',5000],phone:[390,844,'2027-01-01T09:00:00',4500],phonec:[390,844,'2026-12-31T20:15:30',4000],
 cracker:[1280,720,'2026-12-31T20:15:30',1000,async p=>{await p.click('#bCracker');await p.waitForTimeout(2400)}],
 wish:[1280,720,'2027-01-01T09:00:00',1000,async p=>{await p.click('#bLantern');await p.screenshot({path:out+'/wish-dialog.png'});await p.click('#ideas button:nth-child(3)');await p.click('#dLantern .main');await p.waitForTimeout(5500)}],
 packet:[1280,720,'2027-01-01T09:00:00',1000,async p=>{await p.click('#bPacket');await p.waitForTimeout(300);await p.screenshot({path:out+'/packet-closed.png'});await p.click('#envelope');await p.waitForTimeout(1000);const[d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);await d.saveAs(out+'/card.png')}],
 fire:[1280,720,'2026-12-31T20:15:30',1000,async p=>{await p.mouse.move(400,200);await p.mouse.down();await p.waitForTimeout(1200);await p.mouse.up();await p.waitForTimeout(1500)}]};
await Promise.all((names.length?names:Object.keys(J)).map(async n=>{const[w,h,t,ms,f]=J[n];const p=await b.newPage({viewport:{width:w,height:h},acceptDownloads:true});p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(n,m.text()));await p.goto(base+'?t='+t);await p.waitForFunction(()=>window.__ny?.late,null,{timeout:20000});await p.waitForTimeout(ms);if(f)await f(p);await p.screenshot({path:`${out}/${n}.png`});console.log(n,await p.evaluate(()=>__ny.phase+' n='+__ny.FX.count+' dq='+__ny.dq))}));
await b.close();
