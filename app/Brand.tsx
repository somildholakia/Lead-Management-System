export function Brand() {
  return <div className="brand flex items-center gap-2.5">
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <rect width="34" height="34" rx="10" fill="#14584d"/>
      <path d="M6 9q6 0 10 3v15q-4-3-10-3Z" fill="#ffce64"/>
      <path d="M28 9q-6 0-10 3v15q4-3 10-3Z" fill="#fff7dd"/>
      <circle cx="17" cy="7" r="3" fill="#ff8451"/>
    </svg>
    <span>Lead book<span className="text-orange-600">.</span></span>
  </div>
}

function Tree({ x, y, scale = 1 }: { x: number, y: number, scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-2 0h4v-30h-4z" fill="#703e30"/>
    <path d="M0-106C-7-106-20-48-17-30S12-8 17-30 7-106 0-106" fill="#125548"/>
    <path d="M0-106Q-5-32 12-21Q30-38 0-106" fill="#073e38"/>
  </g>
}

export function Landscape() {
  return <svg className="block w-full" viewBox="0 0 500 340" aria-hidden="true">
    <circle cx="341" cy="113" r="79" fill="#ff7745"/>
    <path fill="#fff9df" d="M30 90q5-14 29-13c5-34 57-37 65-7q28-6 39 20ZM365 78q4-12 21-12c5-27 44-32 54-4q21-2 29 16Z"/>
    <path d="M174 45q8 0 12 7 2-7 11-9m9-21q8 0 12 7 2-7 11-9m-4 42q6 0 9 5 2-5 8-6" fill="none" stroke="#205649" strokeWidth="3" strokeLinecap="round"/>
    <path fill="#eba065" d="M0 140Q60 88 131 133T293 135T500 125V340H0Z"/>
    <path fill="#8fae69" d="M0 120Q100 165 198 170T383 133Q442 100 500 113V340H0Z"/>
    <path fill="#48896b" d="M0 176Q135 119 256 182T500 145V340H0Z"/>
    <Tree x={304} y={191} scale={0.65}/><Tree x={410} y={186} scale={0.85}/>
    <path fill="#fff3ce" d="M315 155l23-24 23 24v39h-46Z"/>
    <path fill="#ffba66" d="M361 154h36v40h-36Z"/>
    <path fill="#b73f2a" d="M310 156l26-29h43l23 29h-41l-23-22-21 22Z"/>
    <path fill="#174d42" d="M333 192v-16a6 6 0 0 1 12 0v16Zm-1-38h9v9h-9Zm39 12h8v11h-8Zm13 0h8v11h-8Z"/>
    <path fill="#efb538" d="M0 224Q140 244 267 200T500 193V340H0Z"/>
    <path fill="#f48845" d="M0 165Q127 175 235 243T500 287V340H0Z"/>
    <path fill="#268069" d="M500 205Q377 195 244 266T0 300V340H500Z"/>
    <path fill="#ffe6a5" d="M336 187Q225 205 310 222C454 251 221 270 200 340H90C148 271 450 255 297 225Q207 206 344 187Z"/>
    <Tree x={112} y={251} scale={1.14}/><Tree x={66} y={254} scale={1.55}/>
    <path fill="#14584d" d="M0 224Q99 206 226 340H0ZM500 245Q400 252 319 340H500Z"/>
    <Tree x={468} y={290} scale={1.29}/><Tree x={426} y={298} scale={0.94}/>
    {Array.from({length: 32}, (_, i) => <circle key={i} cx={i < 16 ? (i * 47) % 114 : 392 + (i * 43) % 106}
      cy={284 + (i * 31) % 55} r={2 + i % 3} fill={['#ffbd44','#fff0b8','#fa7955'][i % 3]}/>)}
  </svg>
}
