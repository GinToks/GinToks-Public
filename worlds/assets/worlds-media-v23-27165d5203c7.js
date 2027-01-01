(()=>{
'use strict';
const ascii=(b,p,n)=>String.fromCharCode(...b.slice(p,p+n)),le=(b,p,n)=>{let v=0;for(let i=0;i<n;i++)v+=b[p+i]*2**(8*i);return v;},be=(b,p,n)=>{let v=0;for(let i=0;i<n;i++)v=v*256+b[p+i];return v;};
function inspect(b){
 if(!(b instanceof Uint8Array))return null;
 let type='',width=0,height=0;
 if(b.length>=10&&['GIF87a','GIF89a'].includes(ascii(b,0,6))){type='image/gif';width=le(b,6,2);height=le(b,8,2);}
 else if(b.length>=24&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v)&&ascii(b,12,4)==='IHDR'){type='image/png';width=be(b,16,4);height=be(b,20,4);}
 else if(b.length>=12&&b[0]===255&&b[1]===216&&b[2]===255){type='image/jpeg';let p=2;while(p+3<b.length){if(b[p++]!==255)break;while(p<b.length&&b[p]===255)p++;const marker=b[p++];if(marker===0xda||marker===0xd9)break;if(marker===0x01||marker>=0xd0&&marker<=0xd7)continue;const size=be(b,p,2);if(size<2||p+size>b.length)break;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&size>=7){height=be(b,p+3,2);width=be(b,p+5,2);break;}p+=size;}}
 else if(b.length>=30&&ascii(b,0,4)==='RIFF'&&ascii(b,8,4)==='WEBP'){
  type='image/webp';let p=12;while(p+8<=b.length){const tag=ascii(b,p,4),size=le(b,p+4,4),q=p+8;if(q+size>b.length)break;
   if(tag==='VP8X'&&size>=10){width=1+le(b,q+4,3);height=1+le(b,q+7,3);break;}
   if(tag==='VP8 '&&size>=10&&b[q+3]===0x9d&&b[q+4]===0x01&&b[q+5]===0x2a){width=le(b,q+6,2)&0x3fff;height=le(b,q+8,2)&0x3fff;break;}
   if(tag==='VP8L'&&size>=5&&b[q]===0x2f){width=1+b[q+1]+((b[q+2]&63)<<8);height=1+((b[q+2]>>6)+(b[q+3]<<2)+((b[q+4]&15)<<10));break;}
   p=q+size+(size%2);
  }
 }
 if(!type||!Number.isFinite(width)||!Number.isFinite(height)||width<1||height<1)return null;return {type,width,height};
}
function fromData(url,allowed,maxLength,maxWidth=1024,maxHeight=1024){
 if(typeof url!=='string'||url.length>maxLength)return null;const m=/^data:(image\/(?:gif|jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(url);if(!m||!allowed.includes(m[1]))return null;
 try{const b=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)),info=inspect(b);return info&&info.type===m[1]&&info.width<=maxWidth&&info.height<=maxHeight?info:null;}catch{return null;}
}
function decode(src){return new Promise((ok,no)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=no;img.src=src;});}
async function resizePhoto(file,maxBytes=5*1024*1024,maxDataLength=140000){
 if(!file||!file.size||file.size>maxBytes)throw Error('size');const b=new Uint8Array(await file.arrayBuffer()),info=inspect(b);if(!info||!['image/png','image/jpeg','image/webp'].includes(info.type)||info.width*info.height>40000000||info.width>12000||info.height>12000)throw Error('header');
 const bitmap=await createImageBitmap(new Blob([b],{type:info.type}));try{if(bitmap.width*bitmap.height>40000000)throw Error('dimensions');const scale=Math.min(1,480/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#f4f0e7';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);let src=canvas.toDataURL('image/jpeg',.76);if(src.length>maxDataLength)src=canvas.toDataURL('image/jpeg',.5);if(!fromData(src,['image/jpeg'],maxDataLength,480,480))throw Error('output');return src;}finally{bitmap.close();}
}
async function normalizePhotoData(src,maxLen=140000,maxSide=1024){const info=fromData(src,['image/jpeg','image/png','image/webp'],maxLen,maxSide,maxSide);if(!info)throw Error('photo');const bytes=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)),bitmap=await createImageBitmap(new Blob([bytes],{type:info.type}));try{if(bitmap.width>maxSide||bitmap.height>maxSide)throw Error('dimensions');const c=document.createElement('canvas');c.width=bitmap.width;c.height=bitmap.height;const ctx=c.getContext('2d');ctx.fillStyle='#f4f0e7';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0);let out=c.toDataURL('image/jpeg',.84);if(out.length>maxLen)out=c.toDataURL('image/jpeg',.48);if(out.length>maxLen){const small=document.createElement('canvas');small.width=Math.max(1,Math.round(c.width*.65));small.height=Math.max(1,Math.round(c.height*.65));small.getContext('2d').drawImage(c,0,0,small.width,small.height);out=small.toDataURL('image/jpeg',.52);}if(!fromData(out,['image/jpeg'],maxLen,maxSide,maxSide))throw Error('output');return out;}finally{bitmap.close();}}
async function normalizeBoard(board){for(const p of board.pins){await window.GinToksWorldRich.verifyExtra(p);if(p.media)p.media=p.type==='gif'?normalizeGifData(p.media):await normalizePhotoData(p.media);if(p.after)p.after=await normalizePhotoData(p.after);}if(board.design.wallpaper)board.design.wallpaper=await normalizePhotoData(board.design.wallpaper,320000,1280);return board;}
function normalizeGifData(src){if(!fromData(src,['image/gif'],250000,1024,1024)||!window.GinToksWorldGif?.validate(src))throw Error('gif budget');return window.GinToksWorldGif.stripMetadata(src);}
async function readGif(file){if(!file||!file.size||file.size>180000)throw Error('size');const b=new Uint8Array(await file.arrayBuffer()),info=inspect(b);if(!info||info.type!=='image/gif'||info.width>1024||info.height>1024)throw Error('header');const src=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=no;r.readAsDataURL(new Blob([b],{type:'image/gif'}));});if(!fromData(src,['image/gif'],250000))throw Error('data');const cleaned=normalizeGifData(src),img=await decode(cleaned);if(img.naturalWidth>1024||img.naturalHeight>1024)throw Error('dimensions');return cleaned;}
window.GinToksWorldMedia=Object.freeze({inspect,fromData,decode,resizePhoto,readGif,normalizePhotoData,normalizeBoard,normalizeGifData});
})();
