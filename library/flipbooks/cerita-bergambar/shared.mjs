export const base=new URL('./',import.meta.url);
export const isLocalReview=()=>['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&new URL(location.href).searchParams.get('review')==='1';
export const publicReady=b=>b&&b.status==='published'&&b.assetsReady===true;
export const assetUrl=path=>{if(!/^assets\/[a-z0-9/-]+\.webp$/.test(path))throw Error('Unsafe asset path');return new URL(path,base).href;};
export const bookUrl=slug=>{if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error('Unsafe book ID');return new URL('books/'+slug+'.json',base);};
export async function readRegistry(){const r=await fetch(new URL('registry.json',base));if(!r.ok)throw Error('Registry missing');const o=await r.json();if(!Array.isArray(o.books))throw Error('Invalid registry');return o;}
export async function loadBook(slug){const r=await readRegistry(),entry=r.books.find(b=>b.slug===slug);if(!entry||!(publicReady(entry)||isLocalReview()))throw Error('Not published');const response=await fetch(bookUrl(slug));if(!response.ok)throw Error('Book data missing');const book=await response.json();if(book.slug!==slug||book.pages?.length!==entry.pageCount)throw Error('Book mismatch');return {entry,book};}
const key='smartlibverse_bim_books_v1';
let memory={};
function progressData(){for(const name of ['localStorage','sessionStorage'])try{const raw=window[name].getItem(key);if(raw){const data=JSON.parse(raw);if(data&&typeof data==='object'&&!Array.isArray(data))return data;}}catch{}return memory;}
export function readProgress(slug){const p=progressData()[slug];return p&&typeof p==='object'&&!Array.isArray(p)?p:{};}
export function saveProgress(slug,values){const all={...progressData(),[slug]:{...readProgress(slug),...values}};memory=all;for(const name of ['localStorage','sessionStorage'])try{window[name].setItem(key,JSON.stringify(all));}catch{}}
export function progressCount(slug,max){const p=readProgress(slug);return Array.isArray(p.visited)?new Set(p.visited.filter(v=>Number.isInteger(v)&&v>0&&v<=max)).size:0;}
