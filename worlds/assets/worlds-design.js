(()=>{'use strict';
const themes={
 terminal:{bg:'#e9e3d6',end:'#faf5e9',card:'#fffdf7',ink:'#17191c',muted:'#514941',line:'#c8c0b4',accent:'#ff4b24',glow:'#ffc8a1'},
 aurora:{bg:'#10243b',end:'#29364e',card:'#162638',ink:'#f3f8ff',muted:'#b8ccd9',line:'#577985',accent:'#68e9be',glow:'#654dbf'},
 midnight:{bg:'#15171c',end:'#2b243b',card:'#252731',ink:'#f5f2fb',muted:'#bbb6cc',line:'#595165',accent:'#c19dff',glow:'#7758d0'},
 sunset:{bg:'#703248',end:'#e4a36f',card:'#fff1df',ink:'#432632',muted:'#6d5153',line:'#d0a49a',accent:'#ff703f',glow:'#ffd38c'},
 forest:{bg:'#1d3c34',end:'#6b8c67',card:'#eaf0d8',ink:'#18362a',muted:'#4a6755',line:'#94a994',accent:'#e5b35d',glow:'#c6d499'},
 ocean:{bg:'#082f49',end:'#1a7182',card:'#e4f7f6',ink:'#153b49',muted:'#386571',line:'#79acb4',accent:'#20dcbf',glow:'#65dde7'},
 archive:{bg:'#cdc0a9',end:'#e2d5bf',card:'#fffbf0',ink:'#322c22',muted:'#645644',line:'#ad9d84',accent:'#a55735',glow:'#fce7bf'}
};
const defaults=()=>({preset:'terminal',accent:null,layout:'grid',card:'pin',glow:true,wallpaper:'',shade:45});
const validColor=v=>typeof v==='string'&&/^#[a-fA-F0-9]{6}$/.test(v);
function validate(v){if(v===undefined)return defaults();if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!Object.hasOwn(defaults(),k))||!Object.hasOwn(themes,v.preset)||!(v.accent===null||validColor(v.accent))||!['grid','story','gallery'].includes(v.layout)||!['pin','rounded','polaroid'].includes(v.card)||typeof v.glow!=='boolean'||!Number.isInteger(v.shade)||v.shade<0||v.shade>80||typeof v.wallpaper!=='string')throw Error('design');
 if(v.wallpaper&&!window.GinToksWorldMedia.fromData(v.wallpaper,['image/jpeg'],320000,1280,1280))throw Error('wallpaper');
 return {preset:v.preset,accent:v.accent,layout:v.layout,card:v.card,glow:v.glow,wallpaper:v.wallpaper,shade:v.shade};
}
function palette(design){const d=validate(design);return {...themes[d.preset],accent:d.accent||themes[d.preset].accent};}
function background(d,p=palette(d)){return (d.glow?'radial-gradient(ellipse at 14% 10%,'+p.glow+' 0%,transparent 55%),':'')+'linear-gradient(145deg,'+p.bg+','+p.end+')';}
function vars(d){const p=palette(d);return {'--bd-bg':background(d,p),'--bd-card':p.card,'--bd-ink':p.ink,'--bd-muted':p.muted,'--bd-line':p.line,'--bd-accent':p.accent,'--bd-shade':String(d.shade/100)};}
async function wallpaper(file){if(!file||!file.size||file.size>8*1024*1024)throw Error('size');const b=new Uint8Array(await file.arrayBuffer()),m=window.GinToksWorldMedia.inspect(b);if(!m||!['image/png','image/jpeg','image/webp'].includes(m.type)||m.width*m.height>28000000||m.width>10000||m.height>10000)throw Error('header');const bmp=await createImageBitmap(new Blob([b],{type:m.type}));try{if(bmp.width*bmp.height>28000000)throw Error('dimensions');const s=Math.min(1,1280/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bmp.width*s));c.height=Math.max(1,Math.round(bmp.height*s));const ctx=c.getContext('2d');ctx.fillStyle='#252525';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bmp,0,0,c.width,c.height);let out=c.toDataURL('image/jpeg',.78);if(out.length>320000)out=c.toDataURL('image/jpeg',.56);if(out.length>320000){const small=document.createElement('canvas');small.width=Math.max(1,Math.round(c.width*.7));small.height=Math.max(1,Math.round(c.height*.7));small.getContext('2d').drawImage(c,0,0,small.width,small.height);out=small.toDataURL('image/jpeg',.55);}if(!window.GinToksWorldMedia.fromData(out,['image/jpeg'],320000,1280,1280))throw Error('output');return out;}finally{bmp.close();}}
function slots(d){if(d.layout==='story')return Array.from({length:5},(_,i)=>({x:22,y:80+i*69,w:596,h:61}));if(d.layout==='gallery')return [{x:22,y:80,w:288,h:322},{x:324,y:80,w:142,h:155},{x:478,y:80,w:142,h:155},{x:324,y:247,w:142,h:155},{x:478,y:247,w:142,h:155}];return Array.from({length:5},(_,i)=>({x:22+(i%3)*202,y:82+Math.floor(i/3)*169,w:190,h:154}));}
window.GinToksBoardDesign=Object.freeze({themes:Object.freeze(themes),defaults,validate,palette,background,vars,wallpaper,slots});
})();
