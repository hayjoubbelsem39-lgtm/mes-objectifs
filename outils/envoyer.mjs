// Ajoute une mise à jour chiffrée à maj.txt : CODE=cle-… node outils/envoyer.mjs maj.json
// maj.json : {"id":{"title":…,"kind":"steps","steps":[…]}}. Le code n'est jamais écrit dans le dépôt.
import{readFileSync,writeFileSync,existsSync}from'node:fs';
const F=new URL('../maj.txt',import.meta.url),raw=Buffer.from(process.env.CODE.slice(4),'base64url'),k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
let envois=[];
if(existsSync(F)){const d=Buffer.from(readFileSync(F,'utf8'),'base64');envois=JSON.parse(Buffer.from(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.subarray(0,12)},k,d.subarray(12))).toString()).envois}
if(process.argv[2])envois.push({n:(envois.at(-1)?.n||0)+1,maj:JSON.parse(readFileSync(process.argv[2],'utf8'))});
// Complété par des espaces pour que la taille du fichier ne dise rien
const t=Buffer.from(JSON.stringify({envois})),p=Buffer.concat([t,Buffer.alloc(Math.ceil(t.length/16384)*16384-t.length,32)]),iv=crypto.getRandomValues(new Uint8Array(12));
writeFileSync(F,Buffer.concat([iv,Buffer.from(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,p))]).toString('base64'));
console.log('envois :',envois.map(e=>e.n).join(' ')||'aucun');
