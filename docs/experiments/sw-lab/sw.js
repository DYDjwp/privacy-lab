'use strict';
// Only one fixed, same-origin resource in this demo directory is handled.
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);const sample=new URL('./sample.txt',self.registration.scope);if(event.request.method!=='GET'||url.href!==sample.href)return;event.respondWith(new Response('Hello from the local demo service worker.\n',{headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store','x-trace-lab-demo':'local-worker'}}))});
