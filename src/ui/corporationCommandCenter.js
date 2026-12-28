// A cutaway command centre, built from scene-space primitives rather than a background image.
// This projection is also used by the interactive tabletop. Z is height above the floor.
export const COMMAND_PROJECT = (x,y,z=85) => [430+.80*x-.40*y,326+.15*x+.62*y-z];
export const TABLE_MATRIX='matrix(.8 .15 -.4 .62 430 241)';
const P=COMMAND_PROJECT;
const OPERATOR_HEADS=[
 new URL('../assets/freelancer-head.png',import.meta.url).href,
 new URL('../assets/studio-head-1.png',import.meta.url).href,
 new URL('../assets/studio-head-2.png',import.meta.url).href,
 new URL('../assets/studio-head-3.png',import.meta.url).href,
 new URL('../assets/studio-head-4.png',import.meta.url).href,
 new URL('../assets/studio-head-5.png',import.meta.url).href,
];

const format=p=>p.map(n=>n.toFixed(2)).join(',');
const poly=(points,fill,extra='')=>`<polygon points="${points.map(format).join(' ')}" fill="${fill}" ${extra}/>`;
const line=(points,stroke,width=1,opacity=1)=>`<polyline points="${points.map(format).join(' ')}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linejoin="round" stroke-linecap="round"/>`;
const floor=(x,y,w,d,z,color,extra='')=>poly([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],color,extra);
const wx=(x,y,w,z,h,c,extra='')=>poly([P(x,y,z),P(x+w,y,z),P(x+w,y,z+h),P(x,y,z+h)],c,extra);
const wy=(x,y,d,z,h,c,extra='')=>poly([P(x,y,z),P(x,y+d,z),P(x,y+d,z+h),P(x,y,z+h)],c,extra);
function shade(c,amount){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(c.slice(i,i+2),16)+amount)).toString(16).padStart(2,'0')).join('')}
const box=(x,y,w,d,z,h,color)=>wy(x+w,y,d,z,h,shade(color,-22))+wx(x,y+d,w,z,h,shade(color,-12))+floor(x,y,w,d,z+h,color);
const dot=(x,y,z,r,c,extra='')=>{const [cx,cy]=P(x,y,z);return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" ${extra}/>`};
const shadeEllipse=(x,y,w,h,opacity=.18)=>{const [cx,cy]=P(x,y,1);return `<ellipse cx="${cx}" cy="${cy}" rx="${w}" ry="${h}" fill="#0e1920" opacity="${opacity}"/>`};
const text=(x,y,z,s,size=14,color='#d2e0e0',bold=700)=>{const [px,py]=P(x,y,z);return `<text x="${px}" y="${py}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${bold}" fill="${color}" transform="rotate(10.62 ${px} ${py})">${s}</text>`};
function windows(x,w){let s=wx(x-9,-237,w+18,20,157,'#9bacae')+wx(x,-235,w,28,143,'#253c51');
 for(let i=0;i<Math.floor(w/28);i++){const xi=x+i*28+3,h=30+(i*29%36);s+=wx(xi,-234,22,30,h,'#354e62');for(let z=35;z<30+h-5;z+=10){s+=wx(xi+5,-232,3,z,3,'#c7a86f',`class="corp-hq-window" style="--city-delay:${i%9*-.91}s"`)+wx(xi+13,-232,3,z,3,'#9dbaae',`opacity=".62"`);}}
 for(let i=0;i<=w;i+=w/3)s+=wx(x+i-2,-231,4,27,145,'#81989f');s+=wx(x,-230,w,53,4,'#758c94');for(let z=138;z<167;z+=5)s+=wx(x,-229,w,z,1.3,'#789ba9','opacity=".42"');return s;
}
function plant(x,y){let s=shadeEllipse(x+8,y+7,25,11)+box(x-12,y-10,23,21,0,24,'#758784');const [px,py]=P(x,y,27);s+=`<g stroke="#6f936c" stroke-width="3" stroke-linecap="round"><path d="M${px} ${py}l-9 -28M${px} ${py}l11 -35M${px} ${py}l-24 -20M${px} ${py}l25 -19"/></g><g fill="#78976d"><ellipse cx="${px-10}" cy="${py-31}" rx="12" ry="6"/><ellipse cx="${px+13}" cy="${py-36}" rx="12" ry="7"/><ellipse cx="${px-24}" cy="${py-21}" rx="10" ry="6"/><ellipse cx="${px+25}" cy="${py-20}" rx="10" ry="6"/></g>`;return s;}
function lamp(x,y){const [px,py]=P(x,y,108);return shadeEllipse(x,y,18,8)+dot(x,y,1,7,'#48555b')+line([P(x,y,0),P(x,y,104)],'#a79a79',3)+`<circle class="corp-hq-lamp" cx="${px}" cy="${py}" r="48" fill="url(#ce-hq-lamp-glow)"/>`+poly([[px-8,py-15],[px+8,py-15],[px+14,py+5],[px-14,py+5]],'#edc78d')+`<ellipse cx="${px}" cy="${py+5}" rx="14" ry="4" fill="#ffdfa4"/>`;}
function server(x,y){let s=shadeEllipse(x+38,y+25,47,18)+box(x,y,64,66,2,114,'#41535c')+wx(x+5,y+67,54,10,101,'#223944');for(let i=0;i<7;i++){s+=wx(x+10,y+68,45,17+i*13,8,'#506c74')+dot(x+17,y+69,21+i*13,1.7,'#a4d5b8',`class="corp-hq-indicator" style="--city-delay:${-.31*i}s"`);}return s;}
function chair(x,y,z=0){return shadeEllipse(x,y,25,10)+box(x-15,y-13,30,26,z+5,23,'#43565e')+box(x-18,y+13,36,6,z+30,30,'#60747c')+line([P(x,y,z+2),P(x-19,y+8,z+2)],'#263b46',4)+line([P(x,y,z+2),P(x+18,y+8,z+2)],'#263b46',4);}
// Seats are illustrative operators in a global HQ, not a fictional staff counter.
function station(x,y,index){let s=shadeEllipse(x+48,y+47,78,26)+box(x+7,y+6,10,10,2,48,'#46525b')+box(x+100,y+36,9,10,2,48,'#46525b')+box(x,y,120,58,50,8,'#9c8369')+box(x+2,y+2,116,54,58,3,'#c0a789');
 s+=box(x+30,y+10,47,6,64,32,'#223844')+wx(x+33,y+17,41,68,24,'#315565');
 for(let j=0;j<4;j++)s+=wx(x+37,y+18,22+(j%2)*10,72+j*4,1.5,j===1?'#e1bd80':'#90c9c4',`class="corp-hq-screenline" style="--city-delay:${index*-.73-j*.43}s"`);
 s+=box(x+30,y+37,40,9,62,2,'#374953')+box(x+79,y+39,10,8,62,2,'#53636b')+box(x+92,y+12,9,9,63,8,'#d7c7aa');
 const px=x+48,py=y+80; s+=chair(px,py);const [sx,sy]=P(px,py,43);const hoodie=['#46657a','#796b85','#5d7878','#697b68'][index%4];
 const [hx,hy]=P(px,py-9,75);s+=`<g class="corp-hq-operator" style="--city-delay:${index*-.83}s;transform-origin:${sx}px ${sy}px"><path d="M${sx-10} ${sy-9}q8 -11 21 -5l5 22 -11 9 -21 -7Z" fill="${hoodie}" stroke="${shade(hoodie,-22)}" stroke-width="1.5"/><path class="corp-hq-arm" d="M${sx-7} ${sy-5}l-5 -15 9 -9M${sx+11} ${sy-5}l10 -12 7 -6" stroke="${hoodie}" stroke-linecap="round" stroke-width="7" fill="none"/><circle cx="${sx-3}" cy="${sy-29}" r="3" fill="#d5ad8b"/><circle cx="${sx+28}" cy="${sy-23}" r="3" fill="#d5ad8b"/><image href="${OPERATOR_HEADS[index%OPERATOR_HEADS.length]}" x="${hx-14}" y="${hy-17}" width="29" height="31" preserveAspectRatio="xMidYMid meet"/></g>`;return s;}
export function commandCenterBack(){let s='';
 s+=`<defs><radialGradient id="ce-hq-lamp-glow"><stop stop-color="#f3bb75" stop-opacity=".35"/><stop offset="1" stop-color="#f3bb75" stop-opacity="0"/></radialGradient><pattern id="ce-table-grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#7faeb6" opacity=".14" stroke-width="1"/></pattern></defs>`;
 s+=box(-110,-240,1460,1060,-18,18,'#58636a');
 for(let y=-240;y<820;y+=44)for(let x=-110;x<1350;){const w=Math.min(x===-110&&Math.floor((y+240)/44)%2?66:132,1350-x);s+=floor(x+.6,y+.5,w-1,Math.min(43,820-y-.5),0,shade('#a38b73',(x+1320+y*7)%17-8));x+=w;}
 s+=floor(-90,-215,1420,187,1,'#667b80')+floor(-83,-208,1406,173,2,'#526976');
 s+=floor(-90,716,1420,86,1,'#908b80');
 s+=wy(-110,-240,1060,0,139,'#435966')+wx(-110,-240,1460,0,180,'#394f5b');
 s+=floor(-116,-246,1472,7,180,'#a7b3af')+floor(-116,-239,7,1059,139,'#a7b3af');
 s+=wx(-110,-237,1460,0,9,'#94a2a3')+wy(-108,-240,1060,0,9,'#889a9c');
 s+=windows(-58,400)+windows(792,505);
 s+=wx(385,-235,365,31,132,'#283e4a')+wx(394,-231,347,39,116,'#1b303a');
 s+=text(420,-229,128,'CODE EMPIRE',26,'#d5e7e4')+text(422,-229,104,'GLOBAL OPERATIONS',11,'#a4c4c6');
 for(let i=0;i<6;i++)s+=wx(425+i*42,-229,33,58,10+i*3,['#80bfb3','#b7cfc2','#e1bf8a'][i%3]);
 for(let y=-215;y<55;y+=15)s+=wy(-105,y,5,14,113,shade('#9b8166',y%7));
 s+=wy(-103,110,239,37,77,'#293f4a')+line([P(-102,110,113),P(-102,349,113)],'#7e9ba1',2);
 s+=plant(-74,-184)+plant(1302,-198)+server(1190,-177)+server(1270,-177);
 for(let i=0;i<6;i++)s+=station(35+i*198,-197,i);
 // Recessed plinth and wooden casing of the global map table.
 s+=shadeEllipse(605,360,600,190,.23)+box(-14,-14,1228,728,5,17,'#485861')+box(-23,-23,1246,746,22,46,'#556971')+box(-26,-26,1252,752,68,17,'#b49a7b');
 s+=floor(-10,-10,1220,720,85,'#263f4a')+floor(0,0,1200,700,85,'#203744');
 s+=`<g transform="${TABLE_MATRIX}"><rect width="1200" height="700" fill="url(#ce-table-grid)"/></g>`;
 s+=line([P(-26,-26,85),P(1226,-26,85),P(1226,726,85),P(-26,726,85),P(-26,-26,85)],'#c6b59b',2,.9);
 return `<g class="corp-hq-room">${s}</g>`;
}
export function commandCenterFront(){let s='';
 // The front rail and lamps provide a warm, human-scale frame for the interactive map.
 s+=box(35,734,292,55,2,41,'#344e5b')+box(31,731,300,61,43,6,'#ad9577');
 for(let i=0;i<3;i++){s+=box(52+i*89,742,49,7,49,33,'#2a404b')+wx(55+i*89,750,43,54,24,'#416773');for(let j=0;j<3;j++)s+=wx(61+i*89+j*10,751,6,58,5+j*4,'#90ccb8',`class="corp-hq-screenline" style="--city-delay:${-i-j*.51}s"`);}
 s+=plant(-60,754)+lamp(-62,665)+lamp(1320,640)+plant(1282,785);
 s+=box(958,735,270,57,3,26,'#4e6672')+box(958,779,270,13,29,25,'#647b87');for(let i=0;i<4;i++)s+=box(965+i*65,739,59,39,29,9,'#748b95');
 s+=text(430,764,1,'GLOBAL COMMAND CENTER',15,'#354a53');
 return `<g class="corp-hq-foreground">${s}</g>`;
}
