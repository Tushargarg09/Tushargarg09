import { readFileSync, writeFileSync } from 'node:fs'

// Run with node scripts/artwork.mjs. The separate banner and GitHub charts stay untouched.
const folder = new URL('../assets/', import.meta.url)
const orange = '#ff713e'
const white = '#faf9f6'
const ink = '#101113'
const mono = `font-family="Consolas, 'Liberation Mono', monospace"`
const text = (x, y, size, copy, fill = white, attrs = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${attrs}>${copy}</text>`
const rect = (x, y, w, h, r, fill, attrs = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${attrs}/>`
const path = (d, stroke, width = 2, attrs = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const repeat = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('\n')
const shadow = 'filter="url(#shadow)"'
const inset = 'stroke="#fff" stroke-opacity=".13"'
const center = 'text-anchor="middle"'
const bold = 'font-weight="700"'
const label = `${mono} letter-spacing="1.8" font-weight="bold"`

function gradient(id, colors, vector='x2=".2" y2="1"') {
  return `<linearGradient id="${id}" ${vector}>${colors.map((c, i) =>
    `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
}

function write(name, w, h, title, content, defs='', motion='') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title">
<title id="title">${title}</title>
<defs>
<clipPath id="frame">${rect(0,0,w,h,Math.min(18,h/4),'white')}</clipPath>
${defs}
</defs>
${motion ? `<style>@media (prefers-reduced-motion: no-preference) {${motion}}</style>` : ''}
<g font-family="'Segoe UI', Arial, sans-serif" clip-path="url(#frame)">
${content}
</g>
</svg>\n`
  writeFileSync(new URL(name + '.svg', folder), svg)
}

const depth = `<filter id="shadow" x="-50%" width="210%" y="-50%" height="230%">
  <feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000" flood-opacity=".35"/>
</filter>`
const cursor = (x,y,angle,fill,stroke=white) =>
  `<path transform="translate(${x} ${y}) rotate(${angle})" d="M0 0L11 46L19 25L39 18Z" fill="${fill}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`

// Search over schematic reports.
function report() {
  const rules = (y, widths) => widths.map((w,i) => rect(18,y+i*10,w,4,2,'#c6c6c5')).join('')
  return `
  <g transform="translate(99 37) rotate(-18 78 80)" ${shadow}>
    ${rect(0,0,156,192,10,'#8b8c8d')}
    ${rect(10,15,85,6,3,'#696a6e')}
    ${rules(37,[94,111,101,89,114,102])}
  </g>
  <g transform="translate(135 20) rotate(9 85 85)" ${shadow}>
    ${rect(0,0,164,210,10,'#c6c6c3')}
    ${rules(24,[127,117,111,101,89,114,102])}
  </g>
  <g transform="translate(109 21) rotate(-5 80 100)" ${shadow}>
    <path d="M10 0H132L166 34V216H0V10Q0 0 10 0" fill="url(#paper)"/>
    <path d="M132 0V25Q132 34 141 34H166" fill="#c7c7c5"/>
    <path d="M18 26H25L30 16L36 34L42 20L46 26H55" stroke="#ee5729" fill="none" stroke-width="2.8" stroke-linejoin="round"/>
    ${rect(65,20,54,4,2,'#343437')}${rect(65,29,39,3,1.5,'#a7a8a9')}
    ${path('M18 46H144','#dededd',1)}
    ${rules(59,[110,128,88])}
    ${rect(16,96,129,16,3,'#ffccb5')}${rect(20,102,110,4,2,'#e95621')}
    ${rules(126,[120,97,115,89])}
    ${repeat(13,i=>rect(18+10*i,192-((i*7)%17),7,38,1,'#bababc'))}
  </g>
  <g class="lens">
    <g transform="translate(240 118) rotate(-10)" ${shadow}>
      <g transform="rotate(-39)">
        ${rect(-8,40,16,35,4,'url(#metal)')}
        ${rect(-12,62,24,89,11,'url(#handle)','stroke="#101012" stroke-width="2"')}
        ${rect(-12,68,24,6,1,orange)}
      </g>
      ${dot(0,0,57,'#1b1c1d')}${dot(0,-2,56,'url(#metal)')}${dot(0,-2,51,'#252527')}
      ${dot(0,-2,46,'#faf8f3')}
      ${rect(-32,-29,55,5,2.5,'#cac8c5')}${rect(-38,-17,77,5,2.5,'#cac8c5')}
      ${rect(-44,-6,88,21,4,'#ffcab0')}${rect(-38,1,76,7,3.5,'#eb5021')}
      ${rect(-35,22,60,5,2.5,'#cac8c5')}
      ${path('M-38-21Q-25-45 2-43','#fff',4)}
    </g>
  </g>`
}

function portfolio() {
  return `<g transform="translate(40 30) rotate(-6 152 90)" ${shadow}>
    ${rect(0,0,307,202,13,'#050607','stroke="#848485" stroke-width="1.6"')}
    ${rect(1,1,305,197,12,'url(#browser)',inset)}
    ${path('M1 31H306','#494a4c',1)}
    ${dot(17,16,4,orange)}${dot(30,16,4,'#929395')}${dot(43,16,4,'#65666a')}
    ${rect(93,10,120,12,6,'#161618')}
    ${rect(116,15,71,2,1,'#545456')}
    ${path('M277 16H292M284.5 9V23','#a1a2a5',1.4)}
    ${rect(56,74,198,65,0,'none','stroke="#ff8355" stroke-width="1.6"')}
    ${text(153,123,54,'Tushar',white,`${bold} ${center} letter-spacing="-2.5"`)}
    ${rect(236,87,2,41,0,orange,'class="caret"')}
    ${[56,254].map(x=>[74,139].map(y=>rect(x-4,y-4,8,8,1,white,'stroke="#f26334" stroke-width="1.4"')).join('')).join('')}
    ${rect(56,159,87,5,2.5,'#79797a')}${rect(150,159,72,5,2.5,'#444548')}
    ${rect(56,173,135,4,2,'#555659')}
  </g>
  <g transform="translate(86 94) scale(.62)" ${shadow}>${cursor(0,0,110,white,ink)}</g>
  <g transform="translate(116 165) scale(.78)" ${shadow}>${cursor(0,0,43,white,ink)}</g>
  <g class="pointer">
    <g transform="translate(282 129) scale(1.12)" ${shadow}>
      ${cursor(0,0,-12,orange,white)}
      ${rect(32,34,42,24,7,'#f56534')}
      ${text(53,51,14,'TG',white,`${center} ${bold}`)}
    </g>
  </g>`
}

function kanban() {
  const card = (x,y,w,light=false) => `<g transform="translate(${x} ${y})">
    ${rect(0,0,w,69,7,light?'url(#paper)':'#38393d',inset)}
    ${rect(10,10,23,5,2.5,light?'#f9632c':'#9d9ea1')}
    ${rect(10,24,w-26,4,2,light?'#29292b':'#d6d5d4')}
    ${rect(10,34,w-45,4,2,light?'#7e7f81':'#838487')}
    ${dot(w-16,54,7,light?orange:'#5c5d60')}
    ${path(`M${w-19} 54l2 2 4-4`,white,1.4)}
    ${rect(10,52,16,4,2,light?'#acadaf':'#707174')}
  </g>`
  return `<g transform="translate(24 31) rotate(-6 166 100)" ${shadow}>
    ${rect(0,0,332,225,12,'url(#browser)','stroke="#606164" stroke-width="1.2"')}
    ${['TO DO','DOING','DONE'].map((s,i)=>`<g transform="translate(${12+105*i} 0)">
      ${dot(5,22,4,i===1?orange:'#9c9d9f')}${text(16,26,11,s,'#d5d5d6',`${mono} letter-spacing=".7"`)}
      ${path('M82 22h8M86 18v8','#999a9d',1.25)}
      ${i===1?rect(0,42,98,69,7,'#ffffff08','stroke="#ff8c64" stroke-dasharray="5 5"'):card(0,42,98)}
      ${card(0,120,98)}
    </g>`).join('')}
  </g>
  <g class="task">
    <g transform="translate(121 65) rotate(7 65 45) scale(1.35)" ${shadow}>${card(0,0,102,true)}</g>
    <g transform="translate(218 130) scale(.77)" ${shadow}>${cursor(0,0,-10,orange)}</g>
  </g>`
}
const projects = [
  {file:'health', title:'Health Assistant', field:'Document search', stack:'Python   /   LangChain   /   FAISS   /   Gemini', art:report,
    motion:`.lens {animation: search 12s ease-in-out infinite} @keyframes search {0%, 18%, 58%, 100% {transform:translate(0,0)} 34%,42% {transform:translate(-34px,4px)}}`},
  {file:'portfolio', title:'Interactive portfolio', field:'Creative coding', stack:'JavaScript   /   SVG   /   Canvas   /   Playwright', art:portfolio, light:true,
    motion:`.pointer{animation:point 12s ease-in-out infinite}.caret{animation:blink 12s steps(1) infinite}
    @keyframes point {0%,34%,72%,100% {transform:translateY(0)} 52%,59% {transform:translate(-14px,10px)}}
    @keyframes blink {0%,42%,52%,62%,100% {opacity:1} 47%,57% {opacity:0}}`},
  {file:'kanban',title:'Kanban board',field:'Task management',stack:'React   /   JavaScript   /   Tailwind CSS',art:kanban,
    motion:`.task{animation:drag 12s ease-in-out infinite}@keyframes drag {0%,56%,93%,100% {transform:translate(0,0)} 72%,79% {transform:translate(35px,-14px)}}`}
]

function drawProject(project, mobile) {
  const {file,title,field,stack,art,motion,light} = project
  const w = mobile ? 420 : 900
  const h = mobile ? 292 : 211
  const x = mobile ? 23 : 40
  const accent = light ? '#ae3915' : '#ff8859'
  const defs = depth + [
    gradient('base', light ? ['#fbfaf7','#e4e4e2'] : ['#101112','#1a1b1c'], 'x2="1" y2=".1"'),
    gradient('paper',['#fffefa','#dedcd8']),
    gradient('browser',['#35363a','#17181b','#0f1013']),
    gradient('metal',['#ecece8','#76777a','#222327','#828388','#d6d6d2'],'x2="1" y2=".6"'),
    gradient('handle',['#161618','#4a4b4e','#161617','#0e0e0f'],'x2="1" y2="0"'),
    `<pattern id="dots" x="5" y="5" width="17" height="17" patternUnits="userSpaceOnUse">
      ${dot(1.5,1.5,1.1,light?'#cbcbc8':'#38393a')}
    </pattern>`,
    `<clipPath id="picture">${rect(mobile?0:491,0,mobile?w:410,mobile?157:h,0,white)}</clipPath>`
  ].join('\n')
  const content = `
    ${rect(0,0,w,h,18,'url(#base)')}
    <g clip-path="url(#picture)">
      ${rect(0,0,w,h,0,'url(#dots)')}
      <g transform="${mobile?'translate(78 -1) scale(.72)':'translate(500 0)'}">${art()}</g>
    </g>
    ${mobile?path('M0 157H420',light?'#c9c9ca':'#3c3c3e',1):''}
    <g transform="translate(${x} ${mobile?185:53})">
      ${path('M0-5H24',accent,2.5)}
      ${text(36,0,mobile?13:14,field.toUpperCase(),accent,label)}
      ${text(-1,mobile?42:60,mobile?32:43,title,light?ink:white,`${bold} letter-spacing="-1.25"`)}
      ${text(0,mobile?78:104,mobile?14.2:17,stack.replaceAll('   /   ','  ·  '),light?'#414246':'#c9cacc','xml:space="preserve"')}
    </g>
    ${rect(.75,.75,w-1.5,h-1.5,17,'none',`stroke="${light?'#c5c5c4':'#333437'}" stroke-width="1.5"`)}`
  write('projects/'+file+(mobile?'-mobile':''),w,h,title+' · '+field,content,defs,motion)
}
for (const mobile of [false,true]) projects.forEach(project=>drawProject(project,mobile))
// Use the same SVG marks in both keyboard layouts.
const groups = [
  ['Backend', [['csharp','C#'],['dotnet','ASP.NET Core'],['database','Oracle'],['swagger','Swagger']]],
  ['Frontend', [['javascript','JavaScript'],['react','React'],['tailwindcss','Tailwind CSS'],['vite','Vite']]],
  ['AI & search', [['python','Python'],['langchain','LangChain'],['faiss','FAISS'],['gemini','Gemini']]]
]
function key(icon, name, x, y, mobile) {
  const size = mobile?26:32
  const w = mobile?90:160
  const h = mobile?77:89
  const language = ['csharp','javascript','python'].includes(icon)
  const color = language ? ink : white
  const logo = readFileSync(new URL('icons/'+icon+'.svg',folder),'utf8')
    .replace(/<svg[^>]*>|<\/svg>/g,'').replaceAll('#797d83',color)
  return `<g transform="translate(${x} ${y})">
    ${rect(-2,-1,w+4,h+4,11,'#070809','stroke="#363638" stroke-width="1"')}
    ${rect(0,0,w,h,10,language?'#999995':'url(#edge)')}
    ${rect(2,0,w-4,h-6,9,language?'url(#ivory)':'url(#key)',language?'stroke="#fff"':'stroke="#58595b"')}
    <g fill="${color}" transform="translate(${(w-size)/2} ${mobile?10:13}) scale(${size/24})">${logo}</g>
    ${text(w/2,mobile?57:68,mobile?11.9:16,name,language?ink:'#f0f0f1',center)}
  </g>`
}
function keyboard(mobile) {
  const w = mobile?420:900
  const h = mobile?398:348
  const defs = [
    gradient('edge',['#767779','#3b3c3f','#242527','#444547','#161618'],'x2="1" y2="0"'),
    gradient('ivory',['#fffefa','#dddeda','#f5f4f1']),
    gradient('key',['#38393d','#202123','#2a2b2e']),
    gradient('case',['#222326','#141516','#0f1011'],'x2="1" y2=".8"')
  ].join('\n')
  const content = rect(0,0,w,h,18,'url(#case)') + rect(1,1,w-2,h-2,17,'none','stroke="#393a3c"') +
    groups.map(([heading, items],i)=>{
      const x = mobile?21:34
      const y = mobile?32+126*i:81+104*i
      return `<g>
        ${rect(x,y-10,mobile?14:18,5,2.5,orange)}
        ${text(x+(mobile?24:30),y-2,mobile?14:16,heading.toUpperCase().replace('&', '&amp;'),white,`${mono} letter-spacing=".8"`)}
        ${items.map(([icon,name],j)=>key(icon,name,(mobile?18:202)+(mobile?98:171)*j,(mobile?44:24)+(mobile?126:104)*i,mobile)).join('\n')}
      </g>`
    }).join('\n')
  write(mobile?'keyboard-mobile':'keyboard',w,h,'Technology stack',content,defs)
}

const milestones = [
  ['2022 – 2026','Manipal University Jaipur','B.Tech in Computer Science','Dean’s List · 6 semesters'],
  ['May – Jul 2025','Celebal Technologies','Student Intern','React · REST APIs'],
  ['Jan 2026 – Present','Nagarro','Associate Engineer','C# · .NET · Oracle']
]
function timeline(mobile){
  const w=mobile?420:900, h=mobile?337:184
  const content=rect(0,0,w,h,17,'#141517') + rect(1,1,w-2,h-2,16,'none','stroke="#313236"') +
    path(mobile?'M32 41V254':'M36 61H626','#525457',1.5) +
    milestones.map(([dates,company,role,detail],i)=>{
      const accent=i===2
      const x=mobile?60:[36,344,626][i],y=mobile?30+i*105:35
      const cx=mobile?32:x,cy=mobile?y+10:61
      return `
        ${dot(cx,cy,13,accent?'#683d2e':'#252629')}${dot(cx,cy,8,'#141517')}${dot(cx,cy,5,accent?orange:'#bbbcbf')}
        ${text(x,y,mobile?12.5:14,dates.toUpperCase(),accent?'#ff895d':'#c4c5c7',`${mono} letter-spacing="1.2"`)}
        ${text(x,y+(mobile?25:66),mobile?20:21,company,white,`${bold} letter-spacing="-.4"`)}
        ${text(x,y+(mobile?46:92),mobile?16:17,role,'#d9d9da')}
        ${text(x,y+(mobile?67:118),mobile?15:16,detail,'#a8a9ac')}`
    }).join('\n')
  write(mobile?'experience-mobile':'experience',w,h,'Education and experience',content)
}
for(const mobile of [false,true]){
  keyboard(mobile)
  timeline(mobile)
}

// Small line drawings beside native Markdown headings.
const sections={
  about:'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM3.5 21c0-4 3.7-6 8.5-6s8.5 2 8.5 6',
  projects:'M3 7V5a2 2 0 0 1 2-2h4l3 4h7a2 2 0 0 1 2 2v1M3 7v11a2 2 0 0 0 2 2h13a2 2 0 0 0 2-1.5L22 10H7l-2 9',
  stack:'M2 7l10-5 10 5-10 5Z M2 12l10 5 10-5 M2 17l10 5 10-5',
  activity:'M1 12h5l4-10 5 20 3-10h5',
  contact:'M3 10L22 2l-8 20-3-9-8-3ZM11 13L22 2'
}
for(const [id,d] of Object.entries(sections)){
  write('sections/'+id,24,24,id,path(d,'#f46a33',2.1))
}

const contacts=[
  ['portfolio','Portfolio',`<circle cx="12" cy="12" r="10" fill="none" stroke="${white}" stroke-width="1.8"/>${path('M2 12h20M12 2c-6 5-6 15 0 20M12 2c6 5 6 15 0 20',white,1.7)}`],
  ['linkedin','LinkedIn',`${rect(1,1,22,22,3,white)}${dot(6.3,6.4,1.8,ink)}<path d="M4.7 9H8V19H4.7ZM10 9h3v1.4c1.7-2.7 7-2.1 7 2.5V19h-3.2v-5.4c0-2.6-3.5-2.5-3.5.1V19H10Z" fill="${ink}"/>`],
  ['email','Email',rect(1.5,4,21,16,3,'none',`stroke="${white}" stroke-width="1.8"`)+path('M3 6l9 7 9-7',white,1.8)]
]
for(const [id,name,icon] of contacts){
  const content=`
    ${rect(1,1,218,58,12,'url(#button)','stroke="#424347"')}
    <g transform="translate(20 18)">${icon}</g>
    ${text(57,37,21,name,white,'font-weight="600"')}
    ${path('M181 37l14-14M181 23h14v14',orange,2.25)}`
  const finish = gradient('button',['#262729','#141517'])
  write('contact/'+id,220,60,name,content,finish)
  const small = rect(1,1,148,58,13,'url(#button)','stroke="#414246"') +
    '<g transform="translate(13 18)">'+icon+'</g>' + text(46,37,21,name,white,'font-weight="600"')
  write('contact/'+id+'-mobile',150,60,name,small,finish)
}
