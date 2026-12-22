(function(){
"use strict";
const KEY="anantha_demo_v1";
const clone=x=>JSON.parse(JSON.stringify(x));
const seed=()=>clone(window.ANANTHA_SEED);
const valid=s=>s&&s.version===1&&["services","gallery","packages","testimonials","offers","enquiries","bookings"].every(k=>Array.isArray(s[k]))&&s.settings&&typeof s.settings==="object";
let memory=seed(), persistent=true;
function read(){try{const raw=localStorage.getItem(KEY);if(raw){const x=JSON.parse(raw);if(valid(x))memory=x;} }catch{persistent=false}return clone(memory)}
function write(next){if(!valid(next))throw new Error("Invalid demo data");try{localStorage.setItem(KEY,JSON.stringify(next));persistent=true}catch(e){persistent=false;throw new Error("Browser storage is unavailable or full. Changes were not saved.");}memory=clone(next);return clone(memory)}
function reset(){return write(seed())}
function createId(prefix){return prefix+"-"+Date.now().toString(36).toUpperCase()+"-"+Math.random().toString(36).slice(2,6).toUpperCase()}
function today(){const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
const photos=["wedding","bridal","engagement","events","portrait","studio"];
const isImage=s=>typeof s==="string"&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)&&s.length<=900000;
const safeURL=s=>{try{const u=new URL(s);return u.protocol==="https:"?u.href:""}catch{return ""}};
const price=n=>"₹"+Number(n||0).toLocaleString("en-IN");
window.AnanthaStore={read,write,reset,createId,today,photos,isImage,safeURL,price,key:KEY,persistent:()=>persistent};
})();
