var zr=()=>{};var Hr=function(e){let t=[],n=0;for(let r=0;r<e.length;r++){let i=e.charCodeAt(r);i<128?t[n++]=i:i<2048?(t[n++]=i>>6|192,t[n++]=i&63|128):(i&64512)===55296&&r+1<e.length&&(e.charCodeAt(r+1)&64512)===56320?(i=65536+((i&1023)<<10)+(e.charCodeAt(++r)&1023),t[n++]=i>>18|240,t[n++]=i>>12&63|128,t[n++]=i>>6&63|128,t[n++]=i&63|128):(t[n++]=i>>12|224,t[n++]=i>>6&63|128,t[n++]=i&63|128)}return t},Cs=function(e){let t=[],n=0,r=0;for(;n<e.length;){let i=e[n++];if(i<128)t[r++]=String.fromCharCode(i);else if(i>191&&i<224){let s=e[n++];t[r++]=String.fromCharCode((i&31)<<6|s&63)}else if(i>239&&i<365){let s=e[n++],o=e[n++],l=e[n++],p=((i&7)<<18|(s&63)<<12|(o&63)<<6|l&63)-65536;t[r++]=String.fromCharCode(55296+(p>>10)),t[r++]=String.fromCharCode(56320+(p&1023))}else{let s=e[n++],o=e[n++];t[r++]=String.fromCharCode((i&15)<<12|(s&63)<<6|o&63)}}return t.join("")},Wr={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(e,t){if(!Array.isArray(e))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=t?this.byteToCharMapWebSafe_:this.byteToCharMap_,r=[];for(let i=0;i<e.length;i+=3){let s=e[i],o=i+1<e.length,l=o?e[i+1]:0,p=i+2<e.length,g=p?e[i+2]:0,_=s>>2,b=(s&3)<<4|l>>4,N=(l&15)<<2|g>>6,I=g&63;p||(I=64,o||(N=64)),r.push(n[_],n[b],n[N],n[I])}return r.join("")},encodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?btoa(e):this.encodeByteArray(Hr(e),t)},decodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?atob(e):Cs(this.decodeStringToByteArray(e,t))},decodeStringToByteArray(e,t){this.init_();let n=t?this.charToByteMapWebSafe_:this.charToByteMap_,r=[];for(let i=0;i<e.length;){let s=n[e.charAt(i++)],l=i<e.length?n[e.charAt(i)]:0;++i;let g=i<e.length?n[e.charAt(i)]:64;++i;let b=i<e.length?n[e.charAt(i)]:64;if(++i,s==null||l==null||g==null||b==null)throw new yn;let N=s<<2|l>>4;if(r.push(N),g!==64){let I=l<<4&240|g>>2;if(r.push(I),b!==64){let A=g<<6&192|b;r.push(A)}}}return r},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let e=0;e<this.ENCODED_VALS.length;e++)this.byteToCharMap_[e]=this.ENCODED_VALS.charAt(e),this.charToByteMap_[this.byteToCharMap_[e]]=e,this.byteToCharMapWebSafe_[e]=this.ENCODED_VALS_WEBSAFE.charAt(e),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[e]]=e,e>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(e)]=e,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(e)]=e)}}},yn=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},Os=function(e){let t=Hr(e);return Wr.encodeByteArray(t,!0)},Wt=function(e){return Os(e).replace(/\./g,"")},Kr=function(e){try{return Wr.decodeString(e,!0)}catch(t){console.error("base64Decode failed: ",t)}return null};function ks(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}var Ls=()=>ks().__FIREBASE_DEFAULTS__,Ms=()=>{if(typeof process>"u"||typeof process.env>"u")return;let e=process.env.__FIREBASE_DEFAULTS__;if(e)return JSON.parse(e)},Fs=()=>{if(typeof document>"u")return;let e;try{e=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let t=e&&Kr(e[1]);return t&&JSON.parse(t)},Qr=()=>{try{return zr()||Ls()||Ms()||Fs()}catch(e){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${e}`);return}},$s=e=>Qr()?.emulatorHosts?.[e],Jr=e=>{let t=$s(e);if(!t)return;let n=t.lastIndexOf(":");if(n<=0||n+1===t.length)throw new Error(`Invalid host ${t} with no separate hostname and port!`);let r=parseInt(t.substring(n+1),10);return t[0]==="["?[t.substring(1,n-1),r]:[t.substring(0,n),r]},_n=()=>Qr()?.config;var be=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((t,n)=>{this.resolve=t,this.reject=n})}wrapCallback(t){return(n,r)=>{n?this.reject(n):this.resolve(r),typeof t=="function"&&(this.promise.catch(()=>{}),t.length===1?t(n):t(n,r))}}};function Yr(e,t){if(e.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');let n={alg:"none",type:"JWT"},r=t||"demo-project",i=e.iat||0,s=e.sub||e.user_id;if(!s)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");let o={iss:`https://securetoken.google.com/${r}`,aud:r,iat:i,exp:i+3600,auth_time:i,sub:s,user_id:s,firebase:{sign_in_provider:"custom",identities:{}},...e};return[Wt(JSON.stringify(n)),Wt(JSON.stringify(o)),""].join(".")}function Xr(){try{return typeof indexedDB=="object"}catch{return!1}}function Zr(){return new Promise((e,t)=>{try{let n=!0,r="validate-browser-context-for-indexeddb-analytics-module",i=self.indexedDB.open(r);i.onsuccess=()=>{i.result.close(),n||self.indexedDB.deleteDatabase(r),e(!0)},i.onupgradeneeded=()=>{n=!1},i.onerror=()=>{t(i.error?.message||"")}}catch(n){t(n)}})}var Us="FirebaseError",it=class e extends Error{constructor(t,n,r){super(n),this.code=t,this.customData=r,this.name=Us,Object.setPrototypeOf(this,e.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Kt.prototype.create)}},Kt=class{constructor(t,n,r){this.service=t,this.serviceName=n,this.errors=r}create(t,...n){let r=n[0]||{},i=`${this.service}/${t}`,s=this.errors[t],o=s?js(s,r):"Error",l=`${this.serviceName}: ${o} (${i}).`;return new it(i,l,r)}};function js(e,t){try{let n=0,r="";for(;n<e.length;){let i=e.indexOf("{$",n);if(i===-1){r+=e.substring(n);break}let s=e.indexOf("}",i+2);if(s===-1){r+=e.substring(n);break}let o=e.substring(i+2,s),l=t[o];r+=e.substring(n,i)+(l!=null?String(l):`<${o}?>`),n=s+1}return r}catch{return e}}function gt(e,t){if(e===t)return!0;let n=Object.keys(e),r=Object.keys(t);for(let i of n){if(!r.includes(i))return!1;let s=e[i],o=t[i];if(Gr(s)&&Gr(o)){if(!gt(s,o))return!1}else if(s!==o)return!1}for(let i of r)if(!n.includes(i))return!1;return!0}function Gr(e){return e!==null&&typeof e=="object"}var $a=4*60*60*1e3;function yt(e){return e&&e._delegate?e._delegate:e}function bn(e){try{return(e.startsWith("http://")||e.startsWith("https://")?new URL(e).hostname:e).endsWith(".cloudworkstations.dev")}catch{return!1}}async function ti(e){return(await fetch(e,{credentials:"include"})).ok}var st=class{constructor(t,n,r){this.name=t,this.instanceFactory=n,this.type=r,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(t){return this.instantiationMode=t,this}setMultipleInstances(t){return this.multipleInstances=t,this}setServiceProps(t){return this.serviceProps=t,this}setInstanceCreatedCallback(t){return this.onInstanceCreated=t,this}};var _t="[DEFAULT]";var wn=class{constructor(t,n){this.name=t,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(t){let n=this.normalizeInstanceIdentifier(t);if(!this.instancesDeferred.has(n)){let r=new be;if(this.instancesDeferred.set(n,r),this.isInitialized(n)||this.shouldAutoInitialize())try{let i=this.getOrInitializeService({instanceIdentifier:n});i&&r.resolve(i)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(t){let n=this.normalizeInstanceIdentifier(t?.identifier),r=t?.optional??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(i){if(r)return null;throw i}else{if(r)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(t){if(t.name!==this.name)throw Error(`Mismatching Component ${t.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=t,!!this.shouldAutoInitialize()){if(qs(t))try{this.getOrInitializeService({instanceIdentifier:_t})}catch{}for(let[n,r]of this.instancesDeferred.entries()){let i=this.normalizeInstanceIdentifier(n);try{let s=this.getOrInitializeService({instanceIdentifier:i});r.resolve(s)}catch{}}}}clearInstance(t=_t){this.instancesDeferred.delete(t),this.instancesOptions.delete(t),this.instances.delete(t)}async delete(){let t=Array.from(this.instances.values());await Promise.all([...t.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...t.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(t=_t){return this.instances.has(t)}getOptions(t=_t){return this.instancesOptions.get(t)||{}}initialize(t={}){let{options:n={}}=t,r=this.normalizeInstanceIdentifier(t.instanceIdentifier);if(this.isInitialized(r))throw Error(`${this.name}(${r}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let i=this.getOrInitializeService({instanceIdentifier:r,options:n});for(let[s,o]of this.instancesDeferred.entries()){let l=this.normalizeInstanceIdentifier(s);r===l&&o.resolve(i)}return i}onInit(t,n){let r=this.normalizeInstanceIdentifier(n),i=this.onInitCallbacks.get(r)??new Set;i.add(t),this.onInitCallbacks.set(r,i);let s=this.instances.get(r);return s&&t(s,r),()=>{i.delete(t)}}invokeOnInitCallbacks(t,n){let r=this.onInitCallbacks.get(n);if(r)for(let i of r)try{i(t,n)}catch{}}getOrInitializeService({instanceIdentifier:t,options:n={}}){let r=this.instances.get(t);if(!r&&this.component&&(r=this.component.instanceFactory(this.container,{instanceIdentifier:Bs(t),options:n}),this.instances.set(t,r),this.instancesOptions.set(t,n),this.invokeOnInitCallbacks(r,t),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,t,r)}catch{}return r||null}normalizeInstanceIdentifier(t=_t){return this.component?this.component.multipleInstances?t:_t:t}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function Bs(e){return e===_t?void 0:e}function qs(e){return e.instantiationMode==="EAGER"}var we=class{constructor(t){this.name=t,this.providers=new Map}addComponent(t){let n=this.getProvider(t.name);if(n.isComponentSet())throw new Error(`Component ${t.name} has already been registered with ${this.name}`);n.setComponent(t)}addOrOverwriteComponent(t){this.getProvider(t.name).isComponentSet()&&this.providers.delete(t.name),this.addComponent(t)}getProvider(t){if(this.providers.has(t))return this.providers.get(t);let n=new wn(t,this);return this.providers.set(t,n),n}getProviders(){return Array.from(this.providers.values())}};var zs=[],S;(function(e){e[e.DEBUG=0]="DEBUG",e[e.VERBOSE=1]="VERBOSE",e[e.INFO=2]="INFO",e[e.WARN=3]="WARN",e[e.ERROR=4]="ERROR",e[e.SILENT=5]="SILENT"})(S||(S={}));var Gs={debug:S.DEBUG,verbose:S.VERBOSE,info:S.INFO,warn:S.WARN,error:S.ERROR,silent:S.SILENT},Hs=S.INFO,Ws={[S.DEBUG]:"log",[S.VERBOSE]:"log",[S.INFO]:"info",[S.WARN]:"warn",[S.ERROR]:"error"},Ks=(e,t,...n)=>{if(t<e.logLevel)return;let r=new Date().toISOString(),i=Ws[t];if(i)console[i](`[${r}]  ${e.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${t})`)},St=class{constructor(t){this.name=t,this._logLevel=Hs,this._logHandler=Ks,this._userLogHandler=null,zs.push(this)}get logLevel(){return this._logLevel}set logLevel(t){if(!(t in S))throw new TypeError(`Invalid value "${t}" assigned to \`logLevel\``);this._logLevel=t}setLogLevel(t){this._logLevel=typeof t=="string"?Gs[t]:t}get logHandler(){return this._logHandler}set logHandler(t){if(typeof t!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=t}get userLogHandler(){return this._userLogHandler}set userLogHandler(t){this._userLogHandler=t}debug(...t){this._userLogHandler&&this._userLogHandler(this,S.DEBUG,...t),this._logHandler(this,S.DEBUG,...t)}log(...t){this._userLogHandler&&this._userLogHandler(this,S.VERBOSE,...t),this._logHandler(this,S.VERBOSE,...t)}info(...t){this._userLogHandler&&this._userLogHandler(this,S.INFO,...t),this._logHandler(this,S.INFO,...t)}warn(...t){this._userLogHandler&&this._userLogHandler(this,S.WARN,...t),this._logHandler(this,S.WARN,...t)}error(...t){this._userLogHandler&&this._userLogHandler(this,S.ERROR,...t),this._logHandler(this,S.ERROR,...t)}};var Qs=(e,t)=>t.some(n=>e instanceof n),ei,ni;function Js(){return ei||(ei=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Ys(){return ni||(ni=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var ri=new WeakMap,vn=new WeakMap,ii=new WeakMap,En=new WeakMap,In=new WeakMap;function Xs(e){let t=new Promise((n,r)=>{let i=()=>{e.removeEventListener("success",s),e.removeEventListener("error",o)},s=()=>{n(X(e.result)),i()},o=()=>{r(e.error),i()};e.addEventListener("success",s),e.addEventListener("error",o)});return t.then(n=>{n instanceof IDBCursor&&ri.set(n,e)}).catch(()=>{}),In.set(t,e),t}function Zs(e){if(vn.has(e))return;let t=new Promise((n,r)=>{let i=()=>{e.removeEventListener("complete",s),e.removeEventListener("error",o),e.removeEventListener("abort",o)},s=()=>{n(),i()},o=()=>{r(e.error||new DOMException("AbortError","AbortError")),i()};e.addEventListener("complete",s),e.addEventListener("error",o),e.addEventListener("abort",o)});vn.set(e,t)}var An={get(e,t,n){if(e instanceof IDBTransaction){if(t==="done")return vn.get(e);if(t==="objectStoreNames")return e.objectStoreNames||ii.get(e);if(t==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return X(e[t])},set(e,t,n){return e[t]=n,!0},has(e,t){return e instanceof IDBTransaction&&(t==="done"||t==="store")?!0:t in e}};function si(e){An=e(An)}function to(e){return e===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(t,...n){let r=e.call(Ee(this),t,...n);return ii.set(r,t.sort?t.sort():[t]),X(r)}:Ys().includes(e)?function(...t){return e.apply(Ee(this),t),X(ri.get(this))}:function(...t){return X(e.apply(Ee(this),t))}}function eo(e){return typeof e=="function"?to(e):(e instanceof IDBTransaction&&Zs(e),Qs(e,Js())?new Proxy(e,An):e)}function X(e){if(e instanceof IDBRequest)return Xs(e);if(En.has(e))return En.get(e);let t=eo(e);return t!==e&&(En.set(e,t),In.set(t,e)),t}var Ee=e=>In.get(e);function ai(e,t,{blocked:n,upgrade:r,blocking:i,terminated:s}={}){let o=indexedDB.open(e,t),l=X(o);return r&&o.addEventListener("upgradeneeded",p=>{r(X(o.result),p.oldVersion,p.newVersion,X(o.transaction),p)}),n&&o.addEventListener("blocked",p=>n(p.oldVersion,p.newVersion,p)),l.then(p=>{s&&p.addEventListener("close",()=>s()),i&&p.addEventListener("versionchange",g=>i(g.oldVersion,g.newVersion,g))}).catch(()=>{}),l}var no=["get","getKey","getAll","getAllKeys","count"],ro=["put","add","delete","clear"],Tn=new Map;function oi(e,t){if(!(e instanceof IDBDatabase&&!(t in e)&&typeof t=="string"))return;if(Tn.get(t))return Tn.get(t);let n=t.replace(/FromIndex$/,""),r=t!==n,i=ro.includes(n);if(!(n in(r?IDBIndex:IDBObjectStore).prototype)||!(i||no.includes(n)))return;let s=async function(o,...l){let p=this.transaction(o,i?"readwrite":"readonly"),g=p.store;return r&&(g=g.index(l.shift())),(await Promise.all([g[n](...l),i&&p.done]))[0]};return Tn.set(t,s),s}si(e=>({...e,get:(t,n,r)=>oi(t,n)||e.get(t,n,r),has:(t,n)=>!!oi(t,n)||e.has(t,n)}));var Nn=class{constructor(t){this.container=t}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(io(n)){let r=n.getImmediate();return`${r.library}/${r.version}`}else return null}).filter(n=>n).join(" ")}};function io(e){return e.getComponent()?.type==="VERSION"}var Sn="@firebase/app",ci="0.16.7";var at=new St("@firebase/app"),so="@firebase/app-compat",oo="@firebase/analytics-compat",ao="@firebase/analytics",co="@firebase/app-check-compat",uo="@firebase/app-check",lo="@firebase/auth",fo="@firebase/auth-compat",ho="@firebase/crashlytics",po="@firebase/database",mo="@firebase/data-connect",go="@firebase/database-compat",yo="@firebase/functions",_o="@firebase/functions-compat",bo="@firebase/installations",wo="@firebase/installations-compat",Eo="@firebase/messaging",vo="@firebase/messaging-compat",Ao="@firebase/performance",Io="@firebase/performance-compat",To="@firebase/remote-config",xo="@firebase/remote-config-compat",No="@firebase/storage",So="@firebase/storage-compat",Vo="@firebase/firestore",Do="@firebase/ai",Ro="@firebase/firestore-compat",Po="firebase",Co="13.4.0";var Vn="[DEFAULT]",Oo={[Sn]:"fire-core",[so]:"fire-core-compat",[ao]:"fire-analytics",[oo]:"fire-analytics-compat",[uo]:"fire-app-check",[co]:"fire-app-check-compat",[lo]:"fire-auth",[fo]:"fire-auth-compat",[ho]:"fire-cls",[po]:"fire-rtdb",[mo]:"fire-data-connect",[go]:"fire-rtdb-compat",[yo]:"fire-fn",[_o]:"fire-fn-compat",[bo]:"fire-iid",[wo]:"fire-iid-compat",[Eo]:"fire-fcm",[vo]:"fire-fcm-compat",[Ao]:"fire-perf",[Io]:"fire-perf-compat",[To]:"fire-rc",[xo]:"fire-rc-compat",[No]:"fire-gcs",[So]:"fire-gcs-compat",[Vo]:"fire-fst",[Ro]:"fire-fst-compat",[Do]:"fire-vertex","fire-js":"fire-js",[Po]:"fire-js-all"};var ve=new Map,ko=new Map,Dn=new Map;function ui(e,t){try{e.container.addComponent(t)}catch(n){at.debug(`Component ${t.name} failed to register with FirebaseApp ${e.name}`,n)}}function Qt(e){let t=e.name;if(Dn.has(t))return at.debug(`There were multiple attempts to register component ${t}.`),!1;Dn.set(t,e);for(let n of ve.values())ui(n,e);for(let n of ko.values())ui(n,e);return!0}function di(e,t){let n=e.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),e.container.getProvider(t)}function pi(e){return e==null?!1:e.settings!==void 0}var Lo={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},ot=new Kt("app","Firebase",Lo);var Rn=class{constructor(t,n,r){this._isDeleted=!1,this._options={...t},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=r,this.container.addComponent(new st("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(t){this.checkDestroyed(),this._automaticDataCollectionEnabled=t}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(t){this._isDeleted=t}checkDestroyed(){if(this.isDeleted)throw ot.create("app-deleted",{appName:this._name})}};var mi=Co;function On(e,t={}){let n=e;typeof t!="object"&&(t={name:t});let r={name:Vn,automaticDataCollectionEnabled:!0,...t},i=r.name;if(typeof i!="string"||!i)throw ot.create("bad-app-name",{appName:String(i)});if(n||(n=_n()),!n)throw ot.create("no-options");let s=ve.get(i);if(s)if(gt(n,s.options)){if(gt(r,s.config))return s;throw ot.create("duplicate-app",{appName:i,mismatchedParam:"config",oldValue:JSON.stringify(s.config),newValue:JSON.stringify(r)})}else throw ot.create("duplicate-app",{appName:i,mismatchedParam:"options",oldValue:JSON.stringify(s.options),newValue:JSON.stringify(n)});let o=new we(i);for(let p of Dn.values())o.addComponent(p);let l=new Rn(n,r,o);return ve.set(i,l),l}function gi(e=Vn){let t=ve.get(e);if(!t&&e===Vn&&_n())return On();if(!t)throw ot.create("no-app",{appName:e});return t}function lt(e,t,n){let r=Oo[e]??e;n&&(r+=`-${n}`);let i=r.match(/\s|\//),s=t.match(/\s|\//);if(i||s){let o=[`Unable to register library "${r}" with version "${t}":`];i&&o.push(`library name "${r}" contains illegal characters (whitespace or "/")`),i&&s&&o.push("and"),s&&o.push(`version name "${t}" contains illegal characters (whitespace or "/")`),at.warn(o.join(" "));return}Qt(new st(`${r}-version`,()=>({library:r,version:t}),"VERSION"))}var Mo="firebase-heartbeat-database",Fo=1,Jt="firebase-heartbeat-store",xn=null;function yi(){return xn||(xn=ai(Mo,Fo,{upgrade:(e,t)=>{switch(t){case 0:try{e.createObjectStore(Jt)}catch(n){console.warn(n)}}}}).catch(e=>{throw ot.create("idb-open",{originalErrorMessage:e.message})})),xn}async function $o(e){try{let n=(await yi()).transaction(Jt),r=await n.objectStore(Jt).get(_i(e));return await n.done,r}catch(t){if(t instanceof it)at.warn(t.message);else{let n=ot.create("idb-get",{originalErrorMessage:t?.message});at.warn(n.message)}}}async function li(e,t){try{let r=(await yi()).transaction(Jt,"readwrite");await r.objectStore(Jt).put(t,_i(e)),await r.done}catch(n){if(n instanceof it)at.warn(n.message);else{let r=ot.create("idb-set",{originalErrorMessage:n?.message});at.warn(r.message)}}}function _i(e){return`${e.name}!${e.options.appId}`}var Uo=1024,jo=30,Pn=class{constructor(t){this.container=t,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new Cn(n),this._heartbeatsCachePromise=this._storage.read().then(r=>(this._heartbeatsCache=r,r))}async triggerHeartbeat(){try{let n=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=fi();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(i=>i.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:n}),this._heartbeatsCache.heartbeats.length>jo){let i=qo(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(i,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(t){at.warn(t)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";let t=fi(),{heartbeatsToSend:n,unsentEntries:r}=Bo(this._heartbeatsCache.heartbeats),i=Wt(JSON.stringify({version:2,heartbeats:n}));return this._heartbeatsCache.lastSentHeartbeatDate=t,r.length>0?(this._heartbeatsCache.heartbeats=r,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),i}catch(t){return at.warn(t),""}}};function fi(){return new Date().toISOString().substring(0,10)}function Bo(e,t=Uo){let n=[],r=e.slice();for(let i of e){let s=n.find(o=>o.agent===i.agent);if(s){if(s.dates.push(i.date),hi(n)>t){s.dates.pop();break}}else if(n.push({agent:i.agent,dates:[i.date]}),hi(n)>t){n.pop();break}r=r.slice(1)}return{heartbeatsToSend:n,unsentEntries:r}}var Cn=class{constructor(t){this.app=t,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Xr()?Zr().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await $o(this.app);return n?.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(t){if(await this._canUseIndexedDBPromise){let r=await this.read();return li(this.app,{lastSentHeartbeatDate:t.lastSentHeartbeatDate??r.lastSentHeartbeatDate,heartbeats:t.heartbeats})}else return}async add(t){if(await this._canUseIndexedDBPromise){let r=await this.read();return li(this.app,{lastSentHeartbeatDate:t.lastSentHeartbeatDate??r.lastSentHeartbeatDate,heartbeats:[...r.heartbeats,...t.heartbeats]})}else return}};function hi(e){return Wt(JSON.stringify({version:2,heartbeats:e})).length}function qo(e){if(e.length===0)return-1;let t=0,n=e[0].date;for(let r=1;r<e.length;r++)e[r].date<n&&(n=e[r].date,t=r);return t}function zo(e){Qt(new st("platform-logger",t=>new Nn(t),"PRIVATE")),Qt(new st("heartbeat",t=>new Pn(t),"PRIVATE")),lt(Sn,ci,e),lt(Sn,ci,"esm2020"),lt("fire-js","")}zo("");var Go="firebase",Ho="13.4.0";lt(Go,Ho,"app");var bi=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{},wi={};var kn,Wo;(function(){var e;function t(f,a){function u(){}u.prototype=a.prototype,f.F=a.prototype,f.prototype=new u,f.prototype.constructor=f,f.D=function(d,h,m){for(var c=Array(arguments.length-2),mt=2;mt<arguments.length;mt++)c[mt-2]=arguments[mt];return a.prototype[h].apply(d,c)}}function n(){this.blockSize=-1}function r(){this.blockSize=-1,this.blockSize=64,this.g=Array(4),this.C=Array(this.blockSize),this.o=this.h=0,this.u()}t(r,n),r.prototype.u=function(){this.g[0]=1732584193,this.g[1]=4023233417,this.g[2]=2562383102,this.g[3]=271733878,this.o=this.h=0};function i(f,a,u){u||(u=0);let d=Array(16);if(typeof a=="string")for(var h=0;h<16;++h)d[h]=a.charCodeAt(u++)|a.charCodeAt(u++)<<8|a.charCodeAt(u++)<<16|a.charCodeAt(u++)<<24;else for(h=0;h<16;++h)d[h]=a[u++]|a[u++]<<8|a[u++]<<16|a[u++]<<24;a=f.g[0],u=f.g[1],h=f.g[2];let m=f.g[3],c;c=a+(m^u&(h^m))+d[0]+3614090360&4294967295,a=u+(c<<7&4294967295|c>>>25),c=m+(h^a&(u^h))+d[1]+3905402710&4294967295,m=a+(c<<12&4294967295|c>>>20),c=h+(u^m&(a^u))+d[2]+606105819&4294967295,h=m+(c<<17&4294967295|c>>>15),c=u+(a^h&(m^a))+d[3]+3250441966&4294967295,u=h+(c<<22&4294967295|c>>>10),c=a+(m^u&(h^m))+d[4]+4118548399&4294967295,a=u+(c<<7&4294967295|c>>>25),c=m+(h^a&(u^h))+d[5]+1200080426&4294967295,m=a+(c<<12&4294967295|c>>>20),c=h+(u^m&(a^u))+d[6]+2821735955&4294967295,h=m+(c<<17&4294967295|c>>>15),c=u+(a^h&(m^a))+d[7]+4249261313&4294967295,u=h+(c<<22&4294967295|c>>>10),c=a+(m^u&(h^m))+d[8]+1770035416&4294967295,a=u+(c<<7&4294967295|c>>>25),c=m+(h^a&(u^h))+d[9]+2336552879&4294967295,m=a+(c<<12&4294967295|c>>>20),c=h+(u^m&(a^u))+d[10]+4294925233&4294967295,h=m+(c<<17&4294967295|c>>>15),c=u+(a^h&(m^a))+d[11]+2304563134&4294967295,u=h+(c<<22&4294967295|c>>>10),c=a+(m^u&(h^m))+d[12]+1804603682&4294967295,a=u+(c<<7&4294967295|c>>>25),c=m+(h^a&(u^h))+d[13]+4254626195&4294967295,m=a+(c<<12&4294967295|c>>>20),c=h+(u^m&(a^u))+d[14]+2792965006&4294967295,h=m+(c<<17&4294967295|c>>>15),c=u+(a^h&(m^a))+d[15]+1236535329&4294967295,u=h+(c<<22&4294967295|c>>>10),c=a+(h^m&(u^h))+d[1]+4129170786&4294967295,a=u+(c<<5&4294967295|c>>>27),c=m+(u^h&(a^u))+d[6]+3225465664&4294967295,m=a+(c<<9&4294967295|c>>>23),c=h+(a^u&(m^a))+d[11]+643717713&4294967295,h=m+(c<<14&4294967295|c>>>18),c=u+(m^a&(h^m))+d[0]+3921069994&4294967295,u=h+(c<<20&4294967295|c>>>12),c=a+(h^m&(u^h))+d[5]+3593408605&4294967295,a=u+(c<<5&4294967295|c>>>27),c=m+(u^h&(a^u))+d[10]+38016083&4294967295,m=a+(c<<9&4294967295|c>>>23),c=h+(a^u&(m^a))+d[15]+3634488961&4294967295,h=m+(c<<14&4294967295|c>>>18),c=u+(m^a&(h^m))+d[4]+3889429448&4294967295,u=h+(c<<20&4294967295|c>>>12),c=a+(h^m&(u^h))+d[9]+568446438&4294967295,a=u+(c<<5&4294967295|c>>>27),c=m+(u^h&(a^u))+d[14]+3275163606&4294967295,m=a+(c<<9&4294967295|c>>>23),c=h+(a^u&(m^a))+d[3]+4107603335&4294967295,h=m+(c<<14&4294967295|c>>>18),c=u+(m^a&(h^m))+d[8]+1163531501&4294967295,u=h+(c<<20&4294967295|c>>>12),c=a+(h^m&(u^h))+d[13]+2850285829&4294967295,a=u+(c<<5&4294967295|c>>>27),c=m+(u^h&(a^u))+d[2]+4243563512&4294967295,m=a+(c<<9&4294967295|c>>>23),c=h+(a^u&(m^a))+d[7]+1735328473&4294967295,h=m+(c<<14&4294967295|c>>>18),c=u+(m^a&(h^m))+d[12]+2368359562&4294967295,u=h+(c<<20&4294967295|c>>>12),c=a+(u^h^m)+d[5]+4294588738&4294967295,a=u+(c<<4&4294967295|c>>>28),c=m+(a^u^h)+d[8]+2272392833&4294967295,m=a+(c<<11&4294967295|c>>>21),c=h+(m^a^u)+d[11]+1839030562&4294967295,h=m+(c<<16&4294967295|c>>>16),c=u+(h^m^a)+d[14]+4259657740&4294967295,u=h+(c<<23&4294967295|c>>>9),c=a+(u^h^m)+d[1]+2763975236&4294967295,a=u+(c<<4&4294967295|c>>>28),c=m+(a^u^h)+d[4]+1272893353&4294967295,m=a+(c<<11&4294967295|c>>>21),c=h+(m^a^u)+d[7]+4139469664&4294967295,h=m+(c<<16&4294967295|c>>>16),c=u+(h^m^a)+d[10]+3200236656&4294967295,u=h+(c<<23&4294967295|c>>>9),c=a+(u^h^m)+d[13]+681279174&4294967295,a=u+(c<<4&4294967295|c>>>28),c=m+(a^u^h)+d[0]+3936430074&4294967295,m=a+(c<<11&4294967295|c>>>21),c=h+(m^a^u)+d[3]+3572445317&4294967295,h=m+(c<<16&4294967295|c>>>16),c=u+(h^m^a)+d[6]+76029189&4294967295,u=h+(c<<23&4294967295|c>>>9),c=a+(u^h^m)+d[9]+3654602809&4294967295,a=u+(c<<4&4294967295|c>>>28),c=m+(a^u^h)+d[12]+3873151461&4294967295,m=a+(c<<11&4294967295|c>>>21),c=h+(m^a^u)+d[15]+530742520&4294967295,h=m+(c<<16&4294967295|c>>>16),c=u+(h^m^a)+d[2]+3299628645&4294967295,u=h+(c<<23&4294967295|c>>>9),c=a+(h^(u|~m))+d[0]+4096336452&4294967295,a=u+(c<<6&4294967295|c>>>26),c=m+(u^(a|~h))+d[7]+1126891415&4294967295,m=a+(c<<10&4294967295|c>>>22),c=h+(a^(m|~u))+d[14]+2878612391&4294967295,h=m+(c<<15&4294967295|c>>>17),c=u+(m^(h|~a))+d[5]+4237533241&4294967295,u=h+(c<<21&4294967295|c>>>11),c=a+(h^(u|~m))+d[12]+1700485571&4294967295,a=u+(c<<6&4294967295|c>>>26),c=m+(u^(a|~h))+d[3]+2399980690&4294967295,m=a+(c<<10&4294967295|c>>>22),c=h+(a^(m|~u))+d[10]+4293915773&4294967295,h=m+(c<<15&4294967295|c>>>17),c=u+(m^(h|~a))+d[1]+2240044497&4294967295,u=h+(c<<21&4294967295|c>>>11),c=a+(h^(u|~m))+d[8]+1873313359&4294967295,a=u+(c<<6&4294967295|c>>>26),c=m+(u^(a|~h))+d[15]+4264355552&4294967295,m=a+(c<<10&4294967295|c>>>22),c=h+(a^(m|~u))+d[6]+2734768916&4294967295,h=m+(c<<15&4294967295|c>>>17),c=u+(m^(h|~a))+d[13]+1309151649&4294967295,u=h+(c<<21&4294967295|c>>>11),c=a+(h^(u|~m))+d[4]+4149444226&4294967295,a=u+(c<<6&4294967295|c>>>26),c=m+(u^(a|~h))+d[11]+3174756917&4294967295,m=a+(c<<10&4294967295|c>>>22),c=h+(a^(m|~u))+d[2]+718787259&4294967295,h=m+(c<<15&4294967295|c>>>17),c=u+(m^(h|~a))+d[9]+3951481745&4294967295,f.g[0]=f.g[0]+a&4294967295,f.g[1]=f.g[1]+(h+(c<<21&4294967295|c>>>11))&4294967295,f.g[2]=f.g[2]+h&4294967295,f.g[3]=f.g[3]+m&4294967295}r.prototype.v=function(f,a){a===void 0&&(a=f.length);let u=a-this.blockSize,d=this.C,h=this.h,m=0;for(;m<a;){if(h==0)for(;m<=u;)i(this,f,m),m+=this.blockSize;if(typeof f=="string"){for(;m<a;)if(d[h++]=f.charCodeAt(m++),h==this.blockSize){i(this,d),h=0;break}}else for(;m<a;)if(d[h++]=f[m++],h==this.blockSize){i(this,d),h=0;break}}this.h=h,this.o+=a},r.prototype.A=function(){var f=Array((this.h<56?this.blockSize:this.blockSize*2)-this.h);f[0]=128;for(var a=1;a<f.length-8;++a)f[a]=0;a=this.o*8;for(var u=f.length-8;u<f.length;++u)f[u]=a&255,a/=256;for(this.v(f),f=Array(16),a=0,u=0;u<4;++u)for(let d=0;d<32;d+=8)f[a++]=this.g[u]>>>d&255;return f};function s(f,a){var u=l;return Object.prototype.hasOwnProperty.call(u,f)?u[f]:u[f]=a(f)}function o(f,a){this.h=a;let u=[],d=!0;for(let h=f.length-1;h>=0;h--){let m=f[h]|0;d&&m==a||(u[h]=m,d=!1)}this.g=u}var l={};function p(f){return-128<=f&&f<128?s(f,function(a){return new o([a|0],a<0?-1:0)}):new o([f|0],f<0?-1:0)}function g(f){if(isNaN(f)||!isFinite(f))return b;if(f<0)return P(g(-f));let a=[],u=1;for(let d=0;f>=u;d++)a[d]=f/u|0,u*=4294967296;return new o(a,0)}function _(f,a){if(f.length==0)throw Error("number format error: empty string");if(a=a||10,a<2||36<a)throw Error("radix out of range: "+a);if(f.charAt(0)=="-")return P(_(f.substring(1),a));if(f.indexOf("-")>=0)throw Error('number format error: interior "-" character');let u=g(Math.pow(a,8)),d=b;for(let m=0;m<f.length;m+=8){var h=Math.min(8,f.length-m);let c=parseInt(f.substring(m,m+h),a);h<8?(h=g(Math.pow(a,h)),d=d.j(h).add(g(c))):(d=d.j(u),d=d.add(g(c)))}return d}var b=p(0),N=p(1),I=p(16777216);e=o.prototype,e.m=function(){if(L(this))return-P(this).m();let f=0,a=1;for(let u=0;u<this.g.length;u++){let d=this.i(u);f+=(d>=0?d:4294967296+d)*a,a*=4294967296}return f},e.toString=function(f){if(f=f||10,f<2||36<f)throw Error("radix out of range: "+f);if(A(this))return"0";if(L(this))return"-"+P(this).toString(f);let a=g(Math.pow(f,6));var u=this;let d="";for(;;){let h=_e(u,a).g;u=ge(u,h.j(a));let m=((u.g.length>0?u.g[0]:u.h)>>>0).toString(f);if(u=h,A(u))return m+d;for(;m.length<6;)m="0"+m;d=m+d}},e.i=function(f){return f<0?0:f<this.g.length?this.g[f]:this.h};function A(f){if(f.h!=0)return!1;for(let a=0;a<f.g.length;a++)if(f.g[a]!=0)return!1;return!0}function L(f){return f.h==-1}e.l=function(f){return f=ge(this,f),L(f)?-1:A(f)?0:1};function P(f){let a=f.g.length,u=[];for(let d=0;d<a;d++)u[d]=~f.g[d];return new o(u,~f.h).add(N)}e.abs=function(){return L(this)?P(this):this},e.add=function(f){let a=Math.max(this.g.length,f.g.length),u=[],d=0;for(let h=0;h<=a;h++){let m=d+(this.i(h)&65535)+(f.i(h)&65535),c=(m>>>16)+(this.i(h)>>>16)+(f.i(h)>>>16);d=c>>>16,m&=65535,c&=65535,u[h]=c<<16|m}return new o(u,u[u.length-1]&-2147483648?-1:0)};function ge(f,a){return f.add(P(a))}e.j=function(f){if(A(this)||A(f))return b;if(L(this))return L(f)?P(this).j(P(f)):P(P(this).j(f));if(L(f))return P(this.j(P(f)));if(this.l(I)<0&&f.l(I)<0)return g(this.m()*f.m());let a=this.g.length+f.g.length,u=[];for(var d=0;d<2*a;d++)u[d]=0;for(d=0;d<this.g.length;d++)for(let h=0;h<f.g.length;h++){let m=this.i(d)>>>16,c=this.i(d)&65535,mt=f.i(h)>>>16,qr=f.i(h)&65535;u[2*d+2*h]+=c*qr,ye(u,2*d+2*h),u[2*d+2*h+1]+=m*qr,ye(u,2*d+2*h+1),u[2*d+2*h+1]+=c*mt,ye(u,2*d+2*h+1),u[2*d+2*h+2]+=m*mt,ye(u,2*d+2*h+2)}for(f=0;f<a;f++)u[f]=u[2*f+1]<<16|u[2*f];for(f=a;f<2*a;f++)u[f]=0;return new o(u,0)};function ye(f,a){for(;(f[a]&65535)!=f[a];)f[a+1]+=f[a]>>>16,f[a]&=65535,a++}function Ht(f,a){this.g=f,this.h=a}function _e(f,a){if(A(a))throw Error("division by zero");if(A(f))return new Ht(b,b);if(L(f))return a=_e(P(f),a),new Ht(P(a.g),P(a.h));if(L(a))return a=_e(f,P(a)),new Ht(P(a.g),a.h);if(f.g.length>30){if(L(f)||L(a))throw Error("slowDivide_ only works with positive integers.");for(var u=N,d=a;d.l(f)<=0;)u=Br(u),d=Br(d);var h=Nt(u,1),m=Nt(d,1);for(d=Nt(d,2),u=Nt(u,2);!A(d);){var c=m.add(d);c.l(f)<=0&&(h=h.add(u),m=c),d=Nt(d,1),u=Nt(u,1)}return a=ge(f,h.j(a)),new Ht(h,a)}for(h=b;f.l(a)>=0;){for(u=Math.max(1,Math.floor(f.m()/a.m())),d=Math.ceil(Math.log(u)/Math.LN2),d=d<=48?1:Math.pow(2,d-48),m=g(u),c=m.j(a);L(c)||c.l(f)>0;)u-=d,m=g(u),c=m.j(a);A(m)&&(m=N),h=h.add(m),f=ge(f,c)}return new Ht(h,f)}e.B=function(f){return _e(this,f).h},e.and=function(f){let a=Math.max(this.g.length,f.g.length),u=[];for(let d=0;d<a;d++)u[d]=this.i(d)&f.i(d);return new o(u,this.h&f.h)},e.or=function(f){let a=Math.max(this.g.length,f.g.length),u=[];for(let d=0;d<a;d++)u[d]=this.i(d)|f.i(d);return new o(u,this.h|f.h)},e.xor=function(f){let a=Math.max(this.g.length,f.g.length),u=[];for(let d=0;d<a;d++)u[d]=this.i(d)^f.i(d);return new o(u,this.h^f.h)};function Br(f){let a=f.g.length+1,u=[];for(let d=0;d<a;d++)u[d]=f.i(d)<<1|f.i(d-1)>>>31;return new o(u,f.h)}function Nt(f,a){let u=a>>5;a%=32;let d=f.g.length-u,h=[];for(let m=0;m<d;m++)h[m]=a>0?f.i(m+u)>>>a|f.i(m+u+1)<<32-a:f.i(m+u);return new o(h,f.h)}r.prototype.digest=r.prototype.A,r.prototype.reset=r.prototype.u,r.prototype.update=r.prototype.v,Wo=wi.Md5=r,o.prototype.add=o.prototype.add,o.prototype.multiply=o.prototype.j,o.prototype.modulo=o.prototype.B,o.prototype.compare=o.prototype.l,o.prototype.toNumber=o.prototype.m,o.prototype.toString=o.prototype.toString,o.prototype.getBits=o.prototype.i,o.fromNumber=g,o.fromString=_,kn=wi.Integer=o}).apply(typeof bi<"u"?bi:typeof self<"u"?self:typeof window<"u"?window:{});function F(e,t,n,r){if(n==="a"&&!r)throw new TypeError("Private accessor was defined without a getter");if(typeof t=="function"?e!==t||!r:!t.has(e))throw new TypeError("Cannot read private member from an object whose class did not declare it");return n==="m"?r:n==="a"?r.call(e):r?r.value:t.get(e)}var q=class{constructor(t){this.uid=t}isAuthenticated(){return this.uid!=null}toKey(){return this.isAuthenticated()?"uid:"+this.uid:"anonymous-user"}isEqual(t){return t.uid===this.uid}};q.UNAUTHENTICATED=new q(null),q.GOOGLE_CREDENTIALS=new q("google-credentials-uid"),q.FIRST_PARTY=new q("first-party-uid"),q.MOCK_USER=new q("mock-user");var Bt="13.3.0";function Ui(e){Bt=e}var Ct=new St("@firebase/firestore");function te(e,...t){if(Ct.logLevel<=S.DEBUG){let n=t.map(Ar);Ct.debug(`Firestore (${Bt}): ${e}`,...n)}}function cn(e,...t){if(Ct.logLevel<=S.ERROR){let n=t.map(Ar);Ct.error(`Firestore (${Bt}): ${e}`,...n)}}function ji(e,...t){if(Ct.logLevel<=S.WARN){let n=t.map(Ar);Ct.warn(`Firestore (${Bt}): ${e}`,...n)}}function Ar(e){if(typeof e=="string")return e;try{return function(n){return JSON.stringify(n)}(e)}catch{return e}}function k(e,t,n){let r="Unexpected state";typeof t=="string"?r=t:n=t,Bi(e,r,n)}function Bi(e,t,n){let r=`FIRESTORE (${Bt}) INTERNAL ASSERTION FAILED: ${t} (ID: ${e.toString(16)})`;if(n!==void 0)try{r+=" CONTEXT: "+JSON.stringify(n)}catch{r+=" CONTEXT: "+n}throw cn(r),new Error(r)}function dt(e,t,n,r){let i="Unexpected state";typeof n=="string"?i=n:r=n,e||Bi(t,i,r)}function un(e,t){return e}var y={OK:"ok",CANCELLED:"cancelled",UNKNOWN:"unknown",INVALID_ARGUMENT:"invalid-argument",DEADLINE_EXCEEDED:"deadline-exceeded",NOT_FOUND:"not-found",ALREADY_EXISTS:"already-exists",PERMISSION_DENIED:"permission-denied",UNAUTHENTICATED:"unauthenticated",RESOURCE_EXHAUSTED:"resource-exhausted",FAILED_PRECONDITION:"failed-precondition",ABORTED:"aborted",OUT_OF_RANGE:"out-of-range",UNIMPLEMENTED:"unimplemented",INTERNAL:"internal",UNAVAILABLE:"unavailable",DATA_LOSS:"data-loss"},E=class extends it{constructor(t,n){super(t,n),this.code=t,this.message=n,this.toString=()=>`${this.name}: [code=${this.code}]: ${this.message}`}};var Ve=class{constructor(t,n){this.user=n,this.type="OAuth",this.headers=new Map,this.headers.set("Authorization",`Bearer ${t}`)}},$n=class{getToken(){return Promise.resolve(null)}invalidateToken(){}start(t,n){t.enqueueRetryable(()=>n(q.UNAUTHENTICATED))}shutdown(){}},Un=class{constructor(t){this.token=t,this.changeListener=null}getToken(){return Promise.resolve(this.token)}invalidateToken(){}start(t,n){this.changeListener=n,t.enqueueRetryable(()=>n(this.token.user))}shutdown(){this.changeListener=null}},De=class{constructor(t){this.auth=null,t.onInit(n=>{this.auth=n})}getToken(){return this.auth?this.auth.getToken().then(t=>t?(dt(typeof t.accessToken=="string",42297,{Z:t}),new Ve(t.accessToken,new q(this.auth.getUid()))):null):Promise.resolve(null)}invalidateToken(){}start(t,n){}shutdown(){}},jn=class{constructor(t,n,r){this.ee=t,this.te=n,this.re=r,this.type="FirstParty",this.user=q.FIRST_PARTY,this.ne=new Map}ie(){return this.re?this.re():null}get headers(){this.ne.set("X-Goog-AuthUser",this.ee);let t=this.ie();return t&&this.ne.set("Authorization",t),this.te&&this.ne.set("X-Goog-Iam-Authorization-Token",this.te),this.ne}},Bn=class{constructor(t,n,r){this.ee=t,this.te=n,this.re=r}getToken(){return Promise.resolve(new jn(this.ee,this.te,this.re))}start(t,n){t.enqueueRetryable(()=>n(q.FIRST_PARTY))}shutdown(){}invalidateToken(){}},Re=class{constructor(t){this.value=t,this.type="AppCheck",this.headers=new Map,t&&t.length>0&&this.headers.set("x-firebase-appcheck",this.value)}},Pe=class{constructor(t,n){this.se=n,this.appCheck=null,this.oe=null,pi(t)&&t.settings.appCheckToken&&(this.oe=t.settings.appCheckToken),n.onInit(r=>{this.appCheck=r})}getToken(){return this.oe?Promise.resolve(new Re(this.oe)):this.appCheck?this.appCheck.getToken().then(t=>t?(dt(typeof t.token=="string",3470,{tokenResult:t}),new Re(t.token)):null):Promise.resolve(null)}invalidateToken(){}start(t,n){}shutdown(){}};var qn=class{constructor(t,n,r,i,s,o,l,p,g,_,b,N,I){this.databaseId=t,this.appId=n,this.persistenceKey=r,this.host=i,this.ssl=s,this.forceLongPolling=o,this.autoDetectLongPolling=l,this.longPollingOptions=p,this.useFetchStreams=g,this.isUsingEmulator=_,this.apiKey=b,this._customHeaders=N,this.grpcFlowControlWindow=I}},zn="(default)",Ce=class e{constructor(t,n){this.projectId=t,this.database=n||zn}static empty(){return new e("","")}get isDefaultDatabase(){return this.database===zn}isEqual(t){return t instanceof e&&t.projectId===this.projectId&&t.database===this.database}};function qi(e,t){if(!Object.prototype.hasOwnProperty.apply(e.options,["projectId"]))throw new E(y.INVALID_ARGUMENT,'"projectId" not provided in firebase.initializeApp.');return new Ce(e.options.projectId,t)}function Ko(e){let t=typeof self<"u"&&(self.crypto||self.msCrypto),n=new Uint8Array(e);if(t&&typeof t.getRandomValues=="function")t.getRandomValues(n);else for(let r=0;r<e;r++)n[r]=Math.floor(256*Math.random());return n}var Gn=class{static newId(){let t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",n=62*Math.floor(4.129032258064516),r="";for(;r.length<20;){let i=Ko(40);for(let s=0;s<i.length;++s)r.length<20&&i[s]<n&&(r+=t.charAt(i[s]%62))}return r}};function O(e,t){return e<t?-1:e>t?1:0}function ee(e,t){let n=Math.min(e.length,t.length);for(let r=0;r<n;r++){let i=e.charAt(r),s=t.charAt(r);if(i!==s)return Ln(i)===Ln(s)?O(i,s):Ln(i)?1:-1}return O(e.length,t.length)}var Qo=55296,Jo=57343;function Ln(e){let t=e.charCodeAt(0);return t>=Qo&&t<=Jo}function zi(e,t,n){return e.length===t.length&&e.every((r,i)=>n(r,t[i]))}var Ei="__name__",Oe=class e{constructor(t,n,r){n===void 0?n=0:n>t.length&&k(637,{offset:n,range:t.length}),r===void 0?r=t.length-n:r>t.length-n&&k(1746,{length:r,range:t.length-n}),this.segments=t,this.offset=n,this.len=r}get length(){return this.len}isEqual(t){return e.comparator(this,t)===0}child(t){let n=this.segments.slice(this.offset,this.limit());return t instanceof e?t.forEach(r=>{n.push(r)}):n.push(t),this.construct(n)}limit(){return this.offset+this.length}popFirst(t){return t=t===void 0?1:t,this.construct(this.segments,this.offset+t,this.length-t)}popLast(){return this.construct(this.segments,this.offset,this.length-1)}firstSegment(){return this.segments[this.offset]}lastSegment(){return this.get(this.length-1)}get(t){return this.segments[this.offset+t]}isEmpty(){return this.length===0}isPrefixOf(t){if(t.length<this.length)return!1;for(let n=0;n<this.length;n++)if(this.get(n)!==t.get(n))return!1;return!0}isImmediateParentOf(t){if(this.length+1!==t.length)return!1;for(let n=0;n<this.length;n++)if(this.get(n)!==t.get(n))return!1;return!0}forEach(t){for(let n=this.offset,r=this.limit();n<r;n++)t(this.segments[n])}toArray(){return this.segments.slice(this.offset,this.limit())}static comparator(t,n){let r=Math.min(t.length,n.length);for(let i=0;i<r;i++){let s=e.compareSegments(t.get(i),n.get(i));if(s!==0)return s}return O(t.length,n.length)}static compareSegments(t,n){let r=e.isNumericId(t),i=e.isNumericId(n);return r&&!i?-1:!r&&i?1:r&&i?e.extractNumericId(t).compare(e.extractNumericId(n)):ee(t,n)}static isNumericId(t){return t.startsWith("__id")&&t.endsWith("__")}static extractNumericId(t){return kn.fromString(t.substring(4,t.length-2))}},U=class e extends Oe{construct(t,n,r){return new e(t,n,r)}canonicalString(){return this.toArray().join("/")}toString(){return this.canonicalString()}toStringWithLeadingSlash(){return`/${this.canonicalString()}`}toUriEncodedString(){return this.toArray().map(encodeURIComponent).join("/")}static fromString(...t){let n=[];for(let r of t){if(r.indexOf("//")>=0)throw new E(y.INVALID_ARGUMENT,`Invalid segment (${r}). Paths must not contain // in them.`);n.push(...r.split("/").filter(i=>i.length>0))}return new e(n)}static emptyPath(){return new e([])}},Yo=/^[_a-zA-Z][_a-zA-Z0-9]*$/,ht=class Vt extends Oe{construct(t,n,r){return new Vt(t,n,r)}static isValidIdentifier(t){return Yo.test(t)}canonicalString(){return this.toArray().map(t=>(t=t.replace(/\\/g,"\\\\").replace(/`/g,"\\`"),Vt.isValidIdentifier(t)||(t="`"+t+"`"),t)).join(".")}toString(){return this.canonicalString()}isKeyField(){return this.length===1&&this.get(0)===Ei}static keyField(){return new Vt([Ei])}static fromServerFormat(t){let n=[],r="",i=0,s=()=>{if(r.length===0)throw new E(y.INVALID_ARGUMENT,`Invalid field path (${t}). Paths must not be empty, begin with '.', end with '.', or contain '..'`);n.push(r),r=""},o=!1;for(;i<t.length;){let l=t[i];if(l==="\\"){if(i+1===t.length)throw new E(y.INVALID_ARGUMENT,"Path has trailing escape character: "+t);let p=t[i+1];if(p!=="\\"&&p!=="."&&p!=="`")throw new E(y.INVALID_ARGUMENT,"Path has invalid escape sequence: "+t);r+=p,i+=2}else l==="`"?(o=!o,i++):l!=="."||o?(r+=l,i++):(s(),i++)}if(s(),o)throw new E(y.INVALID_ARGUMENT,"Unterminated ` in path: "+t);return new Vt(n)}static emptyPath(){return new Vt([])}};var W=class e{constructor(t){this.path=t}static fromPath(t){return new e(U.fromString(t))}static fromName(t){return new e(U.fromString(t).popFirst(5))}static empty(){return new e(U.emptyPath())}get collectionGroup(){return this.path.popLast().lastSegment()}hasCollectionId(t){return this.path.length>=2&&this.path.get(this.path.length-2)===t}getCollectionGroup(){return this.path.get(this.path.length-2)}getCollectionPath(){return this.path.popLast()}isEqual(t){return t!==null&&U.comparator(this.path,t.path)===0}toString(){return this.path.toString()}static comparator(t,n){return U.comparator(t.path,n.path)}static isDocumentKey(t){return t.length%2==0}static fromSegments(t){return new e(new U(t.slice()))}};function Gi(e,t,n){if(!n)throw new E(y.INVALID_ARGUMENT,`Function ${e}() cannot be called with an empty ${t}.`)}function vi(e){if(!W.isDocumentKey(e))throw new E(y.INVALID_ARGUMENT,`Invalid document reference. Document references must have an even number of segments, but ${e} has ${e.length}.`)}function Ai(e){if(W.isDocumentKey(e))throw new E(y.INVALID_ARGUMENT,`Invalid collection reference. Collection references must have an odd number of segments, but ${e} has ${e.length}.`)}function Hi(e){return typeof e=="object"&&e!==null&&(Object.getPrototypeOf(e)===Object.prototype||Object.getPrototypeOf(e)===null)}function Ir(e){if(e===void 0)return"undefined";if(e===null)return"null";if(typeof e=="string")return e.length>20&&(e=`${e.substring(0,20)}...`),JSON.stringify(e);if(typeof e=="number"||typeof e=="boolean")return""+e;if(typeof e=="object"){if(e instanceof Array)return"an array";{let t=function(r){return r.constructor?r.constructor.name:null}(e);return t?`a custom ${t} object`:"an object"}}return typeof e=="function"?"a function":k(12329,{type:typeof e})}function ln(e,t){if("_delegate"in e&&(e=e._delegate),!(e instanceof t)){if(t.name===e.constructor.name)throw new E(y.INVALID_ARGUMENT,"Type does not match the expected instance. Did you pass a reference from a different Firestore SDK?");{let n=Ir(e);throw new E(y.INVALID_ARGUMENT,`Expected type '${t.name}', but it was: ${n}`)}}return e}function Wi(e){let t={};return e.timeoutSeconds!==void 0&&(t.timeoutSeconds=e.timeoutSeconds),t}var Ae=null;function Xo(){return Ae===null?Ae=function(){return 268435456+Math.round(2147483648*Math.random())}():Ae++,"0x"+Ae.toString(16)}function Ki(e){return e==null}function ke(e){return e===0&&1/e==-1/0}var Mn="RestConnection",Zo={BatchGetDocuments:"batchGet",Commit:"commit",RunQuery:"runQuery",RunAggregationQuery:"runAggregationQuery",ExecutePipeline:"executePipeline"},Hn=class{get ae(){return!1}constructor(t){this.databaseInfo=t,this.databaseId=t.databaseId;let n=t.ssl?"https":"http",r=encodeURIComponent(this.databaseId.projectId),i=encodeURIComponent(this.databaseId.database);this.ue=n+"://"+t.host,this._e=`projects/${r}/databases/${i}`,this.ce=this.databaseId.database===zn?`project_id=${r}`:`project_id=${r}&database_id=${i}`}le(t,n,r,i,s){let o=Xo(),l=this.fe(t,n.toUriEncodedString());te(Mn,`Sending RPC '${t}' ${o}:`,l,r);let p={"google-cloud-resource-prefix":this._e,"x-goog-request-params":this.ce};this.he(p,i,s);let{host:g}=new URL(l),_=bn(g);return this.de(t,l,p,r,_).then(b=>(te(Mn,`Received RPC '${t}' ${o}: `,b),b),b=>{throw ji(Mn,`RPC '${t}' ${o} failed with error: `,b,"url: ",l,"request:",r),b})}me(t,n,r,i,s,o){return this.le(t,n,r,i,s)}he(t,n,r){if(t["X-Goog-Api-Client"]=function(){return"gl-js/ fire/"+Bt}(),t["Content-Type"]="text/plain",this.databaseInfo.appId&&(t["X-Firebase-GMPID"]=this.databaseInfo.appId),n&&n.headers.forEach((i,s)=>t[s]=i),r&&r.headers.forEach((i,s)=>t[s]=i),this.databaseInfo._customHeaders)for(let i of Object.keys(this.databaseInfo._customHeaders))t[i]=this.databaseInfo._customHeaders[i]}fe(t,n){let r=Zo[t],i=`${this.ue}/v1/${n}:${r}`;return this.databaseInfo.apiKey&&(i=`${i}?key=${encodeURIComponent(this.databaseInfo.apiKey)}`),i}terminate(){}};var Ii,T,$,Rt,Wn,Te,xe,Yt;function Ti(e){if(e===void 0)return cn("RPC_ERROR","HTTP error has no status"),y.UNKNOWN;switch(e){case 200:return y.OK;case 400:return y.FAILED_PRECONDITION;case 401:return y.UNAUTHENTICATED;case 403:return y.PERMISSION_DENIED;case 404:return y.NOT_FOUND;case 409:return y.ABORTED;case 416:return y.OUT_OF_RANGE;case 429:return y.RESOURCE_EXHAUSTED;case 499:return y.CANCELLED;case 500:return y.UNKNOWN;case 501:return y.UNIMPLEMENTED;case 503:return y.UNAVAILABLE;case 504:return y.DEADLINE_EXCEEDED;default:return e>=200&&e<300?y.OK:e>=400&&e<500?y.FAILED_PRECONDITION:e>=500&&e<600?y.INTERNAL:y.UNKNOWN}}(T=Ii||(Ii={}))[T.OK=0]="OK",T[T.CANCELLED=1]="CANCELLED",T[T.UNKNOWN=2]="UNKNOWN",T[T.INVALID_ARGUMENT=3]="INVALID_ARGUMENT",T[T.DEADLINE_EXCEEDED=4]="DEADLINE_EXCEEDED",T[T.NOT_FOUND=5]="NOT_FOUND",T[T.ALREADY_EXISTS=6]="ALREADY_EXISTS",T[T.PERMISSION_DENIED=7]="PERMISSION_DENIED",T[T.UNAUTHENTICATED=16]="UNAUTHENTICATED",T[T.RESOURCE_EXHAUSTED=8]="RESOURCE_EXHAUSTED",T[T.FAILED_PRECONDITION=9]="FAILED_PRECONDITION",T[T.ABORTED=10]="ABORTED",T[T.OUT_OF_RANGE=11]="OUT_OF_RANGE",T[T.UNIMPLEMENTED=12]="UNIMPLEMENTED",T[T.INTERNAL=13]="INTERNAL",T[T.UNAVAILABLE=14]="UNAVAILABLE",T[T.DATA_LOSS=15]="DATA_LOSS";var Kn=class extends Hn{Ee(t,n){throw new Error("Not supported by FetchConnection")}async de(t,n,r,i,s){let o=JSON.stringify(i),l;try{let p={method:"POST",headers:r,body:o};s&&(p.credentials="include"),l=await fetch(n,p)}catch(p){let g=p,_=g?.message,b=g?.cause?String(g.cause):void 0,N=(_&&b?`${_} (${b})`:_??b)??g?.statusText??String(p);throw new E(Ti(g?.status),`Request failed with error: ${N}`)}if(!l.ok){let p=await l.json();Array.isArray(p)&&(p=p[0]);let g=p?.error?.message;throw new E(Ti(l.status),`Request failed with error: ${g??l.statusText}`)}return l.json()}};var Qn=class extends Error{constructor(){super(...arguments),this.name="Base64DecodeError"}};var Y=class e{constructor(t){this.binaryString=t}static fromBase64String(t){let n=function(i){try{return atob(i)}catch(s){throw typeof DOMException<"u"&&s instanceof DOMException?new Qn("Invalid base64 string: "+s):s}}(t);return new e(n)}static fromUint8Array(t){let n=function(i){let s="";for(let o=0;o<i.length;++o)s+=String.fromCharCode(i[o]);return s}(t);return new e(n)}[Symbol.iterator](){let t=0;return{next:()=>t<this.binaryString.length?{value:this.binaryString.charCodeAt(t++),done:!1}:{value:void 0,done:!0}}}toBase64(){return function(n){return btoa(n)}(this.binaryString)}toUint8Array(){return function(n){let r=new Uint8Array(n.length);for(let i=0;i<n.length;i++)r[i]=n.charCodeAt(i);return r}(this.binaryString)}approximateByteSize(){return 2*this.binaryString.length}compareTo(t){return O(this.binaryString,t.binaryString)}isEqual(t){return this.binaryString===t.binaryString}};function ne(e){let t=0;for(let n in e)Object.prototype.hasOwnProperty.call(e,n)&&t++;return t}function fn(e,t){for(let n in e)Object.prototype.hasOwnProperty.call(e,n)&&t(n,e[n])}Y.EMPTY_BYTE_STRING=new Y("");var M=class e{constructor(){this.exponent=0,this.Ve=0n,this.Te=0n,this.Ie=new Array(4).fill(0n),this.Ae=new Array(6).fill(0n),this.Re=new Array(6).fill(0n),this.Pe=new Array(6).fill(0n),this.pe=new Array(12).fill(0n)}static ye(t,n){let r=new e;return r.parse(t,n),r}parse(t,n){n+=t.length-1,this.exponent=0,this.Ve=0n,this.Te=0n;let r=this.Pe,i=this.be(t,r);if(i==0&&this.isEmpty(r)||(n+=i)<e.we)return;if(n>e.ge)return void(this.exponent=Number(e.Fe));let s=this.ve(n,r);this.xe(n,s,r)}be(t,n){for(let s=0;s<6;s++)n[s]=0n;let r=0;for(;r<t.length&&t[r]==0;)r+=1;if(r==t.length)return 0;let i=-r;if(t.length-r>e.De){let s=t[e.De]>=5,o=new Array(e.De).fill(0);for(let l=0;l<e.De;l++)o[l]=t[l+r];s&&(i+=this.Ne(o)),t=o,r=0}for(let s=t.length-1;s>=r;s--)n[0]|=BigInt(t[s])<<32n,this.Se(n);return i}Se(t){let n=t.length;for(let r=0;r<n;r++){let i=t[r]%10n;t[r]=t[r]/10n,r+1<n&&(t[r+1]+=i<<32n)}}isEmpty(t){for(let n=0;n<t.length;n++)if(t[n]!=0n)return!1;return!0}Ne(t){for(let n=t.length-1;n>=0;n--){if(t[n]!=9)return t[n]=t[n]+1,0;t[n]=0}return t[0]=1,1}ve(t,n){let r=n[0]<<31n|n[1]>>1n,i=Number(r)/e.Ce;return Math.floor(Number(t)*e.Be+this.log2(i))}log2(t){return e.Qe*Math.log(t)}xe(t,n,r){let i=this.Ie;this.Oe(-n,i);let s=this.pe;this.Me(r,i,s),this.qe(s),BigInt(i[0])!=BigInt(-t)&&this.qe(s),n+=this.Le(s),(n+=e.Ue)<=0||(n+=this.$e(s),BigInt(n)>=e.Fe?this.exponent=Number(e.Fe):(this.exponent=Number(n),this.Ve=(s[0]<<32n)+s[1]&0xffffffffffffffffn,this.Te=(s[2]<<32n)+s[3]&0xffffffffffffffffn))}Oe(t,n){if(t==0)return void this.ke(e.je[0],n);let r=e.je;t<0&&(t=-t,r=e.Ke);let i=e.ze,s=32,o=!0;for(;t>0;)t>=i&&(o?(this.ke(r[s],n),o=!1):this.We(n,r[s],n),t-=i),s-=1,i*=.5}ke(t,n){for(let r=0;r<n.length;r++)n[r]=t[r]}We(t,n,r){this.Ge(t,n,this.pe);let i=this.Je(this.pe);this.He(this.pe,r),r[0]=t[0]+n[0]+BigInt(i)}Ge(t,n,r){for(let i=0;i<r.length;i++)r[i]=0n;this.Ye(t,this.Ae),this.Ye(n,this.Re);for(let i=5;i>=0;i--)for(let s=5;s>=0;s--){let o=this.Ae[i]*this.Re[s];r[s+i+1]=r[s+i+1]+(o&e.Xe)&0xffffffffffffffffn,r[s+i]=r[s+i]+(o>>32n)&0xffffffffffffffffn}for(let i=11;i>=1;i--)r[i-1]=r[i-1]+(r[i]>>32n)&0xffffffffffffffffn,r[i]&=e.Xe}Je(t){let n=0;for(;this.Ze(t);)this.qe(t),n-=1;return n}Ze(t){if(t[0]<0x19999999n)return!0;if(t[0]>0x19999999n)return!1;for(let n=1;n<t.length;n++){if(t[n]<0x99999999n)return!0;if(t[n]>0x99999999n)return!1}return!1}Me(t,n,r){for(let o=0;o<r.length;o++)r[o]=0n;let i=this.Re;this.Ye(n,i);let s=t.length;for(let o=s-1;o>=0;o--)for(let l=s-1;l>=0;l--){let p=t[o]*i[l];r[l+o+1]=r[l+o+1]+(p&e.Xe)&0xffffffffffffffffn,r[l+o]=r[l+o]+(p>>32n)&0xffffffffffffffffn}for(let o=11;o>=1;o--)r[o-1]=r[o-1]+(r[o]>>32n)&0xffffffffffffffffn,r[o]&=e.Xe}qe(t){let n=t.length-1;t[0]&=e.Xe,t[n]*=10n;for(let r=n-1;r>=0;r--)t[r]=10n*t[r]+(t[r+1]>>32n)&0xffffffffffffffffn,t[r+1]&=e.Xe}Le(t){let n=31-e.et(t[0]);return n!=0&&this.tt(t,n),n}$e(t){return this.rt(t,5,100n),this.rt(t,4,0x80000000n),(t[0]&e.nt<<1n)!=0n?(this.tt(t,1),1):0}He(t,n){n[1]=(t[0]<<32n)+t[1],n[2]=(t[2]<<32n)+t[3],n[3]=(t[4]<<32n)+t[5]}Ye(t,n){n[0]=t[1]>>32n,n[1]=t[1]&e.Xe,n[2]=t[2]>>32n,n[3]=t[2]&e.Xe,n[4]=t[3]>>32n,n[5]=t[3]&e.Xe}tt(t,n){let r=t.length-1,i=BigInt(32-Math.abs(n));if(n>0){let s=BigInt(n);for(let o=r+1-1;o>=1;o--)t[o]=t[o]>>s|t[o-1]<<i&e.Xe;t[0]=t[0]>>s}else if(n<0){let s=BigInt(-n);t[0]=0xffffffffffffffffn&(t[0]<<s|t[1]>>i);for(let o=1;o<r;o++)t[o]=0xffffffffffffffffn&(t[o]<<s&e.Xe|t[o+1]>>i);t[r]=t[r]<<s&e.Xe}}rt(t,n,r){let i=n;t[i]=t[i]+r&0xffffffffffffffffn;for(let s=i+1-1;s>=1&&(t[s]&e.nt)!=0n;s--)t[s]&=e.Xe,t[s-1]+=1n}static et(t){let n=Number(t>>32n);return n==0?32+Math.clz32(Number(BigInt.asUintN(32,t))):Math.clz32(n)}};M.De=59,M.ge=646456993,M.we=-646457032,M.Ce=0xccccccccccccd00,M.it=0x8000000000000000n,M.ze=2147483648,M.Xe=0x00000000ffffffffn,M.nt=0xffffffff00000000n,M.Be=Math.log(10)/Math.log(2),M.Qe=1/Math.log(2),M.Ue=2147483647,M.Fe=0xffffffffn,M.je=[[1n,0x1999999999999999n,0x9999999999999999n,0x999999999999999an],[1n,0x3333333333333333n,0x3333333333333333n,0x3333333333333334n],[1n,0x6666666666666666n,0x6666666666666666n,0x6666666666666667n],[2n,0x28f5c28f5c28f5c2n,0x8f5c28f5c28f5c28n,0xf5c28f5c28f5c290n],[3n,0x4189374bc6a7ef9dn,0xb22d0e5604189374n,0xbc6a7ef9db22d0e6n],[5n,0xa7c5ac471b478423n,0x0fcf80dc33721d53n,0xcddd6e04c0592104n],[10n,0x6df37f675ef6eadfn,0x5ab9a2072d44268dn,0x97df837e6748956en],[20n,0x2f394219248446ban,0xa23d2ec729af3d61n,0x0607aa0167dd94cbn],[39n,0x571cbec554b60dbbn,0xd5f64baf0506840dn,0x451db70d5904029bn],[78n,0x1da48ce468e7c702n,0x6520247d3556476dn,0x1469caf6db224cfan],[155n,0x2252f0e5b39769dcn,0x9ae2eea30ca3ade0n,0xeeaa3c08dfe84e30n],[309n,0x2e055c9a3f6ba793n,0x16583a816eb60a59n,0x22c4b0826cf1ebf7n],[617n,0x52bb45e9cf23f17fn,0x7688c07606e50364n,0xb34479aa9d449a57n],[1234n,0x1abc81c8ff5f846cn,0x8f5e3c9853e38c97n,0x45060097f3bf9296n],[2467n,0x1bec53b510daa7b4n,0x48369ed77dbb0eb1n,0x3b05587b2187b41en],[4933n,0x1e75063a5ba91326n,0x8abfb8e460016ae3n,0x28008702d29e8a3cn],[9865n,0x243c5d8bb5c5fa55n,0x40c6d248c5881915n,0x4c0fd99fd5befc22n],[19729n,0x334a5570c3f4ef3cn,0xa13c36c43f979c90n,0xda7ac473555fb7a8n],[39457n,0x66c304445dd98f3bn,0xa8c293a20e47a41bn,0x4c5b03dc12604964n],[78914n,0x293ffbf5fb028cc4n,0x89d3e5ff44238406n,0x369a339e1bfe8c9bn],[157827n,0x427792fbb68e5d20n,0x7b297cd9fc154b62n,0xf09142114aa9a20cn],[315653n,0xac92bc65ad5c08fcn,0x00beeb115a566c19n,0x4ba882d8a4622437n],[631306n,0x745581440f92e80en,0x4da822cf7f896f41n,0x509d598678164ecdn],[1262612n,0x34dd99b4c69523a5n,0x64bc2e8f0d8b1044n,0xb03b1c96da5dd349n],[2525223n,0x6d2bbea9d6d25a08n,0xa0a4606a88e96b70n,0x182063bbc2fe8520n],[5050446n,0x2e8e47d63bfdd6e3n,0x2b55fa8976eaa3e9n,0x1a6b9d3086412a73n],[10100891n,0x54aa68efa1d719dfn,0xd8505806612c5c8fn,0xad068837fee8b43an],[20201782n,0x1c00464ccb7bae77n,0x9e3877784c77982cn,0xd94af3b61717404fn],[40403563n,0x1ea099c8be2b6cd0n,0x8bfb6d539fa50466n,0x6d3bc37e69a84218n],[80807125n,0x24a457f466ce8d18n,0xf2c8f3b81bc6bb59n,0xa78c757692e02d49n],[161614249n,0x347256677aba6b53n,0x3fbf90d30611a67cn,0x1e039d87e0bdb32bn],[323228497n,0x6b727daf0fd3432an,0x71f71121f9e4200fn,0x8fcd9942d486c10cn],[646456994n,0x2d18e84484d91f78n,0x4079bfe7829dec6fn,0x21551643e365abc6n]],M.Ke=[[1n,0x1999999999999999n,0x9999999999999999n,0x999999999999999an],[0n,0x8000000000000000n,0x0000000000000000n,0x0000000000000000n],[0n,0x4000000000000000n,0x0000000000000000n,0x0000000000000001n],[-1n,0xa000000000000000n,0x0000000000000000n,0x0000000000000000n],[-2n,0x6400000000000000n,0x0000000000000000n,0x0000000000000000n],[-4n,0x2710000000000000n,0x0000000000000000n,0x0000000000000001n],[-9n,0x3b9aca0000000000n,0x0000000000000000n,0x0000000000000001n],[-19n,0x8ac7230489e80000n,0x0000000000000000n,0x0000000000000000n],[-38n,0x4b3b4ca85a86c47an,0x098a224000000000n,0x0000000000000001n],[-77n,0xdd15fe86affad912n,0x49ef0eb713f39eben,0xaa987b6e6fd2a002n],[-154n,0xbeeefb584aff8603n,0xaafb550ffacfd8fan,0x5ca47e4f88d45371n],[-308n,0x8e679c2f5e44ff8fn,0x570f09eaa7ea7648n,0x5961db50c6d2b888n],[-616n,0x4f371b3399fc2ab0n,0x8170041c9feb05aan,0xc7c343447c75bcf6n],[-1233n,0xf51e928179013fd3n,0xde4bd12cde4d985cn,0x4a573ca6f94bff14n],[-2466n,0xeab388127bccaff7n,0x1667639142b9fbaen,0x775ec9995e1039fbn],[-4932n,0xd72cb2a95c7ef6ccn,0xe81bf1e825ba7515n,0xc2feb521d6cb5dcdn],[-9864n,0xb4dc1be6604502dcn,0xd491079b8eef6535n,0x578d3965d24de84dn],[-19728n,0x7fc6447bee60ea43n,0x2548da5c8b125b27n,0x5f42d1142f41d349n],[-39456n,0x3fc65180f88af8fbn,0x6a6915f383349413n,0x063c3708b6ceb291n],[-78913n,0x9ee0197c8dcd55bfn,0x2b2b9b942c38f4a2n,0x0f8ba634e9c706aen],[-157826n,0x629963a25b8b2d79n,0xd00b9d2286f70876n,0xe97004700c3644fcn],[-315652n,0x25f9cc308ceef4f3n,0x40f19543911a4546n,0xa2cd389452cfc366n],[-631305n,0x385597b0d47e76b8n,0x1b9f67e103bf2329n,0xc3119848595985f7n],[-1262611n,0x7bf795d276c12f66n,0x66a61d62a446659an,0xa1a4d73bebf093d5n],[-2525222n,0x3c07d96ab1ed7799n,0xcb7355c22cc05ac0n,0x4ffc0ab73b1f6a49n],[-5050445n,0x8cc4cd8c3edefb9an,0x6c8ff86a90a97e0cn,0x166cfddbf98b71bfn],[-10100890n,0x4d67d81cc88e1228n,0x1d7cfb06666b79b3n,0x7b916728aaa4e70dn],[-20201781n,0xea0c55494e7a552dn,0xb88cb9484bb86c61n,0x8d44893c610bb7dfn],[-40403562n,0xd5fa8c821ec0c24an,0xa80e46e764e0f8b0n,0xa7276bfa432fac7en],[-80807124n,0xb2dae307426f6791n,0xc970b82f58b12918n,0x0472592f7f39190en],[-161614248n,0x7cf51edd8a15f1c9n,0x656dab3498f8e697n,0x12daa2a80e53c807n],[-323228496n,0x3cfe609ab5883c50n,0xbec8b5d22b198871n,0xe18477703b4622b4n],[-646456993n,0x9152447b9d7cda9an,0x3b4d3f6110d77aadn,0xfa81bad1c394adb4n]];var D=class e{constructor(t,n,r,i){this.negative=t,this.st=n,this.Ve=r,this.Te=i}exponent(){return this.st-M.Ue}ot(){return this.st===0&&this.Ve===0n&&this.Te===0n}ut(){return this.st===F(e,$,"f",Rt)&&this.Ve===0n&&this.Te===0n}isNaN(){return this.st===F(e,$,"f",Rt)&&!(this.Ve===0n&&this.Te===0n)}compareTo(t){if(this.isNaN())return t.isNaN()?0:1;if(t.isNaN())return-1;let n,r;if(this.negative){if(!t.negative)return-1;n=1,r=-1}else{if(t.negative)return 1;n=-1,r=1}return this.st<t.st?n:this.st>t.st?r:this.Ve<t.Ve?n:this.Ve>t.Ve?r:this.Te<t.Te?n:this.Te>t.Te?r:0}debug(){return(this.negative?"+":"-")+F(e,$,"m",Wn).call(e,this.Ve)+F(e,$,"m",Wn).call(e,this.Te)+"*2^"+this.exponent()}static fromNumber(t){if(isNaN(t))return e.NaN;if(!isFinite(t))return t<0?e._t:e.ct;if(t===0)return Math.sign(1/t)>0?e.lt:e.ft;let n=new DataView(new ArrayBuffer(8));n.setFloat64(0,t);let r=n.getBigUint64(0),i=BigInt.asUintN(64,r<<12n),s=2047&Number(r>>52n);if(s===0){let o=M.et(i);i=o<63?i<<BigInt(o+1):0n,s=-o}return new e(t<0,F(e,$,"m",Yt).call(e,s-1023),i,0n)}static fromString(t){if(t==="NaN")return e.NaN;if(t==="-Infinity")return e._t;if(t==="Infinity"||t==="+Infinity")return e.ct;let n=new Array(t.length).fill(0),r=0,i=0,s=0,o=!1;for(t[r]==="-"?(o=!0,r++):t[r]==="+"&&r++;F(e,$,"m",Te).call(e,t,r);)n[i++]=F(e,$,"m",xe).call(e,t,r++);if(t[r]==="."){let p=++r;for(;F(e,$,"m",Te).call(e,t,r);)n[i++]=F(e,$,"m",xe).call(e,t,r++);s=p-r}if(t[r]==="e"||t[r]==="E"){let p=0;r++;let g=1;t[r]==="-"?(g=-1,r++):t[r]==="+"&&r++;let _=r;for(;F(e,$,"m",Te).call(e,t,r);)if(p=10*p+F(e,$,"m",xe).call(e,t,r++),r-_>9)throw new Error("Exponent too large "+t);if(r===_)throw new Error("Invalid number "+t);s+=p*g}if(i===0||r!==t.length)throw new Error("Invalid number "+t);let l=M.ye(n.slice(0,i),s);return new e(o,l.exponent,l.Ve,l.Te)}};$=D,Wn=function(t){return t.toString(16).padStart(16,"0")},Te=function(t,n){let r=t.codePointAt(n);return r!==void 0&&r>=48&&r<=57},xe=function(t,n){return t.codePointAt(n)-48},Yt=function(t){return t+M.Ue},Rt={value:Number(M.Fe)},D.lt=new D(!1,0,0n,0n),D.ft=new D(!0,0,0n,0n),D.NaN=new D(!1,F(D,$,"f",Rt),1n<<63n,0n),D._t=new D(!0,F(D,$,"f",Rt),0n,0n),D.ct=new D(!1,F(D,$,"f",Rt),0n,0n),new D(!0,F(D,$,"m",Yt).call(D,63),0n,0n),new D(!1,F(D,$,"m",Yt).call(D,0),0n,0n),new D(!0,F(D,$,"m",Yt).call(D,0),0n,0n);var ta=new RegExp(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.(\d+))?Z$/);function wt(e){if(dt(!!e,39018),typeof e=="string"){let t=0,n=ta.exec(e);if(dt(!!n,46558,{timestamp:e}),n[1]){let i=n[1];i=(i+"000000000").substr(0,9),t=Number(i)}let r=new Date(e);return{seconds:Math.floor(r.getTime()/1e3),nanos:t}}return{seconds:j(e.seconds),nanos:j(e.nanos)}}function j(e){return typeof e=="number"?e:typeof e=="string"?Number(e):0}function Le(e){return typeof e=="string"?Y.fromBase64String(e):Y.fromUint8Array(e)}function Q(e,t){let n={typeString:e};return t&&(n.value=t),n}function de(e,t){if(!Hi(e))throw new E(y.INVALID_ARGUMENT,"JSON must be an object");let n;for(let r in t)if(t[r]){let i=t[r].typeString,s="value"in t[r]?{value:t[r].value}:void 0,o=t[r].optional;if(!(r in e)){if(o)continue;n=`JSON missing required field: '${r}'`;break}let l=e[r];if(i&&typeof l!==i){n=`JSON field '${r}' must be a ${i}.`;break}if(s!==void 0&&l!==s.value){n=`Expected '${r}' field to equal '${s.value}'`;break}}if(n)throw new E(y.INVALID_ARGUMENT,n);return!0}var xi=-62135596800,Ni=1e6,B=class e{static now(){return e.fromMillis(Date.now())}static fromDate(t){return e.fromMillis(t.getTime())}static fromMillis(t){let n=Math.floor(t/1e3),r=Math.floor((t-1e3*n)*Ni);return new e(n,r)}static fromInstant(t){if(!t||typeof t.ht!="bigint")throw new E(y.INVALID_ARGUMENT,"Invalid Temporal.Instant object provided.");return e._fromEpochNanoseconds(t.ht)}static _fromEpochNanoseconds(t){let n,r;if(t>=0n)n=Number(t/1000000000n),r=Number(t%1000000000n);else{let i=t%1000000000n;i===0n?(n=Number(t/1000000000n),r=0):(n=Number(t/1000000000n-1n),r=Number(i+1000000000n))}return new e(n,r)}constructor(t,n){if(this.seconds=t,this.nanoseconds=n,n<0)throw new E(y.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+n);if(n>=1e9)throw new E(y.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+n);if(t<xi)throw new E(y.INVALID_ARGUMENT,"Timestamp seconds out of range: "+t);if(t>=253402300800)throw new E(y.INVALID_ARGUMENT,"Timestamp seconds out of range: "+t)}toDate(){return new Date(this.toMillis())}toMillis(){return 1e3*this.seconds+this.nanoseconds/Ni}toInstant(){if(typeof Temporal>"u"||!Temporal.Instant)throw new E(y.FAILED_PRECONDITION,"The Temporal object is not available in the current environment.");let t=1000000000n*BigInt(this.seconds)+BigInt(this.nanoseconds);return Temporal.Instant.__PRIVATE_fromEpochNanoseconds(t)}_compareTo(t){return this.seconds===t.seconds?O(this.nanoseconds,t.nanoseconds):O(this.seconds,t.seconds)}isEqual(t){return t.seconds===this.seconds&&t.nanoseconds===this.nanoseconds}toString(){return"Timestamp(seconds="+this.seconds+", nanoseconds="+this.nanoseconds+")"}toJSON(){return{type:e._jsonSchemaVersion,seconds:this.seconds,nanoseconds:this.nanoseconds}}static fromJSON(t){if(de(t,e._jsonSchema))return new e(t.seconds,t.nanoseconds)}valueOf(){let t=this.seconds-xi;return String(t).padStart(12,"0")+"."+String(this.nanoseconds).padStart(9,"0")}};B._jsonSchemaVersion="firestore/timestamp/1.0",B._jsonSchema={type:Q("string",B._jsonSchemaVersion),seconds:Q("number"),nanoseconds:Q("number")};function ea(e){return(e?.mapValue?.fields||{}).__type__?.stringValue==="server_timestamp"}function Qi(e){let t=e.mapValue.fields.__previous_value__;return ea(t)?Qi(t):t}function re(e){let t=wt(e.mapValue.fields.__local_write_time__.timestampValue);return new B(t.seconds,t.nanos)}var Ji="__type__",Yi="__vector__",Me="value",na="server_timestamp",Xi="__min__",Tr="__max__",ft="__regex__",Fe="pattern",$e="options",ie="__oid__",pe="__int__",Ot="__decimal128__",bt="__request_timestamp__",Ue="seconds",je="increment",hn="__binary__",Ie={},R,J;(J=R||(R={})).dt="regexValue",J.Et="bsonObjectIdValue",J.Vt="int32Value",J.Tt="decimal128Value",J.It="bsonTimestampValue",J.At="bsonBinaryValue",J.Rt="minKeyValue",J.Pt="maxKeyValue",J.yt="maxValue",J.bt="vectorValue",J.wt="serverTimestampValue",J.gt="regularMapValue";var Si={[Yi]:R.bt,[Tr]:R.yt,[na]:R.wt},Zi={[ft]:R.dt,[ie]:R.Et,[pe]:R.Vt,[Ot]:R.Tt,[bt]:R.It,[hn]:R.At,[Xi]:R.Rt,[Tr]:R.Pt};function Et(e){if("nullValue"in e)return 0;if("booleanValue"in e)return 2;if("integerValue"in e||"doubleValue"in e)return 3;if("timestampValue"in e)return 4;if("stringValue"in e)return 7;if("bytesValue"in e)return 8;if("referenceValue"in e)return 9;if("geoPointValue"in e)return 11;if("arrayValue"in e)return 13;if(!("mapValue"in e))return k(28295,{value:e});switch(function(r){if(!r.mapValue?.fields)return R.gt;let i=r.mapValue.fields,s=i[Ji]?.stringValue;if(s&&Si[s])return Si[s];if(ne(i)===1){let o=Object.keys(i);return Zi[o[0]]??R.gt}return R.gt}(e)){case R.wt:return 6;case R.yt:return 9007199254740991;case R.bt:return 14;case R.dt:return 12;case R.Et:return 10;case R.Vt:case R.Tt:return 3;case R.It:return 5;case R.At:return 8;case R.Rt:return 1;case R.Pt:return 16;default:return 15}}function Be(e,t,n){if(e===t)return!0;let r=Et(e);if(r!==Et(t))return!1;switch(r){case 0:case 9007199254740991:case 16:case 1:return!0;case 2:return e.booleanValue===t.booleanValue;case 6:return re(e).isEqual(re(t));case 4:return function(s,o){if(typeof s.timestampValue=="string"&&typeof o.timestampValue=="string"&&s.timestampValue.length===o.timestampValue.length)return s.timestampValue===o.timestampValue;let l=wt(s.timestampValue),p=wt(o.timestampValue);return l.seconds===p.seconds&&l.nanos===p.nanos}(e,t);case 7:return e.stringValue===t.stringValue;case 8:return function(s,o){return rs(s,o)===0}(e,t);case 9:return e.referenceValue===t.referenceValue;case 11:return function(s,o){return j(s.geoPointValue.latitude)===j(o.geoPointValue.latitude)&&j(s.geoPointValue.longitude)===j(o.geoPointValue.longitude)}(e,t);case 3:return function(s,o,l){if(vt(s)&&vt(o))return es(s,o)===0;if("integerValue"in s&&"integerValue"in o||ze(s)&&ze(o))return oe(s)===oe(o);let p,g;return!("doubleValue"in s)||!("doubleValue"in o)?!1:(p=j(s.doubleValue),g=j(o.doubleValue),p===g?ke(p)===ke(g):!!(l===void 0||l.vt)&&isNaN(p)&&isNaN(g))}(e,t,n);case 13:return zi(e.arrayValue.values||[],t.arrayValue.values||[],(i,s)=>Be(i,s,n));case 14:case 15:return function(s,o,l){let p=s.mapValue.fields||{},g=o.mapValue.fields||{};if(ne(p)!==ne(g))return!1;for(let _ in p)if(p.hasOwnProperty(_)&&(g[_]===void 0||!Be(p[_],g[_],l)))return!1;return!0}(e,t,n);case 5:return ns(e,t)===0;case 12:return is(e,t)===0;case 10:return ss(e,t)===0;default:return k(52216,{left:e})}}function se(e,t){return(e.values||[]).find(n=>Be(n,t))!==void 0}function qe(e,t){if(e===t)return 0;let n=Et(e),r=Et(t);if(n!==r)return O(n,r);switch(n){case 0:case 1:case 16:case 9007199254740991:return 0;case 2:return O(e.booleanValue,t.booleanValue);case 3:return Jn(e,t);case 4:return Di(e.timestampValue,t.timestampValue);case 6:return Di(re(e),re(t));case 7:return ee(e.stringValue,t.stringValue);case 8:return rs(e,t);case 9:return function(s,o){let l=s.split("/"),p=o.split("/");for(let g=0;g<l.length&&g<p.length;g++){let _=O(l[g],p[g]);if(_!==0)return _}return O(l.length,p.length)}(e.referenceValue,t.referenceValue);case 11:return function(s,o){let l=O(j(s.latitude),j(o.latitude));return l!==0?l:O(j(s.longitude),j(o.longitude))}(e.geoPointValue,t.geoPointValue);case 13:return Ri(e.arrayValue,t.arrayValue);case 14:return function(s,o){let l=s.fields||{},p=o.fields||{},g=l[Me]?.arrayValue,_=p[Me]?.arrayValue,b=O(g?.values?.length||0,_?.values?.length||0);return b!==0?b:Ri(g,_)}(e.mapValue,t.mapValue);case 15:return function(s,o){if(s===Ie&&o===Ie)return 0;if(s===Ie)return 1;if(o===Ie)return-1;let l=s.fields||{},p=Object.keys(l),g=o.fields||{},_=Object.keys(g);p.sort(),_.sort();for(let b=0;b<p.length&&b<_.length;++b){let N=ee(p[b],_[b]);if(N!==0)return N;let I=qe(l[p[b]],g[_[b]]);if(I!==0)return I}return O(p.length,_.length)}(e.mapValue,t.mapValue);case 5:return ns(e,t);case 12:return is(e,t);case 10:return ss(e,t);default:throw k(23264,{xt:n})}}function oe(e){let t;return t=ze(e)?e.mapValue.fields[pe].integerValue:e.integerValue||e.doubleValue,j(t)}function ts(e){return e.mapValue.fields[Ot].stringValue}function Jn(e,t){if(vt(e)||vt(t))return es(e,t);let n=oe(e),r=oe(t);return isNaN(n)?isNaN(r)?0:-1:isNaN(r)?1:O(n,r)}function es(e,t){let n=Vi(e),r=Vi(t);return n.ot()&&r.ot()?0:n.isNaN()?r.isNaN()?0:-1:r.isNaN()?1:n.compareTo(r)}function Vi(e){return vt(e)?D.fromString(ts(e)):D.fromNumber(oe(e))}function Di(e,t){if(typeof e=="string"&&typeof t=="string"&&e.length===t.length)return O(e,t);let n=wt(e),r=wt(t),i=O(n.seconds,r.seconds);return i!==0?i:O(n.nanos,r.nanos)}function Ri(e,t){let n=e.values||[],r=t.values||[];for(let i=0;i<n.length&&i<r.length;++i){let s=qe(n[i],r[i]);if(s!==void 0&&s!==0)return s}return O(n.length,r.length)}function ns(e,t){let n=e.mapValue.fields?.[bt].mapValue?.fields?.[Ue],r=t.mapValue.fields?.[bt].mapValue?.fields?.[Ue],i=e.mapValue.fields?.[bt].mapValue?.fields?.[je],s=t.mapValue.fields?.[bt].mapValue?.fields?.[je],o=Jn(n,r);return o!==0?o:Jn(i,s)}function Pi(e){if("bytesValue"in e)return{subtype:0,bytes:Le(e.bytesValue)};let t=e.mapValue?.fields,n=t?.[hn],r=n?.bytesValue;if(!r)throw new Error("Received incorrect value for BsonBinaryData");let i=Le(r).toUint8Array();if(i.length===0)throw new Error("Received empty bytesValue for BsonBinaryData");let s=i[0],o=i.slice(1);return{subtype:s,bytes:Y.fromUint8Array(o)}}function rs(e,t){let n=Pi(e),r=Pi(t);return n.subtype!==r.subtype?n.subtype<r.subtype?-1:1:n.bytes.compareTo(r.bytes)}function is(e,t){let n=e.mapValue.fields,r=n?.[ft]?.mapValue?.fields?.[Fe]?.stringValue??"",i=n?.[ft]?.mapValue?.fields?.[$e]?.stringValue??"",s=t.mapValue.fields,o=s?.[ft]?.mapValue?.fields?.[Fe]?.stringValue??"",l=s?.[ft]?.mapValue?.fields?.[$e]?.stringValue??"",p=ee(r,o);return p!==0?p:O(i,l)}function ss(e,t){return ee(e.mapValue.fields?.[ie]?.stringValue??"",t.mapValue.fields?.[ie]?.stringValue??"")}function vt(e){if(!e.mapValue?.fields)return!1;let t=e.mapValue.fields;return ne(t)===1&&t[Ot]&&!!t[Ot].stringValue}function ze(e){if(!e.mapValue?.fields)return!1;let t=e.mapValue.fields;return ne(t)===1&&t[pe]?.integerValue!==void 0}function os(e){return!!e&&"arrayValue"in e}function Ci(e){return!!e&&"nullValue"in e}function Oi(e){return!(!function(n){return!!n&&"doubleValue"in n}(e)||!isNaN(Number(e.doubleValue)))||!(!vt(e)||ts(e)!=="NaN")}function Fn(e){return!!e&&"mapValue"in e}function Xt(e){if(e.geoPointValue)return{geoPointValue:{...e.geoPointValue}};if(e.timestampValue&&typeof e.timestampValue=="object")return{timestampValue:{...e.timestampValue}};if(e.mapValue){let t={mapValue:{fields:{}}};return fn(e.mapValue.fields,(n,r)=>t.mapValue.fields[n]=Xt(r)),t}if(e.arrayValue){let t={arrayValue:{values:[]}};for(let n=0;n<(e.arrayValue.values||[]).length;++n)t.arrayValue.values[n]=Xt(e.arrayValue.values[n]);return t}return{...e}}new Set(Object.values(Zi));var Ge=class{constructor(t,n){this.position=t,this.inclusive=n}};var He=class{},rt=class e extends He{constructor(t,n,r){super(),this.field=t,this.op=n,this.value=r}static create(t,n,r){return t.isKeyField()?n==="in"||n==="not-in"?this.createKeyFieldInFilter(t,n,r):new Yn(t,n,r):n==="array-contains"?new tr(t,r):n==="in"?new er(t,r):n==="not-in"?new nr(t,r):n==="array-contains-any"?new rr(t,r):new e(t,n,r)}static createKeyFieldInFilter(t,n,r){return n==="in"?new Xn(t,r):new Zn(t,r)}matches(t){let n=t.data.field(this.field);return this.op==="!="?n!==null&&n.nullValue===void 0&&this.matchesComparison(qe(n,this.value)):n!==null&&Et(this.value)===Et(n)&&this.matchesComparison(qe(n,this.value))}matchesComparison(t){switch(this.op){case"<":return t<0;case"<=":return t<=0;case"==":return t===0;case"!=":return t!==0;case">":return t>0;case">=":return t>=0;default:return k(47266,{operator:this.op})}}isInequality(){return["<","<=",">",">=","!=","not-in"].indexOf(this.op)>=0}getFlattenedFilters(){return[this]}getFilters(){return[this]}},We=class e extends He{constructor(t,n){super(),this.filters=t,this.op=n,this.Dt=null}static create(t,n){return new e(t,n)}matches(t){return function(r){return r.op==="and"}(this)?this.filters.find(n=>!n.matches(t))===void 0:this.filters.find(n=>n.matches(t))!==void 0}getFlattenedFilters(){return this.Dt!==null||(this.Dt=this.filters.reduce((t,n)=>t.concat(n.getFlattenedFilters()),[])),this.Dt}getFilters(){return Object.assign([],this.filters)}};var Yn=class extends rt{constructor(t,n,r){super(t,n,r),this.key=W.fromName(r.referenceValue)}matches(t){let n=W.comparator(t.key,this.key);return this.matchesComparison(n)}},Xn=class extends rt{constructor(t,n){super(t,"in",n),this.keys=as("in",n)}matches(t){return this.keys.some(n=>n.isEqual(t.key))}},Zn=class extends rt{constructor(t,n){super(t,"not-in",n),this.keys=as("not-in",n)}matches(t){return!this.keys.some(n=>n.isEqual(t.key))}};function as(e,t){return(t.arrayValue?.values||[]).map(n=>W.fromName(n.referenceValue))}var tr=class extends rt{constructor(t,n){super(t,"array-contains",n)}matches(t){let n=t.data.field(this.field);return os(n)&&se(n.arrayValue,this.value)}},er=class extends rt{constructor(t,n){super(t,"in",n)}matches(t){let n=t.data.field(this.field);return n!==null&&se(this.value.arrayValue,n)}},nr=class extends rt{constructor(t,n){super(t,"not-in",n)}matches(t){if(se(this.value.arrayValue,{nullValue:"NULL_VALUE"}))return!1;let n=t.data.field(this.field);return n!==null&&n.nullValue===void 0&&!se(this.value.arrayValue,n)}},rr=class extends rt{constructor(t,n){super(t,"array-contains-any",n)}matches(t){let n=t.data.field(this.field);return!(!os(n)||!n.arrayValue.values)&&n.arrayValue.values.some(r=>se(this.value.arrayValue,r))}};var ae=class{constructor(t,n="asc"){this.field=t,this.dir=n}};var G=class e{static fromTimestamp(t){return new e(t)}static min(){return new e(new B(0,0))}static max(){return new e(new B(253402300799,999999999))}constructor(t){this.timestamp=t}compareTo(t){return this.timestamp._compareTo(t.timestamp)}isEqual(t){return this.timestamp.isEqual(t.timestamp)}toMicroseconds(){return 1e6*this.timestamp.seconds+this.timestamp.nanoseconds/1e3}toString(){return"SnapshotVersion("+this.timestamp.toString()+")"}toTimestamp(){return this.timestamp}};var ir=class e{constructor(t,n){this.comparator=t,this.root=n||tt.EMPTY}insert(t,n){return new e(this.comparator,this.root.insert(t,n,this.comparator).copy(null,null,tt.BLACK,null,null))}remove(t){return new e(this.comparator,this.root.remove(t,this.comparator).copy(null,null,tt.BLACK,null,null))}get(t){let n=this.root;for(;!n.isEmpty();){let r=this.comparator(t,n.key);if(r===0)return n.value;r<0?n=n.left:r>0&&(n=n.right)}return null}indexOf(t){let n=0,r=this.root;for(;!r.isEmpty();){let i=this.comparator(t,r.key);if(i===0)return n+r.left.size;i<0?r=r.left:(n+=r.left.size+1,r=r.right)}return-1}isEmpty(){return this.root.isEmpty()}get size(){return this.root.size}minKey(){return this.root.minKey()}maxKey(){return this.root.maxKey()}inorderTraversal(t){return this.root.inorderTraversal(t)}forEach(t){this.inorderTraversal((n,r)=>(t(n,r),!1))}toString(){let t=[];return this.inorderTraversal((n,r)=>(t.push(`${n}:${r}`),!1)),`{${t.join(", ")}}`}reverseTraversal(t){return this.root.reverseTraversal(t)}getIterator(){return new Pt(this.root,null,this.comparator,!1)}getIteratorFrom(t){return new Pt(this.root,t,this.comparator,!1)}getReverseIterator(){return new Pt(this.root,null,this.comparator,!0)}getReverseIteratorFrom(t){return new Pt(this.root,t,this.comparator,!0)}},Pt=class{constructor(t,n,r,i){this.isReverse=i,this.nodeStack=[];let s=1;for(;!t.isEmpty();)if(s=n?r(t.key,n):1,n&&i&&(s*=-1),s<0)t=this.isReverse?t.left:t.right;else{if(s===0){this.nodeStack.push(t);break}this.nodeStack.push(t),t=this.isReverse?t.right:t.left}}getNext(){let t=this.nodeStack.pop(),n={key:t.key,value:t.value};if(this.isReverse)for(t=t.left;!t.isEmpty();)this.nodeStack.push(t),t=t.right;else for(t=t.right;!t.isEmpty();)this.nodeStack.push(t),t=t.left;return n}hasNext(){return this.nodeStack.length>0}peek(){if(this.nodeStack.length===0)return null;let t=this.nodeStack[this.nodeStack.length-1];return{key:t.key,value:t.value}}},tt=class e{constructor(t,n,r,i,s){this.key=t,this.value=n,this.color=r??e.RED,this.left=i??e.EMPTY,this.right=s??e.EMPTY,this.size=this.left.size+1+this.right.size}copy(t,n,r,i,s){return new e(t??this.key,n??this.value,r??this.color,i??this.left,s??this.right)}isEmpty(){return!1}inorderTraversal(t){return this.left.inorderTraversal(t)||t(this.key,this.value)||this.right.inorderTraversal(t)}reverseTraversal(t){return this.right.reverseTraversal(t)||t(this.key,this.value)||this.left.reverseTraversal(t)}min(){return this.left.isEmpty()?this:this.left.min()}minKey(){return this.min().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(t,n,r){let i=this,s=r(t,i.key);return i=s<0?i.copy(null,null,null,i.left.insert(t,n,r),null):s===0?i.copy(null,n,null,null,null):i.copy(null,null,null,null,i.right.insert(t,n,r)),i.fixUp()}removeMin(){if(this.left.isEmpty())return e.EMPTY;let t=this;return t.left.isRed()||t.left.left.isRed()||(t=t.moveRedLeft()),t=t.copy(null,null,null,t.left.removeMin(),null),t.fixUp()}remove(t,n){let r,i=this;if(n(t,i.key)<0)i.left.isEmpty()||i.left.isRed()||i.left.left.isRed()||(i=i.moveRedLeft()),i=i.copy(null,null,null,i.left.remove(t,n),null);else{if(i.left.isRed()&&(i=i.rotateRight()),i.right.isEmpty()||i.right.isRed()||i.right.left.isRed()||(i=i.moveRedRight()),n(t,i.key)===0){if(i.right.isEmpty())return e.EMPTY;r=i.right.min(),i=i.copy(r.key,r.value,null,null,i.right.removeMin())}i=i.copy(null,null,null,null,i.right.remove(t,n))}return i.fixUp()}isRed(){return this.color}fixUp(){let t=this;return t.right.isRed()&&!t.left.isRed()&&(t=t.rotateLeft()),t.left.isRed()&&t.left.left.isRed()&&(t=t.rotateRight()),t.left.isRed()&&t.right.isRed()&&(t=t.colorFlip()),t}moveRedLeft(){let t=this.colorFlip();return t.right.left.isRed()&&(t=t.copy(null,null,null,null,t.right.rotateRight()),t=t.rotateLeft(),t=t.colorFlip()),t}moveRedRight(){let t=this.colorFlip();return t.left.left.isRed()&&(t=t.rotateRight(),t=t.colorFlip()),t}rotateLeft(){let t=this.copy(null,null,e.RED,null,this.right.left);return this.right.copy(null,null,this.color,t,null)}rotateRight(){let t=this.copy(null,null,e.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,t)}colorFlip(){let t=this.left.copy(null,null,!this.left.color,null,null),n=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,t,n)}checkMaxDepth(){let t=this.check();return Math.pow(2,t)<=this.size+1}check(){if(this.isRed()&&this.left.isRed())throw k(43730,{key:this.key,value:this.value});if(this.right.isRed())throw k(14113,{key:this.key,value:this.value});let t=this.left.check();if(t!==this.right.check())throw k(27949);return t+(this.isRed()?0:1)}};tt.EMPTY=null,tt.RED=!0,tt.BLACK=!1;tt.EMPTY=new class{constructor(){this.size=0}get key(){throw k(57766)}get value(){throw k(16141)}get color(){throw k(16727)}get left(){throw k(29726)}get right(){throw k(36894)}copy(t,n,r,i,s){return this}insert(t,n,r){return new tt(t,n)}remove(t,n){return this}isEmpty(){return!0}inorderTraversal(t){return!1}reverseTraversal(t){return!1}minKey(){return null}maxKey(){return null}isRed(){return!1}checkMaxDepth(){return!0}check(){return 0}};var Ke=class e{constructor(t){this.comparator=t,this.data=new ir(this.comparator)}has(t){return this.data.get(t)!==null}first(){return this.data.minKey()}last(){return this.data.maxKey()}get size(){return this.data.size}indexOf(t){return this.data.indexOf(t)}forEach(t){this.data.inorderTraversal((n,r)=>(t(n),!1))}forEachInRange(t,n){let r=this.data.getIteratorFrom(t[0]);for(;r.hasNext();){let i=r.getNext();if(this.comparator(i.key,t[1])>=0)return;n(i.key)}}forEachWhile(t,n){let r;for(r=n!==void 0?this.data.getIteratorFrom(n):this.data.getIterator();r.hasNext();)if(!t(r.getNext().key))return}firstAfterOrEqual(t){let n=this.data.getIteratorFrom(t);return n.hasNext()?n.getNext().key:null}getIterator(){return new Qe(this.data.getIterator())}getIteratorFrom(t){return new Qe(this.data.getIteratorFrom(t))}add(t){return this.copy(this.data.remove(t).insert(t,!0))}delete(t){return this.has(t)?this.copy(this.data.remove(t)):this}isEmpty(){return this.data.isEmpty()}unionWith(t){let n=this;return n.size<t.size&&(n=t,t=this),t.forEach(r=>{n=n.add(r)}),n}isEqual(t){if(!(t instanceof e)||this.size!==t.size)return!1;let n=this.data.getIterator(),r=t.data.getIterator();for(;n.hasNext();){let i=n.getNext().key,s=r.getNext().key;if(this.comparator(i,s)!==0)return!1}return!0}toArray(){let t=[];return this.forEach(n=>{t.push(n)}),t}toString(){let t=[];return this.forEach(n=>t.push(n)),"SortedSet("+t.toString()+")"}copy(t){let n=new e(this.comparator);return n.data=t,n}},Qe=class{constructor(t){this.iter=t}getNext(){return this.iter.getNext().key}hasNext(){return this.iter.hasNext()}};var Je=class e{constructor(t){this.fields=t,t.sort(ht.comparator)}static empty(){return new e([])}unionWith(t){let n=new Ke(ht.comparator);for(let r of this.fields)n=n.add(r);for(let r of t)n=n.add(r);return new e(n.toArray())}covers(t){for(let n of this.fields)if(n.isPrefixOf(t))return!0;return!1}isEqual(t){return zi(this.fields,t.fields,(n,r)=>n.isEqual(r))}};var Z=class e{constructor(t){this.value=t}static empty(){return new e({mapValue:{}})}field(t){if(t.isEmpty())return this.value;{let n=this.value;for(let r=0;r<t.length-1;++r)if(n=(n.mapValue.fields||{})[t.get(r)],!Fn(n))return null;return n=(n.mapValue.fields||{})[t.lastSegment()],n||null}}set(t,n){this.getFieldsMap(t.popLast())[t.lastSegment()]=Xt(n)}setAll(t){let n=ht.emptyPath(),r={},i=[];t.forEach((o,l)=>{if(!n.isImmediateParentOf(l)){let p=this.getFieldsMap(n);this.applyChanges(p,r,i),r={},i=[],n=l.popLast()}o?r[l.lastSegment()]=Xt(o):i.push(l.lastSegment())});let s=this.getFieldsMap(n);this.applyChanges(s,r,i)}delete(t){let n=this.field(t.popLast());Fn(n)&&n.mapValue.fields&&delete n.mapValue.fields[t.lastSegment()]}isEqual(t){return Be(this.value,t.value)}getFieldsMap(t){let n=this.value;n.mapValue.fields||(n.mapValue={fields:{}});for(let r=0;r<t.length;++r){let i=n.mapValue.fields[t.get(r)];Fn(i)&&i.mapValue.fields||(i={mapValue:{fields:{}}},n.mapValue.fields[t.get(r)]=i),n=i}return n.mapValue.fields}applyChanges(t,n,r){fn(n,(i,s)=>t[i]=s);for(let i of r)delete t[i]}clone(){return new e(Xt(this.value))}};var sr=class e{constructor(t,n,r,i,s,o,l){this.key=t,this.documentType=n,this.version=r,this.readTime=i,this.createTime=s,this.data=o,this.documentState=l}static newInvalidDocument(t){return new e(t,0,G.min(),G.min(),G.min(),Z.empty(),0)}static newFoundDocument(t,n,r,i){return new e(t,1,n,G.min(),r,i,0)}static newNoDocument(t,n){return new e(t,2,n,G.min(),G.min(),Z.empty(),0)}static newUnknownDocument(t,n){return new e(t,3,n,G.min(),G.min(),Z.empty(),2)}convertToFoundDocument(t,n){return!this.createTime.isEqual(G.min())||this.documentType!==2&&this.documentType!==0||(this.createTime=t),this.version=t,this.documentType=1,this.data=n,this.documentState=0,this}convertToNoDocument(t){return this.version=t,this.documentType=2,this.data=Z.empty(),this.documentState=0,this}convertToUnknownDocument(t){return this.version=t,this.documentType=3,this.data=Z.empty(),this.documentState=2,this}setHasCommittedMutations(){return this.documentState=2,this}setHasLocalMutations(){return this.documentState=1,this.version=G.min(),this}setReadTime(t){return this.readTime=t,this}get hasLocalMutations(){return this.documentState===1}get hasCommittedMutations(){return this.documentState===2}get hasPendingWrites(){return this.hasLocalMutations||this.hasCommittedMutations}isValidDocument(){return this.documentType!==0}isFoundDocument(){return this.documentType===1}isNoDocument(){return this.documentType===2}isUnknownDocument(){return this.documentType===3}isEqual(t){return t instanceof e&&this.key.isEqual(t.key)&&this.version.isEqual(t.version)&&this.documentType===t.documentType&&this.documentState===t.documentState&&this.data.isEqual(t.data)}mutableCopy(){return new e(this.key,this.documentType,this.version,this.readTime,this.createTime,this.data.clone(),this.documentState)}toString(){return`Document(${this.key}, ${this.version}, ${JSON.stringify(this.data.value)}, {createTime: ${this.createTime}}), {documentType: ${this.documentType}}), {documentState: ${this.documentState}})`}};var or=class{constructor(t,n=null,r=[],i=[],s=null,o=null,l=null){this.path=t,this.collectionGroup=n,this.orderBy=r,this.filters=i,this.limit=s,this.startAt=o,this.endAt=l,this.Nt=null}};function ki(e,t=null,n=[],r=[],i=null,s=null,o=null){return new or(e,t,n,r,i,s,o)}var ar=class{constructor(t,n=null,r=[],i=[],s=null,o="F",l=null,p=null){this.path=t,this.collectionGroup=n,this.explicitOrderBy=r,this.filters=i,this.limit=s,this.limitType=o,this.startAt=l,this.endAt=p,this.St=null,this.Ct=null,this.Bt=null,this.startAt,this.endAt}};function ra(e){let t=un(e);if(t.St===null){t.St=[];let n=new Set;for(let s of t.explicitOrderBy)t.St.push(s),n.add(s.field.canonicalString());let r=t.explicitOrderBy.length>0?t.explicitOrderBy[t.explicitOrderBy.length-1].dir:"asc";(function(o){let l=new Ke(ht.comparator);return o.filters.forEach(p=>{p.getFlattenedFilters().forEach(g=>{g.isInequality()&&(l=l.add(g.field))})}),l})(t).forEach(s=>{n.has(s.canonicalString())||s.isKeyField()||t.St.push(new ae(s,r))}),n.has(ht.keyField().canonicalString())||t.St.push(new ae(ht.keyField(),r))}return t.St}function ia(e){let t=un(e);return t.Ct||(t.Ct=sa(t,ra(e))),t.Ct}function sa(e,t){if(e.limitType==="F")return ki(e.path,e.collectionGroup,t,e.filters,e.limit,e.startAt,e.endAt);{t=t.map(i=>{let s=i.dir==="desc"?"asc":"desc";return new ae(i.field,s)});let n=e.endAt?new Ge(e.endAt.position,e.endAt.inclusive):null,r=e.startAt?new Ge(e.startAt.position,e.startAt.inclusive):null;return ki(e.path,e.collectionGroup,t,e.filters,e.limit,n,r)}}function cs(e,t){if(e.useProto3Json){if(isNaN(t))return{doubleValue:"NaN"};if(t===1/0)return{doubleValue:"Infinity"};if(t===-1/0)return{doubleValue:"-Infinity"}}return{doubleValue:ke(t)?"-0":t}}function Ne(e){return{integerValue:""+e}}function oa(e,t,n){return function(i){return typeof i=="number"&&Number.isInteger(i)&&!ke(i)&&i<=Number.MAX_SAFE_INTEGER&&i>=Number.MIN_SAFE_INTEGER}(t)?Ne(t):cs(e,t)}var kt=class{constructor(){this._=void 0}},cr=class extends kt{},ur=class extends kt{constructor(t){super(),this.elements=t}},lr=class extends kt{constructor(t){super(),this.elements=t}},ce=class extends kt{constructor(t,n){super(),this.serializer=t,this.Qt=n}},fr=class extends ce{},hr=class extends ce{},dr=class extends ce{};var Ye=class e{constructor(t,n){this.updateTime=t,this.exists=n}static none(){return new e}static exists(t){return new e(void 0,t)}static updateTime(t){return new e(t)}get isNone(){return this.updateTime===void 0&&this.exists===void 0}isEqual(t){return this.exists===t.exists&&(this.updateTime?!!t.updateTime&&this.updateTime.isEqual(t.updateTime):!t.updateTime)}},Lt=class{},Xe=class extends Lt{constructor(t,n,r,i=[]){super(),this.key=t,this.value=n,this.precondition=r,this.fieldTransforms=i,this.type=0}getFieldMask(){return null}},Ze=class extends Lt{constructor(t,n,r,i,s=[]){super(),this.key=t,this.data=n,this.fieldMask=r,this.precondition=i,this.fieldTransforms=s,this.type=1}getFieldMask(){return this.fieldMask}},tn=class extends Lt{constructor(t,n){super(),this.key=t,this.precondition=n,this.type=2,this.fieldTransforms=[]}getFieldMask(){return null}},en=class extends Lt{constructor(t,n){super(),this.key=t,this.precondition=n,this.type=3,this.fieldTransforms=[]}getFieldMask(){return null}};var aa={asc:"ASCENDING",desc:"DESCENDING"},ca={"<":"LESS_THAN","<=":"LESS_THAN_OR_EQUAL",">":"GREATER_THAN",">=":"GREATER_THAN_OR_EQUAL","==":"EQUAL","!=":"NOT_EQUAL","array-contains":"ARRAY_CONTAINS",in:"IN","not-in":"NOT_IN","array-contains-any":"ARRAY_CONTAINS_ANY"},ua={and:"AND",or:"OR"},pr=class{constructor(t,n){this.databaseId=t,this.useProto3Json=n}};function Se(e,t){return e.useProto3Json?`${new Date(1e3*t.seconds).toISOString().replace(/\.\d*/,"").replace("Z","")}.${("000000000"+t.nanoseconds).slice(-9)}Z`:{seconds:""+t.seconds,nanos:t.nanoseconds}}function Li(e,t){return e.useProto3Json?t.toBase64():t.toUint8Array()}function la(e,t){return Se(e,t.toTimestamp())}function Mi(e){return dt(!!e,49232),G.fromTimestamp(function(n){let r=wt(n);return new B(r.seconds,r.nanos)}(e))}function xr(e,t){return mr(e,t).canonicalString()}function mr(e,t){let n=function(i){return new U(["projects",i.projectId,"databases",i.database])}(e).child("documents");return t===void 0?n:n.child(t)}function gr(e,t){return xr(e.databaseId,t.path)}function fa(e,t){let n=function(i){let s=U.fromString(i);return dt(ls(s),10190,{key:s.toString()}),s}(t);if(n.get(1)!==e.databaseId.projectId)throw new E(y.INVALID_ARGUMENT,"Tried to deserialize key from different project: "+n.get(1)+" vs "+e.databaseId.projectId);if(n.get(3)!==e.databaseId.database)throw new E(y.INVALID_ARGUMENT,"Tried to deserialize key from different database: "+n.get(3)+" vs "+e.databaseId.database);return new W(function(i){return dt(i.length>4&&i.get(4)==="documents",29091,{key:i.toString()}),i.popFirst(5)}(n))}function Fi(e,t,n){return{name:gr(e,t),fields:n.value.mapValue.fields}}function ha(e,t){let n;if(t instanceof Xe)n={update:Fi(e,t.key,t.value)};else if(t instanceof tn)n={delete:gr(e,t.key)};else if(t instanceof Ze)n={update:Fi(e,t.key,t.data),updateMask:ya(t.fieldMask)};else{if(!(t instanceof en))return k(16599,{Ot:t.type});n={verify:gr(e,t.key)}}return t.fieldTransforms.length>0&&(n.updateTransforms=t.fieldTransforms.map(r=>function(s,o){let l=o.transform;if(l instanceof cr)return{fieldPath:o.field.canonicalString(),setToServerValue:"REQUEST_TIME"};if(l instanceof ur)return{fieldPath:o.field.canonicalString(),appendMissingElements:{values:l.elements}};if(l instanceof lr)return{fieldPath:o.field.canonicalString(),removeAllFromArray:{values:l.elements}};if(l instanceof fr)return{fieldPath:o.field.canonicalString(),increment:l.Qt};if(l instanceof hr)return{fieldPath:o.field.canonicalString(),minimum:l.Qt};if(l instanceof dr)return{fieldPath:o.field.canonicalString(),maximum:l.Qt};throw k(20930,{transform:o.transform})}(0,r))),t.precondition.isNone||(n.currentDocument=function(i,s){return s.updateTime!==void 0?{updateTime:la(i,s.updateTime)}:s.exists!==void 0?{exists:s.exists}:k(27497)}(e,t.precondition)),n}function da(e,t){let n={structuredQuery:{}},r=t.path,i;t.collectionGroup!==null?(i=r,n.structuredQuery.from=[{collectionId:t.collectionGroup,allDescendants:!0}]):(i=r.popLast(),n.structuredQuery.from=[{collectionId:r.lastSegment()}]),n.parent=function(g,_){return xr(g.databaseId,_)}(e,i);let s=function(g){if(g.length!==0)return us(We.create(g,"and"))}(t.filters);s&&(n.structuredQuery.where=s);let o=function(g){if(g.length!==0)return g.map(_=>function(N){return{field:Dt(N.field),direction:pa(N.dir)}}(_))}(t.orderBy);o&&(n.structuredQuery.orderBy=o);let l=function(g,_){return g.useProto3Json||Ki(_)?_:{value:_}}(e,t.limit);return l!==null&&(n.structuredQuery.limit=l),t.startAt&&(n.structuredQuery.startAt=function(g){return{before:g.inclusive,values:g.position}}(t.startAt)),t.endAt&&(n.structuredQuery.endAt=function(g){return{before:!g.inclusive,values:g.position}}(t.endAt)),{Mt:n,parent:i}}function pa(e){return aa[e]}function ma(e){return ca[e]}function ga(e){return ua[e]}function Dt(e){return{fieldPath:e.canonicalString()}}function us(e){return e instanceof rt?function(n){if(n.op==="=="){if(Oi(n.value))return{unaryFilter:{field:Dt(n.field),op:"IS_NAN"}};if(Ci(n.value))return{unaryFilter:{field:Dt(n.field),op:"IS_NULL"}}}else if(n.op==="!="){if(Oi(n.value))return{unaryFilter:{field:Dt(n.field),op:"IS_NOT_NAN"}};if(Ci(n.value))return{unaryFilter:{field:Dt(n.field),op:"IS_NOT_NULL"}}}return{fieldFilter:{field:Dt(n.field),op:ma(n.op),value:n.value}}}(e):e instanceof We?function(n){let r=n.getFilters().map(i=>us(i));return r.length===1?r[0]:{compositeFilter:{op:ga(n.op),filters:r}}}(e):k(54877,{filter:e})}function ya(e){let t=[];return e.fields.forEach(n=>t.push(n.canonicalString())),{fieldPaths:t}}function ls(e){return e.length>=4&&e.get(0)==="projects"&&e.get(2)==="databases"}function fs(e){return!!e&&typeof e._toProto=="function"&&e._protoValueType==="ProtoValue"}function Nr(e){return new pr(e,!0)}var yr=class{},_r=class extends yr{constructor(t,n,r,i){super(),this.authCredentials=t,this.appCheckCredentials=n,this.connection=r,this.serializer=i,this.qt=!1}Lt(){if(this.qt)throw new E(y.FAILED_PRECONDITION,"The client has already been terminated.")}le(t,n,r,i){return this.Lt(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then(([s,o])=>this.connection.le(t,mr(n,r),i,s,o)).catch(s=>{throw s.name==="FirebaseError"?(s.code===y.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),s):new E(y.UNKNOWN,s.toString())})}me(t,n,r,i,s){return this.Lt(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then(([o,l])=>this.connection.me(t,mr(n,r),i,o,l,s)).catch(o=>{throw o.name==="FirebaseError"?(o.code===y.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),o):new E(y.UNKNOWN,o.toString())})}terminate(){this.qt=!0,this.connection.terminate()}};async function hs(e,t){let n=un(e),r={writes:t.map(i=>ha(n.serializer,i))};await n.le("Commit",n.serializer.databaseId,U.emptyPath(),r)}async function _a(e,t){let n=un(e),{Mt:r,parent:i}=da(n.serializer,ia(t));return(await n.me("RunQuery",n.serializer.databaseId,i,{structuredQuery:r.structuredQuery})).filter(s=>!!s.document).map(s=>function(l,p,g){let _=fa(l,p.name),b=Mi(p.updateTime),N=p.createTime?Mi(p.createTime):G.min(),I=new Z({mapValue:{fields:p.fields}}),A=sr.newFoundDocument(_,b,N,I);return g?A.setHasCommittedMutations():A}(n.serializer,s.document,void 0))}var ds="ComponentProvider",Zt=new Map;function Sr(e){if(e._terminated)throw new E(y.FAILED_PRECONDITION,"The client has already been terminated.");if(!Zt.has(e)){te(ds,"Initializing Datastore");let t=function(s){return new Kn(s)}(function(s,o,l,p,g){return new qn(s,o,l,g.host,g.ssl,g.experimentalForceLongPolling,g.experimentalAutoDetectLongPolling,Wi(g.experimentalLongPollingOptions),g.useFetchStreams,g.isUsingEmulator,p,g._customHeaders,g.grpcFlowControlWindow)}(e._databaseId,e.app.options.appId||"",e._persistenceKey,e.app.options.apiKey,e._freezeSettings())),n=Nr(e._databaseId),r=function(s,o,l,p){return new _r(s,o,l,p)}(e._authCredentials,e._appCheckCredentials,t,n);Zt.set(e,r)}return Zt.get(e)}var ba=1048576,ps="firestore.googleapis.com",$i=!0,nn=class{constructor(t){if(t.host===void 0){if(t.ssl!==void 0)throw new E(y.INVALID_ARGUMENT,"Can't provide ssl option if host option is not set");this.host=ps,this.ssl=$i}else this.host=t.host,this.ssl=t.ssl??$i;if(this.isUsingEmulator=t.emulatorOptions!==void 0,this.credentials=t.credentials,this.ignoreUndefinedProperties=!!t.ignoreUndefinedProperties,this.localCache=t.localCache,t._customHeaders&&(this._customHeaders={...t._customHeaders}),t.cacheSizeBytes===void 0)this.cacheSizeBytes=41943040;else{if(t.cacheSizeBytes!==-1&&t.cacheSizeBytes<ba)throw new E(y.INVALID_ARGUMENT,"cacheSizeBytes must be at least 1048576");this.cacheSizeBytes=t.cacheSizeBytes}if(function(r,i,s,o){if(i===!0&&o===!0)throw new E(y.INVALID_ARGUMENT,`${r} and ${s} cannot be used together.`)}("experimentalForceLongPolling",t.experimentalForceLongPolling,"experimentalAutoDetectLongPolling",t.experimentalAutoDetectLongPolling),this.experimentalForceLongPolling=!!t.experimentalForceLongPolling,this.experimentalForceLongPolling?this.experimentalAutoDetectLongPolling=!1:t.experimentalAutoDetectLongPolling===void 0?this.experimentalAutoDetectLongPolling=!0:this.experimentalAutoDetectLongPolling=!!t.experimentalAutoDetectLongPolling,this.experimentalLongPollingOptions=Wi(t.experimentalLongPollingOptions??{}),function(r){if(r.timeoutSeconds!==void 0){if(isNaN(r.timeoutSeconds))throw new E(y.INVALID_ARGUMENT,`invalid long polling timeout: ${r.timeoutSeconds} (must not be NaN)`);if(r.timeoutSeconds<5)throw new E(y.INVALID_ARGUMENT,`invalid long polling timeout: ${r.timeoutSeconds} (minimum allowed value is 5)`);if(r.timeoutSeconds>30)throw new E(y.INVALID_ARGUMENT,`invalid long polling timeout: ${r.timeoutSeconds} (maximum allowed value is 30)`)}}(this.experimentalLongPollingOptions),this.useFetchStreams=!!t.useFetchStreams,t.grpcFlowControlWindow!==void 0){if(typeof t.grpcFlowControlWindow!="number"||t.grpcFlowControlWindow<=0||t.grpcFlowControlWindow>2147483647||!Number.isInteger(t.grpcFlowControlWindow))throw new E(y.INVALID_ARGUMENT,"grpcFlowControlWindow must be a positive integer and cannot exceed 2147483647");this.grpcFlowControlWindow=t.grpcFlowControlWindow}}isEqual(t){return this.host===t.host&&this.ssl===t.ssl&&this.credentials===t.credentials&&this.cacheSizeBytes===t.cacheSizeBytes&&this.experimentalForceLongPolling===t.experimentalForceLongPolling&&this.experimentalAutoDetectLongPolling===t.experimentalAutoDetectLongPolling&&function(r,i){return r.timeoutSeconds===i.timeoutSeconds}(this.experimentalLongPollingOptions,t.experimentalLongPollingOptions)&&this.ignoreUndefinedProperties===t.ignoreUndefinedProperties&&this.useFetchStreams===t.useFetchStreams&&this.grpcFlowControlWindow===t.grpcFlowControlWindow&&function(r,i){if(r===i)return!0;if(!r||!i)return!1;let s=Object.keys(r),o=Object.keys(i);if(s.length!==o.length)return!1;for(let l of s)if(r[l]!==i[l])return!1;return!0}(this._customHeaders,t._customHeaders)}},At=class{constructor(t,n,r,i){this._authCredentials=t,this._appCheckCredentials=n,this._databaseId=r,this._app=i,this.type="firestore-lite",this._persistenceKey="(lite)",this._settings=new nn({}),this._settingsFrozen=!1,this._emulatorOptions={},this._terminateTask="notTerminated"}get app(){if(!this._app)throw new E(y.FAILED_PRECONDITION,"Firestore was not initialized using the Firebase SDK. 'app' is not available");return this._app}get _initialized(){return this._settingsFrozen}get _terminated(){return this._terminateTask!=="notTerminated"}_setSettings(t){if(this._settingsFrozen)throw new E(y.FAILED_PRECONDITION,"Firestore has already been started and its settings can no longer be changed. You can only modify settings before calling any other methods on a Firestore object.");this._settings=new nn(t),this._emulatorOptions=t.emulatorOptions||{},t.credentials!==void 0&&(this._authCredentials=function(r){if(!r)return new $n;switch(r.type){case"firstParty":return new Bn(r.sessionIndex||"0",r.iamToken||null,r.authTokenFactory||null);case"provider":return r.client;default:throw new E(y.INVALID_ARGUMENT,"makeAuthCredentialsProvider failed due to invalid credential type")}}(t.credentials))}_getSettings(){return this._settings}_getEmulatorOptions(){return this._emulatorOptions}_freezeSettings(){return this._settingsFrozen=!0,this._settings}_delete(){return this._terminateTask==="notTerminated"&&(this._terminateTask=this._terminate()),this._terminateTask}async _restart(){this._terminateTask==="notTerminated"?await this._terminate():this._terminateTask="notTerminated"}toJSON(){return{app:this._app,databaseId:this._databaseId,settings:this._settings}}_terminate(){return function(n){let r=Zt.get(n);r&&(te(ds,"Removing Datastore"),Zt.delete(n),r.terminate())}(this),Promise.resolve()}};function Vr(e,t){let n=typeof e=="object"?e:gi(),r=typeof e=="string"?e:t||"(default)",i=di(n,"firestore/lite").getImmediate({identifier:r});if(!i._initialized){let s=Jr("firestore");s&&ms(i,...s)}return i}function ms(e,t,n,r={}){e=ln(e,At);let i=bn(t),s=e._getSettings(),o={...s,emulatorOptions:e._getEmulatorOptions()},l=`${t}:${n}`;i&&ti(`https://${l}`),s.host!==ps&&s.host!==l&&ji("Host has been set in both settings() and connectFirestoreEmulator(), emulator host will be used.");let p={...s,host:l,ssl:i,emulatorOptions:r};if(!gt(p,o)&&(e._setSettings(p),r.mockUserToken)){let g,_;if(typeof r.mockUserToken=="string")g=r.mockUserToken,_=q.MOCK_USER;else{g=Yr(r.mockUserToken,e._app?.options.projectId);let b=r.mockUserToken.sub||r.mockUserToken.user_id;if(!b)throw new E(y.INVALID_ARGUMENT,"mockUserToken must contain 'sub' or 'user_id' field!");_=new q(b)}e._authCredentials=new Un(new Ve(g,_))}}var ue=class e{constructor(t,n,r){this.converter=n,this._query=r,this.type="query",this.firestore=t}withConverter(t){return new e(this.firestore,t,this._query)}},z=class e{constructor(t,n,r){this.converter=n,this._key=r,this.type="document",this.firestore=t}get _path(){return this._key.path}get id(){return this._key.path.lastSegment()}get path(){return this._key.path.canonicalString()}get parent(){return new ct(this.firestore,this.converter,this._key.path.popLast())}withConverter(t){return new e(this.firestore,t,this._key)}toJSON(){return{type:e._jsonSchemaVersion,referencePath:this._key.toString()}}static fromJSON(t,n,r){if(de(n,e._jsonSchema))return new e(t,r||null,new W(U.fromString(n.referencePath)))}};z._jsonSchemaVersion="firestore/documentReference/1.0",z._jsonSchema={type:Q("string",z._jsonSchemaVersion),referencePath:Q("string")};var ct=class e extends ue{constructor(t,n,r){super(t,n,function(s){return new ar(s)}(r)),this._path=r,this.type="collection"}get id(){return this._query.path.lastSegment()}get path(){return this._query.path.canonicalString()}get parent(){let t=this._path.popLast();return t.isEmpty()?null:new z(this.firestore,null,new W(t))}withConverter(t){return new e(this.firestore,t,this._path)}};function dn(e,t,...n){if(e=yt(e),Gi("collection","path",t),e instanceof At){let r=U.fromString(t,...n);return Ai(r),new ct(e,null,r)}{if(!(e instanceof z||e instanceof ct))throw new E(y.INVALID_ARGUMENT,"Expected first argument to collection() to be a CollectionReference, a DocumentReference or FirebaseFirestore");let r=e._path.child(U.fromString(t,...n));return Ai(r),new ct(e.firestore,null,r)}}function Dr(e,t,...n){if(e=yt(e),arguments.length===1&&(t=Gn.newId()),Gi("doc","path",t),e instanceof At){let r=U.fromString(t,...n);return vi(r),new z(e,null,new W(r))}{if(!(e instanceof z||e instanceof ct))throw new E(y.INVALID_ARGUMENT,"Expected first argument to doc() to be a CollectionReference, a DocumentReference or FirebaseFirestore");let r=e._path.child(U.fromString(t,...n));return vi(r),new z(e.firestore,e instanceof ct?e.converter:null,new W(r))}}var et=class e{constructor(t,n=0){if(this.subtype=n,!Number.isInteger(n)||n<0||n>255)throw new E(y.INVALID_ARGUMENT,"The subtype for Bytes must be a value in the inclusive [0, 255] range.");this._byteString=t}static fromBase64String(t,n=0){try{return new e(Y.fromBase64String(t),n)}catch(r){throw new E(y.INVALID_ARGUMENT,"Failed to construct data from Base64 string: "+r)}}static fromUint8Array(t,n=0){return new e(Y.fromUint8Array(t),n)}toBase64(){return this._byteString.toBase64()}toUint8Array(){return this._byteString.toUint8Array()}get data(){return this.toUint8Array()}toString(){return"Bytes(base64: "+this.toBase64()+", subtype: "+this.subtype+")"}isEqual(t){return this.subtype===t.subtype&&this._byteString.isEqual(t._byteString)}toJSON(){let t={type:e._jsonSchemaVersion,bytes:this.toBase64()};return this.subtype!==0&&(t.subtype=this.subtype),t}static fromJSON(t){if(de(t,e._jsonSchema)){let n=t.subtype??0;return e.fromBase64String(t.bytes,n)}}};et._jsonSchemaVersion="firestore/bytes/1.0",et._jsonSchema={type:Q("string",et._jsonSchemaVersion),bytes:Q("string"),subtype:{...Q("number"),optional:!0}};var le=class{constructor(...t){for(let n=0;n<t.length;++n)if(t[n].length===0)throw new E(y.INVALID_ARGUMENT,"Invalid field name at argument $(i + 1). Field names must not be empty.");this._internalPath=new ht(t)}isEqual(t){return this._internalPath.isEqual(t._internalPath)}};var Mt=class{constructor(t){this.value=t}isEqual(t){return this.value===t.value}};var Ft=class{constructor(t,n){if(this.seconds=t,this.increment=n,!Number.isInteger(t)||t<0||t>4294967295)throw new Error("BsonTimestamp 'seconds' must be in the range of a 32-bit unsigned integer (0-4294967295).");if(!Number.isInteger(n)||n<0||n>4294967295)throw new Error("BsonTimestamp 'increment' must be in the range of a 32-bit unsigned integer (0-4294967295).")}isEqual(t){return this.seconds===t.seconds&&this.increment===t.increment}};var $t=class{constructor(t){this.stringValue=t,this.value=D.fromString(t)}isEqual(t){return!(!this.value.ot()||!t.value.ot())||this.value.compareTo(t.value)===0}toJSON(){return{$t:{stringValue:this.stringValue}}}};var fe=class{constructor(t){this._methodName=t}};var ut=class e{constructor(t,n){if(!isFinite(t)||t<-90||t>90)throw new E(y.INVALID_ARGUMENT,"Latitude must be a number between -90 and 90, but was: "+t);if(!isFinite(n)||n<-180||n>180)throw new E(y.INVALID_ARGUMENT,"Longitude must be a number between -180 and 180, but was: "+n);this._lat=t,this._long=n}get latitude(){return this._lat}get longitude(){return this._long}isEqual(t){return this._lat===t._lat&&this._long===t._long}_compareTo(t){return O(this._lat,t._lat)||O(this._long,t._long)}toJSON(){return{latitude:this._lat,longitude:this._long,type:e._jsonSchemaVersion}}static fromJSON(t){if(de(t,e._jsonSchema))return new e(t.latitude,t.longitude)}};ut._jsonSchemaVersion="firestore/geoPoint/1.0",ut._jsonSchema={type:Q("string",ut._jsonSchemaVersion),latitude:Q("number"),longitude:Q("number")};var Ut=class{constructor(t){this.value=t}isEqual(t){return this.value===t.value}};var It=class e{constructor(){this.type="MaxKey"}static instance(){return e.MAX_KEY_VALUE_INSTANCE||(e.MAX_KEY_VALUE_INSTANCE=new e),e.MAX_KEY_VALUE_INSTANCE}};It.MAX_KEY_VALUE_INSTANCE=null;var Tt=class e{constructor(){this.type="MinKey"}static instance(){return e.MIN_KEY_VALUE_INSTANCE||(e.MIN_KEY_VALUE_INSTANCE=new e),e.MIN_KEY_VALUE_INSTANCE}};Tt.MIN_KEY_VALUE_INSTANCE=null;var jt=class{constructor(t,n){this.pattern=t,this.options=n}isEqual(t){return this.pattern===t.pattern&&this.options===t.options}};var nt=class e{constructor(t){this._values=(t||[]).map(n=>n)}toArray(){return this._values.map(t=>t)}isEqual(t){return function(r,i){if(r.length!==i.length)return!1;for(let s=0;s<r.length;++s)if(r[s]!==i[s])return!1;return!0}(this._values,t._values)}toJSON(){return{type:e._jsonSchemaVersion,vectorValues:this._values}}static fromJSON(t){if(de(t,e._jsonSchema)){if(Array.isArray(t.vectorValues)&&t.vectorValues.every(n=>typeof n=="number"))return new e(t.vectorValues);throw new E(y.INVALID_ARGUMENT,"Expected 'vectorValues' field to be a number array")}}};nt._jsonSchemaVersion="firestore/vectorValue/1.0",nt._jsonSchema={type:Q("string",nt._jsonSchemaVersion),vectorValues:Q("object")};var wa=/^__.*__$/,br=class{constructor(t,n,r){this.data=t,this.fieldMask=n,this.fieldTransforms=r}toMutation(t,n){return this.fieldMask!==null?new Ze(t,this.data,this.fieldMask,n,this.fieldTransforms):new Xe(t,this.data,n,this.fieldTransforms)}};function gs(e){switch(e){case 0:case 2:case 1:return!0;case 3:case 4:return!1;default:throw k(40011,{dataSource:e})}}var wr=class e{constructor(t,n,r,i,s,o){this.settings=t,this.databaseId=n,this.serializer=r,this.ignoreUndefinedProperties=i,s===void 0&&this.validatePath(),this.fieldTransforms=s||[],this.fieldMask=o||[]}get path(){return this.settings.path}get dataSource(){return this.settings.dataSource}contextWith(t){return new e({...this.settings,...t},this.databaseId,this.serializer,this.ignoreUndefinedProperties,this.fieldTransforms,this.fieldMask)}childContextForField(t){let n=this.path?.child(t),r=this.contextWith({path:n,arrayElement:!1});return r.validatePathSegment(t),r}childContextForFieldPath(t){let n=this.path?.child(t),r=this.contextWith({path:n,arrayElement:!1});return r.validatePath(),r}childContextForArray(t){return this.contextWith({path:void 0,arrayElement:!0})}createError(t){return rn(t,this.settings.methodName,this.settings.hasConverter||!1,this.path,this.settings.targetDoc)}contains(t){return this.fieldMask.find(n=>t.isPrefixOf(n))!==void 0||this.fieldTransforms.find(n=>t.isPrefixOf(n.field))!==void 0}validatePath(){if(this.path)for(let t=0;t<this.path.length;t++)this.validatePathSegment(this.path.get(t))}validatePathSegment(t){if(t.length===0)throw this.createError("Document fields must not be empty");if(gs(this.dataSource)&&wa.test(t))throw this.createError('Document fields cannot begin and end with "__"')}},Er=class{constructor(t,n,r){this.databaseId=t,this.ignoreUndefinedProperties=n,this.serializer=r||Nr(t)}createContext(t,n,r,i=!1){return new wr({dataSource:t,methodName:n,targetDoc:r,path:ht.emptyPath(),arrayElement:!1,hasConverter:i},this.databaseId,this.serializer,this.ignoreUndefinedProperties)}};function ys(e){let t=e._freezeSettings(),n=Nr(e._databaseId);return new Er(e._databaseId,!!t.ignoreUndefinedProperties,n)}function _s(e,t,n,r,i,s={}){let o=e.createContext(s.merge||s.mergeFields?2:0,t,n,i);As("Data must be an object, but it was:",o,r);let l=ws(r,o),p,g;if(s.merge)p=new Je(o.fieldMask),g=o.fieldTransforms;else if(s.mergeFields){let _=[];for(let b of s.mergeFields){let N=Rr(t,b,n);if(!o.contains(N))throw new E(y.INVALID_ARGUMENT,`Field '${N}' is specified in your field mask but missing from your input data.`);Aa(_,N)||_.push(N)}p=new Je(_),g=o.fieldTransforms.filter(b=>p.covers(b.field))}else p=null,g=o.fieldTransforms;return new br(new Z(l),p,g)}function bs(e,t,n){if(vs(e=yt(e)))return As("Unsupported field value:",t,e),ws(e,t);if(e instanceof fe)return function(i,s){if(!gs(s.dataSource))throw s.createError(`${i._methodName}() can only be used with update() and set()`);if(!s.path)throw s.createError(`${i._methodName}() is not currently supported inside arrays`);let o=i._toFieldTransform(s);o&&s.fieldTransforms.push(o)}(e,t),null;if(e===void 0&&t.ignoreUndefinedProperties)return null;if(t.path&&t.fieldMask.push(t.path),e instanceof Array){if(t.settings.arrayElement&&t.dataSource!==4)throw t.createError("Nested arrays are not supported");return function(i,s){let o=[],l=0;for(let p of i){let g=bs(p,s.childContextForArray(l));g==null&&(g={nullValue:"NULL_VALUE"}),o.push(g),l++}return{arrayValue:{values:o}}}(e,t)}return function(i,s,o){if((i=yt(i))===null)return{nullValue:"NULL_VALUE"};if(typeof i=="number")return oa(s.serializer,i);if(typeof i=="boolean")return{booleanValue:i};if(typeof i=="string")return{stringValue:i};if(i instanceof Date){let l=B.fromDate(i);return{timestampValue:Se(s.serializer,l)}}if(i instanceof B){let l=new B(i.seconds,1e3*Math.floor(i.nanoseconds/1e3));return{timestampValue:Se(s.serializer,l)}}if(Es(i)){let l=B.fromInstant(i),p=new B(l.seconds,1e3*Math.floor(l.nanoseconds/1e3));return{timestampValue:Se(s.serializer,p)}}if(i instanceof ut)return{geoPointValue:{latitude:i.latitude,longitude:i.longitude}};if(i instanceof et)return i.subtype===0?{bytesValue:Li(s.serializer,i._byteString)}:function(p,g){let _=g.toUint8Array(),b=new Uint8Array(_.length+1);return b[0]=g.subtype,b.set(_,1),{mapValue:{fields:{[hn]:{bytesValue:Li(p,Y.fromUint8Array(b))}}}}}(s.serializer,i);if(i instanceof z){let l=s.databaseId,p=i.firestore._databaseId;if(!p.isEqual(l))throw s.createError(`Document reference is for database ${p.projectId}/${p.database} but should be for database ${l.projectId}/${l.database}`);return{referenceValue:xr(i.firestore._databaseId||s.databaseId,i._key.path)}}if(i instanceof nt)return function(p,g){let _=p instanceof nt?p.toArray():p;return{mapValue:{fields:{[Ji]:{stringValue:Yi},[Me]:{arrayValue:{values:_.map(N=>{if(typeof N!="number")throw g.createError("VectorValues must only contain numeric values.");return cs(g.serializer,N)})}}}}}}(i,s);if(i instanceof jt)return function(p){return{mapValue:{fields:{[ft]:{mapValue:{fields:{[Fe]:{stringValue:p.pattern},[$e]:{stringValue:p.options}}}}}}}}(i);if(i instanceof Mt)return function(p){return{mapValue:{fields:{[ie]:{stringValue:p.value}}}}}(i);if(i instanceof Ut)return function(p){return{mapValue:{fields:{[pe]:Ne(p.value)}}}}(i);if(i instanceof $t)return function(p){return{mapValue:{fields:{[Ot]:{stringValue:p.stringValue}}}}}(i);if(i instanceof Ft)return function(p){return{mapValue:{fields:{[bt]:{mapValue:{fields:{[Ue]:Ne(p.seconds),[je]:Ne(p.increment)}}}}}}}(i);if(i instanceof Tt)return function(){return{mapValue:{fields:{[Xi]:{nullValue:"NULL_VALUE"}}}}}();if(i instanceof It)return function(){return{mapValue:{fields:{[Tr]:{nullValue:"NULL_VALUE"}}}}}();if(fs(i))return i._toProto(s.serializer);throw s.createError(`Unsupported field value: ${Ir(i)}`)}(e,t)}function ws(e,t){let n={};return function(i){for(let s in i)if(Object.prototype.hasOwnProperty.call(i,s))return!1;return!0}(e)?t.path&&t.path.length>0&&t.fieldMask.push(t.path):fn(e,(r,i)=>{let s=bs(i,t.childContextForField(r));s!=null&&(n[r]=s)}),{mapValue:{fields:n}}}function Es(e){if(typeof e!="object"||e===null)return!1;if(typeof Temporal<"u"&&typeof Temporal.Instant=="function"&&e instanceof Temporal.Instant)return!0;let t=e;return t[Symbol.toStringTag]==="Temporal.Instant"&&typeof t.ht=="bigint"}function vs(e){return!(typeof e!="object"||e===null||e instanceof Array||e instanceof Date||e instanceof B||e instanceof ut||e instanceof et||e instanceof z||e instanceof fe||e instanceof nt||e instanceof Tt||e instanceof It||e instanceof Ut||e instanceof $t||e instanceof jt||e instanceof Mt||e instanceof Ft||Es(e)||fs(e))}function As(e,t,n){if(!vs(n)||!Hi(n)){let r=Ir(n);throw r==="an object"?t.createError(e+" a custom object"):t.createError(e+" "+r)}}function Rr(e,t,n){if((t=yt(t))instanceof le)return t._internalPath;if(typeof t=="string")return va(e,t);throw rn("Field path arguments must be of type string or ",e,!1,void 0,n)}var Ea=new RegExp("[~\\*/\\[\\]]");function va(e,t,n){if(t.search(Ea)>=0)throw rn(`Invalid field path (${t}). Paths must not contain '~', '*', '/', '[', or ']'`,e,!1,void 0,n);try{return new le(...t.split("."))._internalPath}catch{throw rn(`Invalid field path (${t}). Paths must not be empty, begin with '.', end with '.', or contain '..'`,e,!1,void 0,n)}}function rn(e,t,n,r,i){let s=r&&!r.isEmpty(),o=i!==void 0,l=`Function ${t}() called with invalid data`;n&&(l+=" (via `toFirestore()`)"),l+=". ";let p="";return(s||o)&&(p+=" (found",s&&(p+=` in field ${r}`),o&&(p+=` in document ${i}`),p+=")"),new E(y.INVALID_ARGUMENT,l+e+p)}function Aa(e,t){return e.some(n=>n.isEqual(t))}var sn=class{constructor(t,n,r,i,s){this._firestore=t,this._userDataWriter=n,this._key=r,this._document=i,this._converter=s}get id(){return this._key.path.lastSegment()}get ref(){return new z(this._firestore,this._converter,this._key)}exists(){return this._document!==null}data(){if(this._document){if(this._converter){let t=new he(this._firestore,this._userDataWriter,this._key,this._document,null);return this._converter.fromFirestore(t)}return this._userDataWriter.convertValue(this._document.data.value)}}_fieldsProto(){return this._document?.data.clone().value.mapValue.fields??void 0}get(t){if(this._document){let n=this._document.data.field(Rr("DocumentSnapshot.get",t));if(n!==null)return this._userDataWriter.convertValue(n)}}},he=class extends sn{data(){return super.data()}},on=class{constructor(t,n){this._docs=n,this.query=t}get docs(){return[...this._docs]}get size(){return this.docs.length}get empty(){return this.docs.length===0}forEach(t,n){this._docs.forEach(t,n)}};var vr=class{convertValue(t,n="none"){switch(Et(t)){case 0:return null;case 2:return t.booleanValue;case 3:if("mapValue"in t){if(ze(t))return this.convertToInt32Value(t.mapValue);if(vt(t))return this.convertToDecimal128Value(t.mapValue)}return j(t.integerValue||t.doubleValue);case 4:return this.convertTimestamp(t.timestampValue);case 6:return this.convertServerTimestamp(t,n);case 7:return t.stringValue;case 8:return"bytesValue"in t?this.convertBytes(Le(t.bytesValue)):this.convertToBytesWithSubtype(t.mapValue);case 9:return this.convertReference(t.referenceValue);case 11:return this.convertGeoPoint(t.geoPointValue);case 13:return this.convertArray(t.arrayValue,n);case 15:return this.convertObject(t.mapValue,n);case 14:return this.convertVectorValue(t.mapValue);case 12:return this.convertToRegexValue(t.mapValue);case 10:return this.convertToBsonObjectId(t.mapValue);case 5:return this.convertToBsonTimestamp(t.mapValue);case 16:return It.instance();case 1:return Tt.instance();default:throw k(62114,{value:t})}}convertObject(t,n){return this.convertObjectMap(t.fields,n)}convertObjectMap(t,n="none"){let r={};return fn(t,(i,s)=>{r[i]=this.convertValue(s,n)}),r}convertVectorValue(t){let n=t.fields?.[Me].arrayValue?.values?.map(r=>j(r.doubleValue));return new nt(n)}convertToBsonObjectId(t){let n=t.fields?.[ie]?.stringValue??"";return new Mt(n)}convertToBytesWithSubtype(t){let n=t.fields?.[hn],r=n?.bytesValue;if(!r)throw new Error("Received incorrect bytesValue for Bytes with subtype");let i=Le(r).toUint8Array();if(i.length===0)throw new Error("Received empty bytesValue for Bytes with subtype");let s=i[0],o=i.slice(1);return new et(Y.fromUint8Array(o),s)}convertToBsonTimestamp(t){let n=t.fields?.[bt],r=Number(n?.mapValue?.fields?.[Ue]?.integerValue),i=Number(n?.mapValue?.fields?.[je]?.integerValue);return new Ft(r,i)}convertToRegexValue(t){let n=t.fields?.[ft]?.mapValue?.fields?.[Fe]?.stringValue??"",r=t.fields?.[ft]?.mapValue?.fields?.[$e]?.stringValue??"";return new jt(n,r)}convertToInt32Value(t){let n=Number(t.fields?.[pe]?.integerValue);return new Ut(n)}convertToDecimal128Value(t){let n=t.fields?.[Ot]?.stringValue??"";return new $t(n)}convertGeoPoint(t){return new ut(j(t.latitude),j(t.longitude))}convertArray(t,n){return(t.values||[]).map(r=>this.convertValue(r,n))}convertServerTimestamp(t,n){switch(n){case"previous":let r=Qi(t);return r==null?null:this.convertValue(r,n);case"estimate":return this.convertTimestamp(re(t));default:return null}}convertTimestamp(t){let n=wt(t);return new B(n.seconds,n.nanos)}convertDocumentKey(t,n){let r=U.fromString(t);dt(ls(r),9688,{name:t});let i=new Ce(r.get(1),r.get(3)),s=new W(r.popFirst(5));return i.isEqual(n)||cn(`A document reference to ${s} refers to a different database (${i.projectId}/${i.database}), which is not supported. It will be treated as a reference in the current database (${n.projectId}/${n.database}) instead.`),s}};function Is(e,t,n){let r;return r=e?n&&(n.merge||n.mergeFields)?e.toFirestore(t,n):e.toFirestore(t):t,r}var an=class extends vr{constructor(t){super(),this.firestore=t}convertBytes(t){return new et(t)}convertReference(t){let n=this.convertDocumentKey(t,this.firestore._databaseId);return new z(this.firestore,null,n)}};function Pr(e){(function(i){if(i.limitType==="L"&&i.explicitOrderBy.length===0)throw new E(y.UNIMPLEMENTED,"limitToLast() queries require specifying at least one orderBy() clause")})((e=ln(e,ue))._query);let t=Sr(e.firestore),n=new an(e.firestore);return _a(t,e._query).then(r=>{let i=r.map(s=>new he(e.firestore,n,s.key,s,e.converter));return e._query.limitType==="L"&&i.reverse(),new on(e,i)})}function Cr(e,t,n){let r=Is((e=ln(e,z)).converter,t,n),i=_s(ys(e.firestore),"setDoc",e._key,r,e.converter!==null,n);return hs(Sr(e.firestore),[i.toMutation(e._key,Ye.none())])}var Ts="4.20.0";(function(){Ui(`${mi}_lite`),Qt(new st("firestore/lite",(t,{instanceIdentifier:n,options:r})=>{let i=t.getProvider("app").getImmediate(),s=new At(new De(t.getProvider("auth-internal")),new Pe(i,t.getProvider("app-check-internal")),qi(i,n),i);return r&&s._setSettings(r),s},"PUBLIC").setMultipleInstances(!0)),lt("firestore-lite",Ts,""),lt("firestore-lite",Ts,"esm2020")})();import{firebaseConfig as Ia}from"./config.js";var Ns=Vr(On(Ia)),v=e=>document.querySelector(e),V=e=>String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),K=e=>(+e||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}),kr=e=>String(e).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"outros",pn=e=>(e=String(e||"").replace(/\D/g,""),e.length>=10?`(${e.slice(0,2)}) ${e.slice(2,e.length-4)}-${e.slice(-4)}`:e),H={},x={},C={};try{C=JSON.parse(localStorage.getItem("sj-pedido")||"{}")||{}}catch{C={}}var Fr=()=>{try{localStorage.setItem("sj-pedido",JSON.stringify(C))}catch{}},Ta={espeto:'<path d="M3 21L21 3" stroke-width="1.6"/><rect x="5.5" y="11.5" width="5" height="5" rx="1.4" transform="rotate(-45 8 14)" fill="currentColor" stroke="none"/><rect x="9.5" y="7.5" width="5" height="5" rx="1.4" transform="rotate(-45 12 10)" fill="currentColor" stroke="none" opacity=".75"/><rect x="13.5" y="3.5" width="5" height="5" rx="1.4" transform="rotate(-45 16 6)" fill="currentColor" stroke="none"/>',prato:'<circle cx="12" cy="13" r="8"/><circle cx="12" cy="13" r="4.5" opacity=".6"/><path d="M5 4v4M7 4v4M6 8v12M19 4c-1.5 1-2 3-2 5h2v11"/>',bebida:'<path d="M7 3h10l-1.5 18h-7z"/><path d="M7.6 9h8.8"/><path d="M14 3l2-2"/>',acomp:'<path d="M3 12h18a9 9 0 01-18 0z"/><path d="M8 8c0-2 2-2 2-4M12 8c0-2 2-2 2-4"/>',outro:'<path d="M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M8 9h8M8 13h8"/>'},xa=e=>(e=kr(e),/espet|carne|churras/.test(e)?"espeto":/jantinh|prato|kit|combo|refei/.test(e)?"prato":/bebid|refri|suco|agua|cerv/.test(e)?"bebida":/acomp|porc|guarn|prepar|arroz|feij|mandioc/.test(e)?"acomp":"outro"),Na=e=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${Ta[e]}</svg>`,w={};try{w=JSON.parse(localStorage.getItem("sj-cliente")||"{}")||{}}catch{w={}}var Sa=()=>{try{let{obs:e,...t}=w;localStorage.setItem("sj-cliente",JSON.stringify(t))}catch{}};async function Ss(){let e;try{e=(await Pr(dn(Ns,"cardapio"))).docs}catch{v("#menu").innerHTML='<p class="vazio">N\xE3o deu para carregar o card\xE1pio. Verifique a internet e tente de novo.</p>';return}H={},x={},e.forEach(t=>{if(t.id==="_info")x=t.data();else{let n=t.data();n.disp&&(H[t.id]={...n,id:t.id})}});for(let t in C)H[t]||delete C[t];Fr(),Ds(),mn()}var Or,Lr=["domingo","segunda","ter\xE7a","quarta","quinta","sexta","s\xE1bado"],qt=e=>{let[t,n]=e.split(":");return+n?`${+t}h${n}`:`${+t}h`},Vs=()=>{let e=new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date),t=n=>e.find(r=>r.type===n)?.value;return{d:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(t("weekday")),m:+t("hour")*60+ +t("minute")}},me=e=>{let[t,n]=e.split(":");return+t*60+ +n};function Va(e){if(!e)return null;let{d:t,m:n}=Vs(),r=s=>(e[s]?.on?e[s].t||[]:[]).filter(o=>o.a&&o.f).map(o=>[o.a,o.f]);for(let s of r(t)){let o=me(s[0]),l=me(s[1]);if(l>o?n>=o&&n<l:n>=o)return{aberto:!0,txt:"Aberto agora \xB7 fecha \xE0s "+qt(s[1])}}let i=(t+6)%7;for(let s of r(i)){let o=me(s[0]),l=me(s[1]);if(l<=o&&n<l)return{aberto:!0,txt:"Aberto agora \xB7 fecha \xE0s "+qt(s[1])}}for(let s of r(t).sort())if(me(s[0])>n)return{aberto:!1,txt:"Fechado \xB7 abre hoje \xE0s "+qt(s[0])};for(let s=1;s<=7;s++){let o=(t+s)%7,l=r(o).sort();if(l.length)return{aberto:!1,txt:`Fechado \xB7 abre ${s===1?"amanh\xE3":Lr[o]} \xE0s ${qt(l[0][0])}`}}return{aberto:!1,txt:"Fechado"}}function Da(e){return[1,2,3,4,5,6,0].map(t=>{let n=e[t]?.on?(e[t].t||[]).filter(r=>r.a&&r.f).map(r=>[r.a,r.f]):[];return`<div class="hl${t===Vs().d?" hj":""}"><span>${Lr[t][0].toUpperCase()+Lr[t].slice(1)}</span><span>${n.length?n.map(r=>qt(r[0])+" \xE0s "+qt(r[1])).join(" e "):"Fechado"}</span></div>`}).join("")}function Ds(){let e=x.cats||[],t=new Map;Object.values(H).sort((I,A)=>I.nome.localeCompare(A.nome,"pt-BR")).forEach(I=>{let A=I.cat||"Outros";t.has(A)||t.set(A,[]),t.get(A).push(I)});let n=[...t.keys()].sort((I,A)=>{let L=e.indexOf(I),P=e.indexOf(A);return(L<0?999:L)-(P<0?999:P)||I.localeCompare(A,"pt-BR")}),r=x.aberto===!1,i=Va(x.horas),s=i&&!i.aberto,o=v("#pStatus");o.classList.toggle("off",r||s),o.querySelector("span").textContent=r?"Fechado no momento":i?i.txt:"Aberto para pedidos";{let I=x.ens||[],A=I.some(L=>!/retir|balc|busca/i.test(L.nome));v("#pTipo span").textContent=A?"Retirada e entrega":"S\xF3 retirada"}let l=v("#pHor");l.hidden=!!x.horas||!x.horario,l.querySelector("span").textContent=x.horario||"";let p=v("#aviso"),g=r?"Estamos fechados no momento. D\xE1 para ver o card\xE1pio, e os pedidos voltam em breve.":s?`${i.txt.replace("Fechado \xB7 ","Estamos fechados agora. A loja ")}. Voc\xEA j\xE1 pode montar e enviar o pedido, e ele \xE9 preparado quando abrirmos.`:x.aviso||"";p.hidden=!g,p.classList.toggle("off",r||s),p.firstElementChild.textContent=g,v("#tabs").innerHTML=n.map((I,A)=>`<a href="#c-${kr(I)}"${A?"":' class="on"'}>${V(I)}</a>`).join(""),v("#menu").innerHTML=n.length?n.map(I=>`<section id="c-${kr(I)}"><h2>${V(I)}</h2><div class="list">${t.get(I).map(A=>`<article class="item">${A.foto?`<img class="ico foto" src="${A.foto}" alt="${V(A.nome)}" loading="lazy">`:`<span class="ico">${Na(xa(I))}</span>`}<div class="info"><h3>${V(A.nome)}</h3>${A.desc||A.porcao?`<p>${V([A.desc,A.porcao].filter(Boolean).join(" \xB7 "))}</p>`:""}<span class="preco">${K(A.preco)}</span></div>${r?"":`<div class="qty" data-id="${V(A.id)}"><button class="m" type="button" aria-label="Tirar ${V(A.nome)}">\u2212</button><b>0</b><button class="a" type="button" aria-label="Adicionar ${V(A.nome)}">+</button></div>`}</article>`).join("")}</div></section>`).join(""):'<p class="vazio">O card\xE1pio est\xE1 sendo preparado. Volte daqui a pouco!</p>';let _=x.whats?pn(x.whats):"";v("#fEnd").textContent=x.end||"Em breve";let b=v("#fMaps");b.hidden=!x.maps,x.maps&&(b.href=x.maps),x.horas?v("#fHor").innerHTML=`<div class="hrs">${Da(x.horas)}</div>`:v("#fHor").textContent=x.horario||"Em breve",v("#fWa").innerHTML=_?`<a href="https://wa.me/55${V(x.whats)}" target="_blank" rel="noopener">${V(_)}</a>`:"Em breve";let N=[...document.querySelectorAll("#tabs a")];Or?.disconnect(),Or=new IntersectionObserver(I=>{I.forEach(A=>{A.isIntersecting&&N.forEach(L=>{let P=L.getAttribute("href")==="#"+A.target.id;L.classList.toggle("on",P),P&&L.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})})})},{rootMargin:"-30% 0px -60% 0px"}),document.querySelectorAll("#menu section").forEach(I=>Or.observe(I))}function mn(){let e=0,t=0;document.querySelectorAll(".qty").forEach(r=>{let i=C[r.dataset.id]||0;r.querySelector("b").textContent=i,r.classList.toggle("has",i>0)});let n=Object.keys(C).filter(r=>C[r]>0&&H[r]);n.forEach(r=>{e+=C[r],t+=C[r]*H[r].preco}),v("#bq").textContent=e,v("#bt").textContent=K(t),v("#bar").classList.toggle("show",e>0&&x.aberto!==!1),Gt.classList.contains("show")&&Mr===1&&jr(),!n.length&&Gt.classList.contains("show")&&Mr===1&&xt(),!n.length&&v("#sheet").classList.contains("show")&&xt()}var $r=()=>Object.keys(C).filter(e=>C[e]>0&&H[e]),Rs=()=>$r().reduce((e,t)=>e+C[t]*H[t].preco,0),Ur=()=>(x.ens||[]).find(e=>e.id===w.ent),pt=()=>{let e=Ur();return!!e&&!/retir|balc|busca/i.test(e.nome)},Ra=()=>Pa(Ur()?.taxa);function Pa(e){return+e||0}var Gt=v("#sheet"),zt=v("#msg"),Mr=1,gn=e=>{Mr=e,document.querySelectorAll("#steps span").forEach(t=>{let n=+t.dataset.s;t.classList.toggle("on",n===e),t.classList.toggle("ok",n<e)}),v("#steps").hidden=e>3,zt.textContent=""};function jr(){gn(1),v("#st").textContent="Seu carrinho";let e=$r(),t=Rs();v("#corpo").innerHTML=e.length?e.map(n=>`<div class="ln"><div><span class="nm">${V(H[n].nome)}</span><small>${K(H[n].preco)} cada \xB7 ${K(C[n]*H[n].preco)}</small></div><div class="qty has" data-id="${V(n)}"><button class="m" type="button" aria-label="Tirar">\u2212</button><b>${C[n]}</b><button class="a" type="button" aria-label="Adicionar">+</button></div></div>`).join("")+`<div class="tot"><span>Subtotal</span><span>${K(t)}</span></div><div class="acts"><button class="wa" type="button" id="p1go" style="background:var(--vinho);box-shadow:0 8px 20px rgba(90,13,16,.25)">Continuar</button><button class="lk" type="button" id="p1add">+ Adicionar mais itens</button></div>`:'<p class="vazio" style="padding:20px 0">Seu carrinho est\xE1 vazio.</p>',v("#p1go")&&(v("#p1go").onclick=Ps),v("#p1add")&&(v("#p1add").onclick=xt)}function xs(e,t,n,r=()=>""){return`<div class="opts">${t.map(i=>`<label class="opt"><input type="radio" name="${e}" value="${V(i.id)}" ${i.id===n?"checked":""}>${V(i.nome)}${r(i)}</label>`).join("")}</div>`}function Ps(){gn(2),v("#st").textContent="Seus dados";let e=x.ens||[],t=x.pgs||[];!w.ent&&e.length===1&&(w.ent=e[0].id),v("#corpo").innerHTML=`<label>Seu nome *<input id="fNome" autocomplete="name" value="${V(w.nome||"")}" placeholder="Como te chamamos na retirada"></label>
  <label>WhatsApp *<input id="fTel" type="tel" inputmode="tel" autocomplete="tel" value="${V(w.tel?pn(w.tel):"")}" placeholder="(62) 99999-9999"></label>
  ${e.length?`<label>Como vai receber? *</label>${xs("ent",e,w.ent,r=>r.taxa?`<small>+ ${K(r.taxa)}</small>`:"<small>gr\xE1tis</small>")}`:""}
  <div id="endBox" ${pt()?"":"hidden"}><label>Endere\xE7o de entrega *<input id="fEndC" autocomplete="street-address" value="${V(w.end||"")}" placeholder="Rua, n\xFAmero, bairro, refer\xEAncia"></label><button class="gps" type="button" id="fGps">${w.loc?"\u2713 Localiza\xE7\xE3o enviada (toque para atualizar)":"\u{1F4CD} Enviar minha localiza\xE7\xE3o"}</button></div>
  ${t.length?`<label>Forma de pagamento *</label>${xs("pg",t,w.pg)}`:""}
  <label>Quando? *</label><div class="opts"><label class="opt"><input type="radio" name="ret" value="agora" ${w.ret!=="hora"?"checked":""}>O quanto antes</label><label class="opt"><input type="radio" name="ret" value="hora" ${w.ret==="hora"?"checked":""}>Escolher hor\xE1rio<input id="fHora" type="time" value="${V(w.hora||"")}" style="margin:0 0 0 auto;width:auto;padding:6px 10px" ${w.ret==="hora"?"":"disabled"}></label></div>
  <label>Observa\xE7\xE3o (opcional)<textarea id="fObs" placeholder="Ex.: sem vinagrete, espeto bem passado">${V(w.obs||"")}</textarea></label>
  <div class="acts"><button class="wa" type="button" id="p2go" style="background:var(--vinho);box-shadow:0 8px 20px rgba(90,13,16,.25)">Revisar pedido</button><button class="lk" type="button" id="p2back">\u2190 Voltar ao carrinho</button></div>`;let n=v("#corpo");n.querySelector("#fTel").addEventListener("input",r=>{r.target.value=pn(r.target.value)}),n.addEventListener("input",r=>r.target.classList.remove("err")),n.addEventListener("change",r=>{r.target.name==="ent"&&(w.ent=r.target.value,v("#endBox").hidden=!pt()),r.target.name==="ret"&&(v("#fHora").disabled=r.target.value!=="hora",r.target.value==="hora"&&v("#fHora").focus())}),n.querySelector("#fGps").onclick=()=>{let r=v("#fGps");if(!navigator.geolocation){r.textContent="Seu celular n\xE3o permite enviar a localiza\xE7\xE3o";return}r.textContent="Pegando sua localiza\xE7\xE3o\u2026",navigator.geolocation.getCurrentPosition(i=>{w.loc=`https://maps.google.com/?q=${i.coords.latitude.toFixed(6)},${i.coords.longitude.toFixed(6)}`,r.textContent="\u2713 Localiza\xE7\xE3o enviada (toque para atualizar)"},()=>{r.textContent="N\xE3o deu para pegar a localiza\xE7\xE3o. Escreva o endere\xE7o."},{enableHighAccuracy:!0,timeout:15e3})},v("#p2back").onclick=jr,v("#p2go").onclick=()=>{let r=s=>n.querySelector(s);n.querySelectorAll(".err").forEach(s=>s.classList.remove("err")),w.nome=r("#fNome").value.trim(),w.tel=r("#fTel").value.replace(/\D/g,""),w.ent=n.querySelector("[name=ent]:checked")?.value||"",w.pg=n.querySelector("[name=pg]:checked")?.value||"",w.ret=n.querySelector("[name=ret]:checked")?.value||"agora",w.hora=r("#fHora").value,w.end=r("#fEndC")?.value.trim()||"",w.obs=r("#fObs").value.trim(),Sa();let i=[];if(w.nome||i.push(["#fNome","seu nome"]),w.tel.length<10&&i.push(["#fTel","um WhatsApp v\xE1lido com DDD"]),e.length&&!w.ent&&i.push([".opts","como vai receber"]),pt()&&!w.end&&i.push(["#fEndC","o endere\xE7o"]),t.length&&!w.pg&&i.push([null,"a forma de pagamento"]),w.ret==="hora"&&!w.hora&&i.push(["#fHora","o hor\xE1rio"]),i.length){i.forEach(([o])=>o&&o!==".opts"&&r(o)?.classList.add("err")),zt.style.color="#b3261e",zt.textContent="Falta preencher: "+i.map(o=>o[1]).join(", ")+".";let s=i[0][0];s&&s!==".opts"&&r(s)?.focus();return}zt.style.color="",Ca()}}function Ca(){gn(3),v("#st").textContent="Confirme seu pedido";let e=$r(),t=Rs(),n=pt()?Ra():0,r=Ur(),i=(x.pgs||[]).find(s=>s.id===w.pg);v("#corpo").innerHTML=`<div class="rv">${e.map(s=>`<div class="r"><span>${C[s]}\xD7 ${V(H[s].nome)}</span><b>${K(C[s]*H[s].preco)}</b></div>`).join("")}${n?`<div class="r"><span>Taxa de entrega</span><b>${K(n)}</b></div>`:""}<div class="r" style="font-size:18px"><span style="color:var(--ink);font-weight:700">Total</span><b>${K(t+n)}</b></div></div>
  <div class="rv"><div class="r"><span>Nome</span><b>${V(w.nome)}</b></div><div class="r"><span>WhatsApp</span><b>${V(pn(w.tel))}</b></div>${r?`<div class="r"><span>Recebe</span><b>${V(r.nome)}</b></div>`:""}${pt()?`<div class="r"><span>Endere\xE7o</span><b>${V(w.end)}${w.loc?" \xB7 com localiza\xE7\xE3o":""}</b></div>`:""}${i?`<div class="r"><span>Pagamento</span><b>${V(i.nome)}</b></div>`:""}<div class="r"><span>Quando</span><b>${w.ret==="hora"?"\xC0s "+V(w.hora):"O quanto antes"}</b></div>${w.obs?`<div class="r"><span>Obs.</span><b>${V(w.obs)}</b></div>`:""}</div>
  <div class="acts"><button class="wa" type="button" id="p3go" style="background:var(--ok)">Fazer pedido \xB7 ${K(t+n)}</button><button class="lk" type="button" id="p3back">\u2190 Alterar dados</button></div><p class="note">O pagamento \xE9 feito na ${r&&pt()?"entrega":"retirada"}${i&&/pix/i.test(i.nome)&&x.pix?" ou por Pix (a chave aparece depois)":""}.</p>`,v("#p3back").onclick=Ps,v("#p3go").onclick=async()=>{let s=v("#p3go");s.disabled=!0,s.textContent="Enviando\u2026";let o=Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*32)]).join(""),l={nome:w.nome.slice(0,80),tel:w.tel.slice(0,20),itens:e.map(p=>({r:p,nome:H[p].nome,q:C[p],p:H[p].preco})),sub:t,taxa:n,total:t+n,entrega:w.ent||"",entregaNome:r?.nome||"",pagamento:w.pg||"",pagamentoNome:i?.nome||"",retirada:w.ret==="hora"?w.hora:"agora",end:pt()?w.end.slice(0,300):"",loc:pt()?(w.loc||"").slice(0,200):"",obs:(w.obs||"").slice(0,500),status:"novo",t:Date.now(),cod:o};try{await Cr(Dr(dn(Ns,"encomendas")),l),ka(l,i)}catch(p){console.error(p),s.disabled=!1,s.textContent="Tentar de novo",zt.style.color="#b3261e",zt.textContent="N\xE3o deu para enviar. Verifique a internet e tente de novo."}}}var Oa=e=>`*Pedido online #${e.cod} \u2013 Santa Jantinha*
Nome: ${e.nome}

${e.itens.map(t=>`\u2022 ${t.q}x ${t.nome} \u2013 ${K(t.q*t.p)}`).join(`
`)}${e.taxa?`
Taxa de entrega: ${K(e.taxa)}`:""}
*Total: ${K(e.total)}*
${e.entregaNome?"Recebe: "+e.entregaNome+`
`:""}${e.end?"Endere\xE7o: "+e.end+`
`:""}${e.loc?"Localiza\xE7\xE3o: "+e.loc+`
`:""}${e.pagamentoNome?"Pagamento: "+e.pagamentoNome+`
`:""}Quando: ${e.retirada==="agora"?"o quanto antes":"\xE0s "+e.retirada}${e.obs?`
Obs.: `+e.obs:""}`;function ka(e,t){gn(4),v("#st").textContent="Pedido enviado!",C={},Fr(),mn(),v("#corpo").innerHTML=`<div class="ok-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div><p class="cen" style="margin:0">N\xFAmero do seu pedido</p><div class="cod">#${V(e.cod)}</div><p class="cen">Recebemos seu pedido de <b>${K(e.total)}</b>. A loja j\xE1 foi avisada e confirma pelo WhatsApp.</p>
  ${t&&/pix/i.test(t.nome)&&x.pix?`<div class="pix"><div><small style="color:var(--soft)">Chave Pix</small><br><b id="pixK">${V(x.pix)}</b></div><button type="button" id="cpPix">Copiar</button></div>`:""}
  <div class="acts">${x.whats?'<button class="wa" type="button" id="sWa"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2z"/></svg>Avisar a loja no WhatsApp</button>':""}<button class="cp" type="button" id="sFim">Voltar ao card\xE1pio</button></div>`,v("#sFim").onclick=xt,v("#sWa")&&(v("#sWa").onclick=()=>{location.href=`https://wa.me/55${x.whats}?text=${encodeURIComponent(Oa(e))}`}),v("#cpPix")&&(v("#cpPix").onclick=async()=>{try{await navigator.clipboard.writeText(x.pix),v("#cpPix").textContent="Copiada!"}catch{}})}var La=(e,t)=>{C[e]=Math.max(0,(C[e]||0)+t),C[e]||delete C[e],Fr(),mn();try{navigator.vibrate?.(8)}catch{}};document.addEventListener("click",e=>{let t=e.target.closest(".qty button");t&&La(t.parentElement.dataset.id,t.classList.contains("a")?1:-1)});var xt=()=>{Gt.classList.remove("show"),document.body.style.overflow=""};v("#open").onclick=()=>{jr(),Gt.classList.add("show"),document.body.style.overflow="hidden"};v("#close").onclick=xt;Gt.addEventListener("click",e=>{e.target===Gt&&xt()});document.addEventListener("keydown",e=>{e.key==="Escape"&&xt()});Ss();addEventListener("visibilitychange",()=>{document.hidden||Ss()});setInterval(()=>{x.horas&&(Ds(),mn())},6e4);
/*! Bundled license information:

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/component/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/logger/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/webchannel-wrapper/dist/bloom-blob/esm/bloom_blob_es2018.js:
  (** @license
  Copyright The Closure Library Authors.
  SPDX-License-Identifier: Apache-2.0
  *)
  (** @license
  
   Copyright The Closure Library Authors.
   SPDX-License-Identifier: Apache-2.0
  *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * Copyright 2021 M.Vokhmentsev
   *
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2018 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/common-BGu3Gjts.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/lite/index.browser.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
*/
