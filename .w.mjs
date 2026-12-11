import { chromium } from 'playwright'
const U = 'https://nsv-portfolio-arg1py97t-nsv-portfolio.vercel.app'
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:900}})
await p.addInitScript(()=>sessionStorage.setItem('nsv-scroll-callback-seen','1'))
await p.goto(U+'/vr',{waitUntil:'networkidle'}); await p.waitForTimeout(3000)
for (let i=1;i<=4;i++){
  const cards = await p.$$('.portfolio-card')
  if(!cards[i-1]) break
  await cards[i-1].click({force:true}); await p.waitForTimeout(3000)
  const s = await p.evaluate(()=>{
    const gate=document.querySelector('.portfolio-access-gate')
    const f=document.querySelector('iframe')
    return { gate: !!gate, gateText: gate ? gate.innerText.replace(/\s+/g,' ').slice(0,70) : null, iframe: !!f }
  })
  console.log(`open ${i}: iframe=${s.iframe}  gate=${s.gate}${s.gateText? '  -> '+s.gateText : ''}`)
  await p.keyboard.press('Escape'); await p.waitForTimeout(800)
}
await b.close()
