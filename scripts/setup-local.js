import crypto from 'node:crypto';
import {writeFile} from 'node:fs/promises';
const url=process.env.SKILLSWAP_POSTGRES_URL;
if(!url || !['localhost','127.0.0.1'].includes(new URL(url).hostname)) throw new Error('Provide a loopback SKILLSWAP_POSTGRES_URL for an existing local PostgreSQL database');
await writeFile('.env',`PORT=8790\nPUBLIC_ORIGIN=http://127.0.0.1:8790\nSKILLSWAP_POSTGRES_URL=${url}\nSESSION_SECRET=${crypto.randomBytes(48).toString('hex')}\nLOCAL_DEMO=true\n`,{flag:'wx',mode:0o600});
console.log('Local configuration saved; run npm run db:migrate.');
