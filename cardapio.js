var Qr=()=>{};var Yr=function(e){let t=[],n=0;for(let r=0;r<e.length;r++){let i=e.charCodeAt(r);i<128?t[n++]=i:i<2048?(t[n++]=i>>6|192,t[n++]=i&63|128):(i&64512)===55296&&r+1<e.length&&(e.charCodeAt(r+1)&64512)===56320?(i=65536+((i&1023)<<10)+(e.charCodeAt(++r)&1023),t[n++]=i>>18|240,t[n++]=i>>12&63|128,t[n++]=i>>6&63|128,t[n++]=i&63|128):(t[n++]=i>>12|224,t[n++]=i>>6&63|128,t[n++]=i&63|128)}return t},Ms=function(e){let t=[],n=0,r=0;for(;n<e.length;){let i=e[n++];if(i<128)t[r++]=String.fromCharCode(i);else if(i>191&&i<224){let s=e[n++];t[r++]=String.fromCharCode((i&31)<<6|s&63)}else if(i>239&&i<365){let s=e[n++],o=e[n++],l=e[n++],p=((i&7)<<18|(s&63)<<12|(o&63)<<6|l&63)-65536;t[r++]=String.fromCharCode(55296+(p>>10)),t[r++]=String.fromCharCode(56320+(p&1023))}else{let s=e[n++],o=e[n++];t[r++]=String.fromCharCode((i&15)<<12|(s&63)<<6|o&63)}}return t.join("")},Xr={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(e,t){if(!Array.isArray(e))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=t?this.byteToCharMapWebSafe_:this.byteToCharMap_,r=[];for(let i=0;i<e.length;i+=3){let s=e[i],o=i+1<e.length,l=o?e[i+1]:0,p=i+2<e.length,g=p?e[i+2]:0,_=s>>2,w=(s&3)<<4|l>>4,I=(l&15)<<2|g>>6,R=g&63;p||(R=64,o||(I=64)),r.push(n[_],n[w],n[I],n[R])}return r.join("")},encodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?btoa(e):this.encodeByteArray(Yr(e),t)},decodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?atob(e):Ms(this.decodeStringToByteArray(e,t))},decodeStringToByteArray(e,t){this.init_();let n=t?this.charToByteMapWebSafe_:this.charToByteMap_,r=[];for(let i=0;i<e.length;){let s=n[e.charAt(i++)],l=i<e.length?n[e.charAt(i)]:0;++i;let g=i<e.length?n[e.charAt(i)]:64;++i;let w=i<e.length?n[e.charAt(i)]:64;if(++i,s==null||l==null||g==null||w==null)throw new _n;let I=s<<2|l>>4;if(r.push(I),g!==64){let R=l<<4&240|g>>2;if(r.push(R),w!==64){let M=g<<6&192|w;r.push(M)}}}return r},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let e=0;e<this.ENCODED_VALS.length;e++)this.byteToCharMap_[e]=this.ENCODED_VALS.charAt(e),this.charToByteMap_[this.byteToCharMap_[e]]=e,this.byteToCharMapWebSafe_[e]=this.ENCODED_VALS_WEBSAFE.charAt(e),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[e]]=e,e>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(e)]=e,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(e)]=e)}}},_n=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},Fs=function(e){let t=Yr(e);return Xr.encodeByteArray(t,!0)},Jt=function(e){return Fs(e).replace(/\./g,"")},Zr=function(e){try{return Xr.decodeString(e,!0)}catch(t){console.error("base64Decode failed: ",t)}return null};function $s(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}var Us=()=>$s().__FIREBASE_DEFAULTS__,js=()=>{if(typeof process>"u"||typeof process.env>"u")return;let e=process.env.__FIREBASE_DEFAULTS__;if(e)return JSON.parse(e)},Bs=()=>{if(typeof document>"u")return;let e;try{e=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let t=e&&Zr(e[1]);return t&&JSON.parse(t)},ti=()=>{try{return Qr()||Us()||js()||Bs()}catch(e){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${e}`);return}},qs=e=>ti()?.emulatorHosts?.[e],ei=e=>{let t=qs(e);if(!t)return;let n=t.lastIndexOf(":");if(n<=0||n+1===t.length)throw new Error(`Invalid host ${t} with no separate hostname and port!`);let r=parseInt(t.substring(n+1),10);return t[0]==="["?[t.substring(1,n-1),r]:[t.substring(0,n),r]},bn=()=>ti()?.config;var be=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((t,n)=>{this.resolve=t,this.reject=n})}wrapCallback(t){return(n,r)=>{n?this.reject(n):this.resolve(r),typeof t=="function"&&(this.promise.catch(()=>{}),t.length===1?t(n):t(n,r))}}};function ni(e,t){if(e.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');let n={alg:"none",type:"JWT"},r=t||"demo-project",i=e.iat||0,s=e.sub||e.user_id;if(!s)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");let o={iss:`https://securetoken.google.com/${r}`,aud:r,iat:i,exp:i+3600,auth_time:i,sub:s,user_id:s,firebase:{sign_in_provider:"custom",identities:{}},...e};return[Jt(JSON.stringify(n)),Jt(JSON.stringify(o)),""].join(".")}function ri(){try{return typeof indexedDB=="object"}catch{return!1}}function ii(){return new Promise((e,t)=>{try{let n=!0,r="validate-browser-context-for-indexeddb-analytics-module",i=self.indexedDB.open(r);i.onsuccess=()=>{i.result.close(),n||self.indexedDB.deleteDatabase(r),e(!0)},i.onupgradeneeded=()=>{n=!1},i.onerror=()=>{t(i.error?.message||"")}}catch(n){t(n)}})}var zs="FirebaseError",at=class e extends Error{constructor(t,n,r){super(n),this.code=t,this.customData=r,this.name=zs,Object.setPrototypeOf(this,e.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Yt.prototype.create)}},Yt=class{constructor(t,n,r){this.service=t,this.serviceName=n,this.errors=r}create(t,...n){let r=n[0]||{},i=`${this.service}/${t}`,s=this.errors[t],o=s?Gs(s,r):"Error",l=`${this.serviceName}: ${o} (${i}).`;return new at(i,l,r)}};function Gs(e,t){try{let n=0,r="";for(;n<e.length;){let i=e.indexOf("{$",n);if(i===-1){r+=e.substring(n);break}let s=e.indexOf("}",i+2);if(s===-1){r+=e.substring(n);break}let o=e.substring(i+2,s),l=t[o];r+=e.substring(n,i)+(l!=null?String(l):`<${o}?>`),n=s+1}return r}catch{return e}}function _t(e,t){if(e===t)return!0;let n=Object.keys(e),r=Object.keys(t);for(let i of n){if(!r.includes(i))return!1;let s=e[i],o=t[i];if(Jr(s)&&Jr(o)){if(!_t(s,o))return!1}else if(s!==o)return!1}for(let i of r)if(!n.includes(i))return!1;return!0}function Jr(e){return e!==null&&typeof e=="object"}var Wa=4*60*60*1e3;function bt(e){return e&&e._delegate?e._delegate:e}function wn(e){try{return(e.startsWith("http://")||e.startsWith("https://")?new URL(e).hostname:e).endsWith(".cloudworkstations.dev")}catch{return!1}}async function si(e){return(await fetch(e,{credentials:"include"})).ok}var ct=class{constructor(t,n,r){this.name=t,this.instanceFactory=n,this.type=r,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(t){return this.instantiationMode=t,this}setMultipleInstances(t){return this.multipleInstances=t,this}setServiceProps(t){return this.serviceProps=t,this}setInstanceCreatedCallback(t){return this.onInstanceCreated=t,this}};var wt="[DEFAULT]";var En=class{constructor(t,n){this.name=t,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(t){let n=this.normalizeInstanceIdentifier(t);if(!this.instancesDeferred.has(n)){let r=new be;if(this.instancesDeferred.set(n,r),this.isInitialized(n)||this.shouldAutoInitialize())try{let i=this.getOrInitializeService({instanceIdentifier:n});i&&r.resolve(i)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(t){let n=this.normalizeInstanceIdentifier(t?.identifier),r=t?.optional??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(i){if(r)return null;throw i}else{if(r)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(t){if(t.name!==this.name)throw Error(`Mismatching Component ${t.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=t,!!this.shouldAutoInitialize()){if(Ws(t))try{this.getOrInitializeService({instanceIdentifier:wt})}catch{}for(let[n,r]of this.instancesDeferred.entries()){let i=this.normalizeInstanceIdentifier(n);try{let s=this.getOrInitializeService({instanceIdentifier:i});r.resolve(s)}catch{}}}}clearInstance(t=wt){this.instancesDeferred.delete(t),this.instancesOptions.delete(t),this.instances.delete(t)}async delete(){let t=Array.from(this.instances.values());await Promise.all([...t.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...t.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(t=wt){return this.instances.has(t)}getOptions(t=wt){return this.instancesOptions.get(t)||{}}initialize(t={}){let{options:n={}}=t,r=this.normalizeInstanceIdentifier(t.instanceIdentifier);if(this.isInitialized(r))throw Error(`${this.name}(${r}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let i=this.getOrInitializeService({instanceIdentifier:r,options:n});for(let[s,o]of this.instancesDeferred.entries()){let l=this.normalizeInstanceIdentifier(s);r===l&&o.resolve(i)}return i}onInit(t,n){let r=this.normalizeInstanceIdentifier(n),i=this.onInitCallbacks.get(r)??new Set;i.add(t),this.onInitCallbacks.set(r,i);let s=this.instances.get(r);return s&&t(s,r),()=>{i.delete(t)}}invokeOnInitCallbacks(t,n){let r=this.onInitCallbacks.get(n);if(r)for(let i of r)try{i(t,n)}catch{}}getOrInitializeService({instanceIdentifier:t,options:n={}}){let r=this.instances.get(t);if(!r&&this.component&&(r=this.component.instanceFactory(this.container,{instanceIdentifier:Hs(t),options:n}),this.instances.set(t,r),this.instancesOptions.set(t,n),this.invokeOnInitCallbacks(r,t),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,t,r)}catch{}return r||null}normalizeInstanceIdentifier(t=wt){return this.component?this.component.multipleInstances?t:wt:t}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function Hs(e){return e===wt?void 0:e}function Ws(e){return e.instantiationMode==="EAGER"}var we=class{constructor(t){this.name=t,this.providers=new Map}addComponent(t){let n=this.getProvider(t.name);if(n.isComponentSet())throw new Error(`Component ${t.name} has already been registered with ${this.name}`);n.setComponent(t)}addOrOverwriteComponent(t){this.getProvider(t.name).isComponentSet()&&this.providers.delete(t.name),this.addComponent(t)}getProvider(t){if(this.providers.has(t))return this.providers.get(t);let n=new En(t,this);return this.providers.set(t,n),n}getProviders(){return Array.from(this.providers.values())}};var Ks=[],N;(function(e){e[e.DEBUG=0]="DEBUG",e[e.VERBOSE=1]="VERBOSE",e[e.INFO=2]="INFO",e[e.WARN=3]="WARN",e[e.ERROR=4]="ERROR",e[e.SILENT=5]="SILENT"})(N||(N={}));var Qs={debug:N.DEBUG,verbose:N.VERBOSE,info:N.INFO,warn:N.WARN,error:N.ERROR,silent:N.SILENT},Js=N.INFO,Ys={[N.DEBUG]:"log",[N.VERBOSE]:"log",[N.INFO]:"info",[N.WARN]:"warn",[N.ERROR]:"error"},Xs=(e,t,...n)=>{if(t<e.logLevel)return;let r=new Date().toISOString(),i=Ys[t];if(i)console[i](`[${r}]  ${e.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${t})`)},Pt=class{constructor(t){this.name=t,this._logLevel=Js,this._logHandler=Xs,this._userLogHandler=null,Ks.push(this)}get logLevel(){return this._logLevel}set logLevel(t){if(!(t in N))throw new TypeError(`Invalid value "${t}" assigned to \`logLevel\``);this._logLevel=t}setLogLevel(t){this._logLevel=typeof t=="string"?Qs[t]:t}get logHandler(){return this._logHandler}set logHandler(t){if(typeof t!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=t}get userLogHandler(){return this._userLogHandler}set userLogHandler(t){this._userLogHandler=t}debug(...t){this._userLogHandler&&this._userLogHandler(this,N.DEBUG,...t),this._logHandler(this,N.DEBUG,...t)}log(...t){this._userLogHandler&&this._userLogHandler(this,N.VERBOSE,...t),this._logHandler(this,N.VERBOSE,...t)}info(...t){this._userLogHandler&&this._userLogHandler(this,N.INFO,...t),this._logHandler(this,N.INFO,...t)}warn(...t){this._userLogHandler&&this._userLogHandler(this,N.WARN,...t),this._logHandler(this,N.WARN,...t)}error(...t){this._userLogHandler&&this._userLogHandler(this,N.ERROR,...t),this._logHandler(this,N.ERROR,...t)}};var Zs=(e,t)=>t.some(n=>e instanceof n),oi,ai;function to(){return oi||(oi=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function eo(){return ai||(ai=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var ci=new WeakMap,An=new WeakMap,ui=new WeakMap,vn=new WeakMap,Tn=new WeakMap;function no(e){let t=new Promise((n,r)=>{let i=()=>{e.removeEventListener("success",s),e.removeEventListener("error",o)},s=()=>{n(tt(e.result)),i()},o=()=>{r(e.error),i()};e.addEventListener("success",s),e.addEventListener("error",o)});return t.then(n=>{n instanceof IDBCursor&&ci.set(n,e)}).catch(()=>{}),Tn.set(t,e),t}function ro(e){if(An.has(e))return;let t=new Promise((n,r)=>{let i=()=>{e.removeEventListener("complete",s),e.removeEventListener("error",o),e.removeEventListener("abort",o)},s=()=>{n(),i()},o=()=>{r(e.error||new DOMException("AbortError","AbortError")),i()};e.addEventListener("complete",s),e.addEventListener("error",o),e.addEventListener("abort",o)});An.set(e,t)}var In={get(e,t,n){if(e instanceof IDBTransaction){if(t==="done")return An.get(e);if(t==="objectStoreNames")return e.objectStoreNames||ui.get(e);if(t==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return tt(e[t])},set(e,t,n){return e[t]=n,!0},has(e,t){return e instanceof IDBTransaction&&(t==="done"||t==="store")?!0:t in e}};function li(e){In=e(In)}function io(e){return e===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(t,...n){let r=e.call(Ee(this),t,...n);return ui.set(r,t.sort?t.sort():[t]),tt(r)}:eo().includes(e)?function(...t){return e.apply(Ee(this),t),tt(ci.get(this))}:function(...t){return tt(e.apply(Ee(this),t))}}function so(e){return typeof e=="function"?io(e):(e instanceof IDBTransaction&&ro(e),Zs(e,to())?new Proxy(e,In):e)}function tt(e){if(e instanceof IDBRequest)return no(e);if(vn.has(e))return vn.get(e);let t=so(e);return t!==e&&(vn.set(e,t),Tn.set(t,e)),t}var Ee=e=>Tn.get(e);function hi(e,t,{blocked:n,upgrade:r,blocking:i,terminated:s}={}){let o=indexedDB.open(e,t),l=tt(o);return r&&o.addEventListener("upgradeneeded",p=>{r(tt(o.result),p.oldVersion,p.newVersion,tt(o.transaction),p)}),n&&o.addEventListener("blocked",p=>n(p.oldVersion,p.newVersion,p)),l.then(p=>{s&&p.addEventListener("close",()=>s()),i&&p.addEventListener("versionchange",g=>i(g.oldVersion,g.newVersion,g))}).catch(()=>{}),l}var oo=["get","getKey","getAll","getAllKeys","count"],ao=["put","add","delete","clear"],xn=new Map;function fi(e,t){if(!(e instanceof IDBDatabase&&!(t in e)&&typeof t=="string"))return;if(xn.get(t))return xn.get(t);let n=t.replace(/FromIndex$/,""),r=t!==n,i=ao.includes(n);if(!(n in(r?IDBIndex:IDBObjectStore).prototype)||!(i||oo.includes(n)))return;let s=async function(o,...l){let p=this.transaction(o,i?"readwrite":"readonly"),g=p.store;return r&&(g=g.index(l.shift())),(await Promise.all([g[n](...l),i&&p.done]))[0]};return xn.set(t,s),s}li(e=>({...e,get:(t,n,r)=>fi(t,n)||e.get(t,n,r),has:(t,n)=>!!fi(t,n)||e.has(t,n)}));var Nn=class{constructor(t){this.container=t}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(co(n)){let r=n.getImmediate();return`${r.library}/${r.version}`}else return null}).filter(n=>n).join(" ")}};function co(e){return e.getComponent()?.type==="VERSION"}var Vn="@firebase/app",di="0.16.7";var lt=new Pt("@firebase/app"),uo="@firebase/app-compat",lo="@firebase/analytics-compat",fo="@firebase/analytics",ho="@firebase/app-check-compat",po="@firebase/app-check",mo="@firebase/auth",go="@firebase/auth-compat",yo="@firebase/crashlytics",_o="@firebase/database",bo="@firebase/data-connect",wo="@firebase/database-compat",Eo="@firebase/functions",vo="@firebase/functions-compat",Ao="@firebase/installations",Io="@firebase/installations-compat",To="@firebase/messaging",xo="@firebase/messaging-compat",So="@firebase/performance",No="@firebase/performance-compat",Vo="@firebase/remote-config",Do="@firebase/remote-config-compat",Ro="@firebase/storage",Po="@firebase/storage-compat",Co="@firebase/firestore",Oo="@firebase/ai",ko="@firebase/firestore-compat",Lo="firebase",Mo="13.4.0";var Dn="[DEFAULT]",Fo={[Vn]:"fire-core",[uo]:"fire-core-compat",[fo]:"fire-analytics",[lo]:"fire-analytics-compat",[po]:"fire-app-check",[ho]:"fire-app-check-compat",[mo]:"fire-auth",[go]:"fire-auth-compat",[yo]:"fire-cls",[_o]:"fire-rtdb",[bo]:"fire-data-connect",[wo]:"fire-rtdb-compat",[Eo]:"fire-fn",[vo]:"fire-fn-compat",[Ao]:"fire-iid",[Io]:"fire-iid-compat",[To]:"fire-fcm",[xo]:"fire-fcm-compat",[So]:"fire-perf",[No]:"fire-perf-compat",[Vo]:"fire-rc",[Do]:"fire-rc-compat",[Ro]:"fire-gcs",[Po]:"fire-gcs-compat",[Co]:"fire-fst",[ko]:"fire-fst-compat",[Oo]:"fire-vertex","fire-js":"fire-js",[Lo]:"fire-js-all"};var ve=new Map,$o=new Map,Rn=new Map;function pi(e,t){try{e.container.addComponent(t)}catch(n){lt.debug(`Component ${t.name} failed to register with FirebaseApp ${e.name}`,n)}}function Xt(e){let t=e.name;if(Rn.has(t))return lt.debug(`There were multiple attempts to register component ${t}.`),!1;Rn.set(t,e);for(let n of ve.values())pi(n,e);for(let n of $o.values())pi(n,e);return!0}function _i(e,t){let n=e.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),e.container.getProvider(t)}function bi(e){return e==null?!1:e.settings!==void 0}var Uo={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},ut=new Yt("app","Firebase",Uo);var Pn=class{constructor(t,n,r){this._isDeleted=!1,this._options={...t},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=r,this.container.addComponent(new ct("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(t){this.checkDestroyed(),this._automaticDataCollectionEnabled=t}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(t){this._isDeleted=t}checkDestroyed(){if(this.isDeleted)throw ut.create("app-deleted",{appName:this._name})}};var wi=Mo;function kn(e,t={}){let n=e;typeof t!="object"&&(t={name:t});let r={name:Dn,automaticDataCollectionEnabled:!0,...t},i=r.name;if(typeof i!="string"||!i)throw ut.create("bad-app-name",{appName:String(i)});if(n||(n=bn()),!n)throw ut.create("no-options");let s=ve.get(i);if(s)if(_t(n,s.options)){if(_t(r,s.config))return s;throw ut.create("duplicate-app",{appName:i,mismatchedParam:"config",oldValue:JSON.stringify(s.config),newValue:JSON.stringify(r)})}else throw ut.create("duplicate-app",{appName:i,mismatchedParam:"options",oldValue:JSON.stringify(s.options),newValue:JSON.stringify(n)});let o=new we(i);for(let p of Rn.values())o.addComponent(p);let l=new Pn(n,r,o);return ve.set(i,l),l}function Ei(e=Dn){let t=ve.get(e);if(!t&&e===Dn&&bn())return kn();if(!t)throw ut.create("no-app",{appName:e});return t}function dt(e,t,n){let r=Fo[e]??e;n&&(r+=`-${n}`);let i=r.match(/\s|\//),s=t.match(/\s|\//);if(i||s){let o=[`Unable to register library "${r}" with version "${t}":`];i&&o.push(`library name "${r}" contains illegal characters (whitespace or "/")`),i&&s&&o.push("and"),s&&o.push(`version name "${t}" contains illegal characters (whitespace or "/")`),lt.warn(o.join(" "));return}Xt(new ct(`${r}-version`,()=>({library:r,version:t}),"VERSION"))}var jo="firebase-heartbeat-database",Bo=1,Zt="firebase-heartbeat-store",Sn=null;function vi(){return Sn||(Sn=hi(jo,Bo,{upgrade:(e,t)=>{switch(t){case 0:try{e.createObjectStore(Zt)}catch(n){console.warn(n)}}}}).catch(e=>{throw ut.create("idb-open",{originalErrorMessage:e.message})})),Sn}async function qo(e){try{let n=(await vi()).transaction(Zt),r=await n.objectStore(Zt).get(Ai(e));return await n.done,r}catch(t){if(t instanceof at)lt.warn(t.message);else{let n=ut.create("idb-get",{originalErrorMessage:t?.message});lt.warn(n.message)}}}async function mi(e,t){try{let r=(await vi()).transaction(Zt,"readwrite");await r.objectStore(Zt).put(t,Ai(e)),await r.done}catch(n){if(n instanceof at)lt.warn(n.message);else{let r=ut.create("idb-set",{originalErrorMessage:n?.message});lt.warn(r.message)}}}function Ai(e){return`${e.name}!${e.options.appId}`}var zo=1024,Go=30,Cn=class{constructor(t){this.container=t,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new On(n),this._heartbeatsCachePromise=this._storage.read().then(r=>(this._heartbeatsCache=r,r))}async triggerHeartbeat(){try{let n=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=gi();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(i=>i.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:n}),this._heartbeatsCache.heartbeats.length>Go){let i=Wo(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(i,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(t){lt.warn(t)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";let t=gi(),{heartbeatsToSend:n,unsentEntries:r}=Ho(this._heartbeatsCache.heartbeats),i=Jt(JSON.stringify({version:2,heartbeats:n}));return this._heartbeatsCache.lastSentHeartbeatDate=t,r.length>0?(this._heartbeatsCache.heartbeats=r,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),i}catch(t){return lt.warn(t),""}}};function gi(){return new Date().toISOString().substring(0,10)}function Ho(e,t=zo){let n=[],r=e.slice();for(let i of e){let s=n.find(o=>o.agent===i.agent);if(s){if(s.dates.push(i.date),yi(n)>t){s.dates.pop();break}}else if(n.push({agent:i.agent,dates:[i.date]}),yi(n)>t){n.pop();break}r=r.slice(1)}return{heartbeatsToSend:n,unsentEntries:r}}var On=class{constructor(t){this.app=t,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return ri()?ii().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await qo(this.app);return n?.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(t){if(await this._canUseIndexedDBPromise){let r=await this.read();return mi(this.app,{lastSentHeartbeatDate:t.lastSentHeartbeatDate??r.lastSentHeartbeatDate,heartbeats:t.heartbeats})}else return}async add(t){if(await this._canUseIndexedDBPromise){let r=await this.read();return mi(this.app,{lastSentHeartbeatDate:t.lastSentHeartbeatDate??r.lastSentHeartbeatDate,heartbeats:[...r.heartbeats,...t.heartbeats]})}else return}};function yi(e){return Jt(JSON.stringify({version:2,heartbeats:e})).length}function Wo(e){if(e.length===0)return-1;let t=0,n=e[0].date;for(let r=1;r<e.length;r++)e[r].date<n&&(n=e[r].date,t=r);return t}function Ko(e){Xt(new ct("platform-logger",t=>new Nn(t),"PRIVATE")),Xt(new ct("heartbeat",t=>new Cn(t),"PRIVATE")),dt(Vn,di,e),dt(Vn,di,"esm2020"),dt("fire-js","")}Ko("");var Qo="firebase",Jo="13.4.0";dt(Qo,Jo,"app");var Ii=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{},Ti={};var Ln,Yo;(function(){var e;function t(f,a){function u(){}u.prototype=a.prototype,f.F=a.prototype,f.prototype=new u,f.prototype.constructor=f,f.D=function(d,h,m){for(var c=Array(arguments.length-2),yt=2;yt<arguments.length;yt++)c[yt-2]=arguments[yt];return a.prototype[h].apply(d,c)}}function n(){this.blockSize=-1}function r(){this.blockSize=-1,this.blockSize=64,this.g=Array(4),this.C=Array(this.blockSize),this.o=this.h=0,this.u()}t(r,n),r.prototype.u=function(){this.g[0]=1732584193,this.g[1]=4023233417,this.g[2]=2562383102,this.g[3]=271733878,this.o=this.h=0};function i(f,a,u){u||(u=0);let d=Array(16);if(typeof a=="string")for(var h=0;h<16;++h)d[h]=a.charCodeAt(u++)|a.charCodeAt(u++)<<8|a.charCodeAt(u++)<<16|a.charCodeAt(u++)<<24;else for(h=0;h<16;++h)d[h]=a[u++]|a[u++]<<8|a[u++]<<16|a[u++]<<24;a=f.g[0],u=f.g[1],h=f.g[2];let m=f.g[3],c;c=a+(m^u&(h^m))+d[0]+3614090360&4294967295,a=u+(c<<7&4294967295|c>>>25),c=m+(h^a&(u^h))+d[1]+3905402710&4294967295,m=a+(c<<12&4294967295|c>>>20),c=h+(u^m&(a^u))+d[2]+606105819&4294967295,h=m+(c<<17&4294967295|c>>>15),c=u+(a^h&(m^a))+d[3]+3250441966&4294967295,u=h+(c<<22&4294967295|c>>>10),c=a+(m^u&(h^m))+d[4]+4118548399&4294967295,a=u+(c<<7&4294967295|c>>>25),c=m+(h^a&(u^h))+d[5]+1200080426&4294967295,m=a+(c<<12&4294967295|c>>>20),c=h+(u^m&(a^u))+d[6]+2821735955&4294967295,h=m+(c<<17&4294967295|c>>>15),c=u+(a^h&(m^a))+d[7]+4249261313&4294967295,u=h+(c<<22&4294967295|c>>>10),c=a+(m^u&(h^m))+d[8]+1770035416&4294967295,a=u+(c<<7&4294967295|c>>>25),c=m+(h^a&(u^h))+d[9]+2336552879&4294967295,m=a+(c<<12&4294967295|c>>>20),c=h+(u^m&(a^u))+d[10]+4294925233&4294967295,h=m+(c<<17&4294967295|c>>>15),c=u+(a^h&(m^a))+d[11]+2304563134&4294967295,u=h+(c<<22&4294967295|c>>>10),c=a+(m^u&(h^m))+d[12]+1804603682&4294967295,a=u+(c<<7&4294967295|c>>>25),c=m+(h^a&(u^h))+d[13]+4254626195&4294967295,m=a+(c<<12&4294967295|c>>>20),c=h+(u^m&(a^u))+d[14]+2792965006&4294967295,h=m+(c<<17&4294967295|c>>>15),c=u+(a^h&(m^a))+d[15]+1236535329&4294967295,u=h+(c<<22&4294967295|c>>>10),c=a+(h^m&(u^h))+d[1]+4129170786&4294967295,a=u+(c<<5&4294967295|c>>>27),c=m+(u^h&(a^u))+d[6]+3225465664&4294967295,m=a+(c<<9&4294967295|c>>>23),c=h+(a^u&(m^a))+d[11]+643717713&4294967295,h=m+(c<<14&4294967295|c>>>18),c=u+(m^a&(h^m))+d[0]+3921069994&4294967295,u=h+(c<<20&4294967295|c>>>12),c=a+(h^m&(u^h))+d[5]+3593408605&4294967295,a=u+(c<<5&4294967295|c>>>27),c=m+(u^h&(a^u))+d[10]+38016083&4294967295,m=a+(c<<9&4294967295|c>>>23),c=h+(a^u&(m^a))+d[15]+3634488961&4294967295,h=m+(c<<14&4294967295|c>>>18),c=u+(m^a&(h^m))+d[4]+3889429448&4294967295,u=h+(c<<20&4294967295|c>>>12),c=a+(h^m&(u^h))+d[9]+568446438&4294967295,a=u+(c<<5&4294967295|c>>>27),c=m+(u^h&(a^u))+d[14]+3275163606&4294967295,m=a+(c<<9&4294967295|c>>>23),c=h+(a^u&(m^a))+d[3]+4107603335&4294967295,h=m+(c<<14&4294967295|c>>>18),c=u+(m^a&(h^m))+d[8]+1163531501&4294967295,u=h+(c<<20&4294967295|c>>>12),c=a+(h^m&(u^h))+d[13]+2850285829&4294967295,a=u+(c<<5&4294967295|c>>>27),c=m+(u^h&(a^u))+d[2]+4243563512&4294967295,m=a+(c<<9&4294967295|c>>>23),c=h+(a^u&(m^a))+d[7]+1735328473&4294967295,h=m+(c<<14&4294967295|c>>>18),c=u+(m^a&(h^m))+d[12]+2368359562&4294967295,u=h+(c<<20&4294967295|c>>>12),c=a+(u^h^m)+d[5]+4294588738&4294967295,a=u+(c<<4&4294967295|c>>>28),c=m+(a^u^h)+d[8]+2272392833&4294967295,m=a+(c<<11&4294967295|c>>>21),c=h+(m^a^u)+d[11]+1839030562&4294967295,h=m+(c<<16&4294967295|c>>>16),c=u+(h^m^a)+d[14]+4259657740&4294967295,u=h+(c<<23&4294967295|c>>>9),c=a+(u^h^m)+d[1]+2763975236&4294967295,a=u+(c<<4&4294967295|c>>>28),c=m+(a^u^h)+d[4]+1272893353&4294967295,m=a+(c<<11&4294967295|c>>>21),c=h+(m^a^u)+d[7]+4139469664&4294967295,h=m+(c<<16&4294967295|c>>>16),c=u+(h^m^a)+d[10]+3200236656&4294967295,u=h+(c<<23&4294967295|c>>>9),c=a+(u^h^m)+d[13]+681279174&4294967295,a=u+(c<<4&4294967295|c>>>28),c=m+(a^u^h)+d[0]+3936430074&4294967295,m=a+(c<<11&4294967295|c>>>21),c=h+(m^a^u)+d[3]+3572445317&4294967295,h=m+(c<<16&4294967295|c>>>16),c=u+(h^m^a)+d[6]+76029189&4294967295,u=h+(c<<23&4294967295|c>>>9),c=a+(u^h^m)+d[9]+3654602809&4294967295,a=u+(c<<4&4294967295|c>>>28),c=m+(a^u^h)+d[12]+3873151461&4294967295,m=a+(c<<11&4294967295|c>>>21),c=h+(m^a^u)+d[15]+530742520&4294967295,h=m+(c<<16&4294967295|c>>>16),c=u+(h^m^a)+d[2]+3299628645&4294967295,u=h+(c<<23&4294967295|c>>>9),c=a+(h^(u|~m))+d[0]+4096336452&4294967295,a=u+(c<<6&4294967295|c>>>26),c=m+(u^(a|~h))+d[7]+1126891415&4294967295,m=a+(c<<10&4294967295|c>>>22),c=h+(a^(m|~u))+d[14]+2878612391&4294967295,h=m+(c<<15&4294967295|c>>>17),c=u+(m^(h|~a))+d[5]+4237533241&4294967295,u=h+(c<<21&4294967295|c>>>11),c=a+(h^(u|~m))+d[12]+1700485571&4294967295,a=u+(c<<6&4294967295|c>>>26),c=m+(u^(a|~h))+d[3]+2399980690&4294967295,m=a+(c<<10&4294967295|c>>>22),c=h+(a^(m|~u))+d[10]+4293915773&4294967295,h=m+(c<<15&4294967295|c>>>17),c=u+(m^(h|~a))+d[1]+2240044497&4294967295,u=h+(c<<21&4294967295|c>>>11),c=a+(h^(u|~m))+d[8]+1873313359&4294967295,a=u+(c<<6&4294967295|c>>>26),c=m+(u^(a|~h))+d[15]+4264355552&4294967295,m=a+(c<<10&4294967295|c>>>22),c=h+(a^(m|~u))+d[6]+2734768916&4294967295,h=m+(c<<15&4294967295|c>>>17),c=u+(m^(h|~a))+d[13]+1309151649&4294967295,u=h+(c<<21&4294967295|c>>>11),c=a+(h^(u|~m))+d[4]+4149444226&4294967295,a=u+(c<<6&4294967295|c>>>26),c=m+(u^(a|~h))+d[11]+3174756917&4294967295,m=a+(c<<10&4294967295|c>>>22),c=h+(a^(m|~u))+d[2]+718787259&4294967295,h=m+(c<<15&4294967295|c>>>17),c=u+(m^(h|~a))+d[9]+3951481745&4294967295,f.g[0]=f.g[0]+a&4294967295,f.g[1]=f.g[1]+(h+(c<<21&4294967295|c>>>11))&4294967295,f.g[2]=f.g[2]+h&4294967295,f.g[3]=f.g[3]+m&4294967295}r.prototype.v=function(f,a){a===void 0&&(a=f.length);let u=a-this.blockSize,d=this.C,h=this.h,m=0;for(;m<a;){if(h==0)for(;m<=u;)i(this,f,m),m+=this.blockSize;if(typeof f=="string"){for(;m<a;)if(d[h++]=f.charCodeAt(m++),h==this.blockSize){i(this,d),h=0;break}}else for(;m<a;)if(d[h++]=f[m++],h==this.blockSize){i(this,d),h=0;break}}this.h=h,this.o+=a},r.prototype.A=function(){var f=Array((this.h<56?this.blockSize:this.blockSize*2)-this.h);f[0]=128;for(var a=1;a<f.length-8;++a)f[a]=0;a=this.o*8;for(var u=f.length-8;u<f.length;++u)f[u]=a&255,a/=256;for(this.v(f),f=Array(16),a=0,u=0;u<4;++u)for(let d=0;d<32;d+=8)f[a++]=this.g[u]>>>d&255;return f};function s(f,a){var u=l;return Object.prototype.hasOwnProperty.call(u,f)?u[f]:u[f]=a(f)}function o(f,a){this.h=a;let u=[],d=!0;for(let h=f.length-1;h>=0;h--){let m=f[h]|0;d&&m==a||(u[h]=m,d=!1)}this.g=u}var l={};function p(f){return-128<=f&&f<128?s(f,function(a){return new o([a|0],a<0?-1:0)}):new o([f|0],f<0?-1:0)}function g(f){if(isNaN(f)||!isFinite(f))return w;if(f<0)return A(g(-f));let a=[],u=1;for(let d=0;f>=u;d++)a[d]=f/u|0,u*=4294967296;return new o(a,0)}function _(f,a){if(f.length==0)throw Error("number format error: empty string");if(a=a||10,a<2||36<a)throw Error("radix out of range: "+a);if(f.charAt(0)=="-")return A(_(f.substring(1),a));if(f.indexOf("-")>=0)throw Error('number format error: interior "-" character');let u=g(Math.pow(a,8)),d=w;for(let m=0;m<f.length;m+=8){var h=Math.min(8,f.length-m);let c=parseInt(f.substring(m,m+h),a);h<8?(h=g(Math.pow(a,h)),d=d.j(h).add(g(c))):(d=d.j(u),d=d.add(g(c)))}return d}var w=p(0),I=p(1),R=p(16777216);e=o.prototype,e.m=function(){if(x(this))return-A(this).m();let f=0,a=1;for(let u=0;u<this.g.length;u++){let d=this.i(u);f+=(d>=0?d:4294967296+d)*a,a*=4294967296}return f},e.toString=function(f){if(f=f||10,f<2||36<f)throw Error("radix out of range: "+f);if(M(this))return"0";if(x(this))return"-"+A(this).toString(f);let a=g(Math.pow(f,6));var u=this;let d="";for(;;){let h=_e(u,a).g;u=Y(u,h.j(a));let m=((u.g.length>0?u.g[0]:u.h)>>>0).toString(f);if(u=h,M(u))return m+d;for(;m.length<6;)m="0"+m;d=m+d}},e.i=function(f){return f<0?0:f<this.g.length?this.g[f]:this.h};function M(f){if(f.h!=0)return!1;for(let a=0;a<f.g.length;a++)if(f.g[a]!=0)return!1;return!0}function x(f){return f.h==-1}e.l=function(f){return f=Y(this,f),x(f)?-1:M(f)?0:1};function A(f){let a=f.g.length,u=[];for(let d=0;d<a;d++)u[d]=~f.g[d];return new o(u,~f.h).add(I)}e.abs=function(){return x(this)?A(this):this},e.add=function(f){let a=Math.max(this.g.length,f.g.length),u=[],d=0;for(let h=0;h<=a;h++){let m=d+(this.i(h)&65535)+(f.i(h)&65535),c=(m>>>16)+(this.i(h)>>>16)+(f.i(h)>>>16);d=c>>>16,m&=65535,c&=65535,u[h]=c<<16|m}return new o(u,u[u.length-1]&-2147483648?-1:0)};function Y(f,a){return f.add(A(a))}e.j=function(f){if(M(this)||M(f))return w;if(x(this))return x(f)?A(this).j(A(f)):A(A(this).j(f));if(x(f))return A(this.j(A(f)));if(this.l(R)<0&&f.l(R)<0)return g(this.m()*f.m());let a=this.g.length+f.g.length,u=[];for(var d=0;d<2*a;d++)u[d]=0;for(d=0;d<this.g.length;d++)for(let h=0;h<f.g.length;h++){let m=this.i(d)>>>16,c=this.i(d)&65535,yt=f.i(h)>>>16,Kr=f.i(h)&65535;u[2*d+2*h]+=c*Kr,Z(u,2*d+2*h),u[2*d+2*h+1]+=m*Kr,Z(u,2*d+2*h+1),u[2*d+2*h+1]+=c*yt,Z(u,2*d+2*h+1),u[2*d+2*h+2]+=m*yt,Z(u,2*d+2*h+2)}for(f=0;f<a;f++)u[f]=u[2*f+1]<<16|u[2*f];for(f=a;f<2*a;f++)u[f]=0;return new o(u,0)};function Z(f,a){for(;(f[a]&65535)!=f[a];)f[a+1]+=f[a]>>>16,f[a]&=65535,a++}function Qt(f,a){this.g=f,this.h=a}function _e(f,a){if(M(a))throw Error("division by zero");if(M(f))return new Qt(w,w);if(x(f))return a=_e(A(f),a),new Qt(A(a.g),A(a.h));if(x(a))return a=_e(f,A(a)),new Qt(A(a.g),a.h);if(f.g.length>30){if(x(f)||x(a))throw Error("slowDivide_ only works with positive integers.");for(var u=I,d=a;d.l(f)<=0;)u=Wr(u),d=Wr(d);var h=Rt(u,1),m=Rt(d,1);for(d=Rt(d,2),u=Rt(u,2);!M(d);){var c=m.add(d);c.l(f)<=0&&(h=h.add(u),m=c),d=Rt(d,1),u=Rt(u,1)}return a=Y(f,h.j(a)),new Qt(h,a)}for(h=w;f.l(a)>=0;){for(u=Math.max(1,Math.floor(f.m()/a.m())),d=Math.ceil(Math.log(u)/Math.LN2),d=d<=48?1:Math.pow(2,d-48),m=g(u),c=m.j(a);x(c)||c.l(f)>0;)u-=d,m=g(u),c=m.j(a);M(m)&&(m=I),h=h.add(m),f=Y(f,c)}return new Qt(h,f)}e.B=function(f){return _e(this,f).h},e.and=function(f){let a=Math.max(this.g.length,f.g.length),u=[];for(let d=0;d<a;d++)u[d]=this.i(d)&f.i(d);return new o(u,this.h&f.h)},e.or=function(f){let a=Math.max(this.g.length,f.g.length),u=[];for(let d=0;d<a;d++)u[d]=this.i(d)|f.i(d);return new o(u,this.h|f.h)},e.xor=function(f){let a=Math.max(this.g.length,f.g.length),u=[];for(let d=0;d<a;d++)u[d]=this.i(d)^f.i(d);return new o(u,this.h^f.h)};function Wr(f){let a=f.g.length+1,u=[];for(let d=0;d<a;d++)u[d]=f.i(d)<<1|f.i(d-1)>>>31;return new o(u,f.h)}function Rt(f,a){let u=a>>5;a%=32;let d=f.g.length-u,h=[];for(let m=0;m<d;m++)h[m]=a>0?f.i(m+u)>>>a|f.i(m+u+1)<<32-a:f.i(m+u);return new o(h,f.h)}r.prototype.digest=r.prototype.A,r.prototype.reset=r.prototype.u,r.prototype.update=r.prototype.v,Yo=Ti.Md5=r,o.prototype.add=o.prototype.add,o.prototype.multiply=o.prototype.j,o.prototype.modulo=o.prototype.B,o.prototype.compare=o.prototype.l,o.prototype.toNumber=o.prototype.m,o.prototype.toString=o.prototype.toString,o.prototype.getBits=o.prototype.i,o.fromNumber=g,o.fromString=_,Ln=Ti.Integer=o}).apply(typeof Ii<"u"?Ii:typeof self<"u"?self:typeof window<"u"?window:{});function F(e,t,n,r){if(n==="a"&&!r)throw new TypeError("Private accessor was defined without a getter");if(typeof t=="function"?e!==t||!r:!t.has(e))throw new TypeError("Cannot read private member from an object whose class did not declare it");return n==="m"?r:n==="a"?r.call(e):r?r.value:t.get(e)}var q=class{constructor(t){this.uid=t}isAuthenticated(){return this.uid!=null}toKey(){return this.isAuthenticated()?"uid:"+this.uid:"anonymous-user"}isEqual(t){return t.uid===this.uid}};q.UNAUTHENTICATED=new q(null),q.GOOGLE_CREDENTIALS=new q("google-credentials-uid"),q.FIRST_PARTY=new q("first-party-uid"),q.MOCK_USER=new q("mock-user");var Ht="13.3.0";function Gi(e){Ht=e}var Mt=new Pt("@firebase/firestore");function re(e,...t){if(Mt.logLevel<=N.DEBUG){let n=t.map(Ir);Mt.debug(`Firestore (${Ht}): ${e}`,...n)}}function cn(e,...t){if(Mt.logLevel<=N.ERROR){let n=t.map(Ir);Mt.error(`Firestore (${Ht}): ${e}`,...n)}}function Hi(e,...t){if(Mt.logLevel<=N.WARN){let n=t.map(Ir);Mt.warn(`Firestore (${Ht}): ${e}`,...n)}}function Ir(e){if(typeof e=="string")return e;try{return function(n){return JSON.stringify(n)}(e)}catch{return e}}function k(e,t,n){let r="Unexpected state";typeof t=="string"?r=t:n=t,Wi(e,r,n)}function Wi(e,t,n){let r=`FIRESTORE (${Ht}) INTERNAL ASSERTION FAILED: ${t} (ID: ${e.toString(16)})`;if(n!==void 0)try{r+=" CONTEXT: "+JSON.stringify(n)}catch{r+=" CONTEXT: "+n}throw cn(r),new Error(r)}function gt(e,t,n,r){let i="Unexpected state";typeof n=="string"?i=n:r=n,e||Wi(t,i,r)}function un(e,t){return e}var y={OK:"ok",CANCELLED:"cancelled",UNKNOWN:"unknown",INVALID_ARGUMENT:"invalid-argument",DEADLINE_EXCEEDED:"deadline-exceeded",NOT_FOUND:"not-found",ALREADY_EXISTS:"already-exists",PERMISSION_DENIED:"permission-denied",UNAUTHENTICATED:"unauthenticated",RESOURCE_EXHAUSTED:"resource-exhausted",FAILED_PRECONDITION:"failed-precondition",ABORTED:"aborted",OUT_OF_RANGE:"out-of-range",UNIMPLEMENTED:"unimplemented",INTERNAL:"internal",UNAVAILABLE:"unavailable",DATA_LOSS:"data-loss"},E=class extends at{constructor(t,n){super(t,n),this.code=t,this.message=n,this.toString=()=>`${this.name}: [code=${this.code}]: ${this.message}`}};var Ve=class{constructor(t,n){this.user=n,this.type="OAuth",this.headers=new Map,this.headers.set("Authorization",`Bearer ${t}`)}},Un=class{getToken(){return Promise.resolve(null)}invalidateToken(){}start(t,n){t.enqueueRetryable(()=>n(q.UNAUTHENTICATED))}shutdown(){}},jn=class{constructor(t){this.token=t,this.changeListener=null}getToken(){return Promise.resolve(this.token)}invalidateToken(){}start(t,n){this.changeListener=n,t.enqueueRetryable(()=>n(this.token.user))}shutdown(){this.changeListener=null}},De=class{constructor(t){this.auth=null,t.onInit(n=>{this.auth=n})}getToken(){return this.auth?this.auth.getToken().then(t=>t?(gt(typeof t.accessToken=="string",42297,{Z:t}),new Ve(t.accessToken,new q(this.auth.getUid()))):null):Promise.resolve(null)}invalidateToken(){}start(t,n){}shutdown(){}},Bn=class{constructor(t,n,r){this.ee=t,this.te=n,this.re=r,this.type="FirstParty",this.user=q.FIRST_PARTY,this.ne=new Map}ie(){return this.re?this.re():null}get headers(){this.ne.set("X-Goog-AuthUser",this.ee);let t=this.ie();return t&&this.ne.set("Authorization",t),this.te&&this.ne.set("X-Goog-Iam-Authorization-Token",this.te),this.ne}},qn=class{constructor(t,n,r){this.ee=t,this.te=n,this.re=r}getToken(){return Promise.resolve(new Bn(this.ee,this.te,this.re))}start(t,n){t.enqueueRetryable(()=>n(q.FIRST_PARTY))}shutdown(){}invalidateToken(){}},Re=class{constructor(t){this.value=t,this.type="AppCheck",this.headers=new Map,t&&t.length>0&&this.headers.set("x-firebase-appcheck",this.value)}},Pe=class{constructor(t,n){this.se=n,this.appCheck=null,this.oe=null,bi(t)&&t.settings.appCheckToken&&(this.oe=t.settings.appCheckToken),n.onInit(r=>{this.appCheck=r})}getToken(){return this.oe?Promise.resolve(new Re(this.oe)):this.appCheck?this.appCheck.getToken().then(t=>t?(gt(typeof t.token=="string",3470,{tokenResult:t}),new Re(t.token)):null):Promise.resolve(null)}invalidateToken(){}start(t,n){}shutdown(){}};var zn=class{constructor(t,n,r,i,s,o,l,p,g,_,w,I,R){this.databaseId=t,this.appId=n,this.persistenceKey=r,this.host=i,this.ssl=s,this.forceLongPolling=o,this.autoDetectLongPolling=l,this.longPollingOptions=p,this.useFetchStreams=g,this.isUsingEmulator=_,this.apiKey=w,this._customHeaders=I,this.grpcFlowControlWindow=R}},Gn="(default)",Ce=class e{constructor(t,n){this.projectId=t,this.database=n||Gn}static empty(){return new e("","")}get isDefaultDatabase(){return this.database===Gn}isEqual(t){return t instanceof e&&t.projectId===this.projectId&&t.database===this.database}};function Ki(e,t){if(!Object.prototype.hasOwnProperty.apply(e.options,["projectId"]))throw new E(y.INVALID_ARGUMENT,'"projectId" not provided in firebase.initializeApp.');return new Ce(e.options.projectId,t)}function Xo(e){let t=typeof self<"u"&&(self.crypto||self.msCrypto),n=new Uint8Array(e);if(t&&typeof t.getRandomValues=="function")t.getRandomValues(n);else for(let r=0;r<e;r++)n[r]=Math.floor(256*Math.random());return n}var Hn=class{static newId(){let t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",n=62*Math.floor(4.129032258064516),r="";for(;r.length<20;){let i=Xo(40);for(let s=0;s<i.length;++s)r.length<20&&i[s]<n&&(r+=t.charAt(i[s]%62))}return r}};function O(e,t){return e<t?-1:e>t?1:0}function ie(e,t){let n=Math.min(e.length,t.length);for(let r=0;r<n;r++){let i=e.charAt(r),s=t.charAt(r);if(i!==s)return Mn(i)===Mn(s)?O(i,s):Mn(i)?1:-1}return O(e.length,t.length)}var Zo=55296,ta=57343;function Mn(e){let t=e.charCodeAt(0);return t>=Zo&&t<=ta}function Qi(e,t,n){return e.length===t.length&&e.every((r,i)=>n(r,t[i]))}var xi="__name__",Oe=class e{constructor(t,n,r){n===void 0?n=0:n>t.length&&k(637,{offset:n,range:t.length}),r===void 0?r=t.length-n:r>t.length-n&&k(1746,{length:r,range:t.length-n}),this.segments=t,this.offset=n,this.len=r}get length(){return this.len}isEqual(t){return e.comparator(this,t)===0}child(t){let n=this.segments.slice(this.offset,this.limit());return t instanceof e?t.forEach(r=>{n.push(r)}):n.push(t),this.construct(n)}limit(){return this.offset+this.length}popFirst(t){return t=t===void 0?1:t,this.construct(this.segments,this.offset+t,this.length-t)}popLast(){return this.construct(this.segments,this.offset,this.length-1)}firstSegment(){return this.segments[this.offset]}lastSegment(){return this.get(this.length-1)}get(t){return this.segments[this.offset+t]}isEmpty(){return this.length===0}isPrefixOf(t){if(t.length<this.length)return!1;for(let n=0;n<this.length;n++)if(this.get(n)!==t.get(n))return!1;return!0}isImmediateParentOf(t){if(this.length+1!==t.length)return!1;for(let n=0;n<this.length;n++)if(this.get(n)!==t.get(n))return!1;return!0}forEach(t){for(let n=this.offset,r=this.limit();n<r;n++)t(this.segments[n])}toArray(){return this.segments.slice(this.offset,this.limit())}static comparator(t,n){let r=Math.min(t.length,n.length);for(let i=0;i<r;i++){let s=e.compareSegments(t.get(i),n.get(i));if(s!==0)return s}return O(t.length,n.length)}static compareSegments(t,n){let r=e.isNumericId(t),i=e.isNumericId(n);return r&&!i?-1:!r&&i?1:r&&i?e.extractNumericId(t).compare(e.extractNumericId(n)):ie(t,n)}static isNumericId(t){return t.startsWith("__id")&&t.endsWith("__")}static extractNumericId(t){return Ln.fromString(t.substring(4,t.length-2))}},U=class e extends Oe{construct(t,n,r){return new e(t,n,r)}canonicalString(){return this.toArray().join("/")}toString(){return this.canonicalString()}toStringWithLeadingSlash(){return`/${this.canonicalString()}`}toUriEncodedString(){return this.toArray().map(encodeURIComponent).join("/")}static fromString(...t){let n=[];for(let r of t){if(r.indexOf("//")>=0)throw new E(y.INVALID_ARGUMENT,`Invalid segment (${r}). Paths must not contain // in them.`);n.push(...r.split("/").filter(i=>i.length>0))}return new e(n)}static emptyPath(){return new e([])}},ea=/^[_a-zA-Z][_a-zA-Z0-9]*$/,mt=class Ct extends Oe{construct(t,n,r){return new Ct(t,n,r)}static isValidIdentifier(t){return ea.test(t)}canonicalString(){return this.toArray().map(t=>(t=t.replace(/\\/g,"\\\\").replace(/`/g,"\\`"),Ct.isValidIdentifier(t)||(t="`"+t+"`"),t)).join(".")}toString(){return this.canonicalString()}isKeyField(){return this.length===1&&this.get(0)===xi}static keyField(){return new Ct([xi])}static fromServerFormat(t){let n=[],r="",i=0,s=()=>{if(r.length===0)throw new E(y.INVALID_ARGUMENT,`Invalid field path (${t}). Paths must not be empty, begin with '.', end with '.', or contain '..'`);n.push(r),r=""},o=!1;for(;i<t.length;){let l=t[i];if(l==="\\"){if(i+1===t.length)throw new E(y.INVALID_ARGUMENT,"Path has trailing escape character: "+t);let p=t[i+1];if(p!=="\\"&&p!=="."&&p!=="`")throw new E(y.INVALID_ARGUMENT,"Path has invalid escape sequence: "+t);r+=p,i+=2}else l==="`"?(o=!o,i++):l!=="."||o?(r+=l,i++):(s(),i++)}if(s(),o)throw new E(y.INVALID_ARGUMENT,"Unterminated ` in path: "+t);return new Ct(n)}static emptyPath(){return new Ct([])}};var W=class e{constructor(t){this.path=t}static fromPath(t){return new e(U.fromString(t))}static fromName(t){return new e(U.fromString(t).popFirst(5))}static empty(){return new e(U.emptyPath())}get collectionGroup(){return this.path.popLast().lastSegment()}hasCollectionId(t){return this.path.length>=2&&this.path.get(this.path.length-2)===t}getCollectionGroup(){return this.path.get(this.path.length-2)}getCollectionPath(){return this.path.popLast()}isEqual(t){return t!==null&&U.comparator(this.path,t.path)===0}toString(){return this.path.toString()}static comparator(t,n){return U.comparator(t.path,n.path)}static isDocumentKey(t){return t.length%2==0}static fromSegments(t){return new e(new U(t.slice()))}};function Ji(e,t,n){if(!n)throw new E(y.INVALID_ARGUMENT,`Function ${e}() cannot be called with an empty ${t}.`)}function Si(e){if(!W.isDocumentKey(e))throw new E(y.INVALID_ARGUMENT,`Invalid document reference. Document references must have an even number of segments, but ${e} has ${e.length}.`)}function Ni(e){if(W.isDocumentKey(e))throw new E(y.INVALID_ARGUMENT,`Invalid collection reference. Collection references must have an odd number of segments, but ${e} has ${e.length}.`)}function Yi(e){return typeof e=="object"&&e!==null&&(Object.getPrototypeOf(e)===Object.prototype||Object.getPrototypeOf(e)===null)}function Tr(e){if(e===void 0)return"undefined";if(e===null)return"null";if(typeof e=="string")return e.length>20&&(e=`${e.substring(0,20)}...`),JSON.stringify(e);if(typeof e=="number"||typeof e=="boolean")return""+e;if(typeof e=="object"){if(e instanceof Array)return"an array";{let t=function(r){return r.constructor?r.constructor.name:null}(e);return t?`a custom ${t} object`:"an object"}}return typeof e=="function"?"a function":k(12329,{type:typeof e})}function ln(e,t){if("_delegate"in e&&(e=e._delegate),!(e instanceof t)){if(t.name===e.constructor.name)throw new E(y.INVALID_ARGUMENT,"Type does not match the expected instance. Did you pass a reference from a different Firestore SDK?");{let n=Tr(e);throw new E(y.INVALID_ARGUMENT,`Expected type '${t.name}', but it was: ${n}`)}}return e}function Xi(e){let t={};return e.timeoutSeconds!==void 0&&(t.timeoutSeconds=e.timeoutSeconds),t}var Ae=null;function na(){return Ae===null?Ae=function(){return 268435456+Math.round(2147483648*Math.random())}():Ae++,"0x"+Ae.toString(16)}function Zi(e){return e==null}function ke(e){return e===0&&1/e==-1/0}var Fn="RestConnection",ra={BatchGetDocuments:"batchGet",Commit:"commit",RunQuery:"runQuery",RunAggregationQuery:"runAggregationQuery",ExecutePipeline:"executePipeline"},Wn=class{get ae(){return!1}constructor(t){this.databaseInfo=t,this.databaseId=t.databaseId;let n=t.ssl?"https":"http",r=encodeURIComponent(this.databaseId.projectId),i=encodeURIComponent(this.databaseId.database);this.ue=n+"://"+t.host,this._e=`projects/${r}/databases/${i}`,this.ce=this.databaseId.database===Gn?`project_id=${r}`:`project_id=${r}&database_id=${i}`}le(t,n,r,i,s){let o=na(),l=this.fe(t,n.toUriEncodedString());re(Fn,`Sending RPC '${t}' ${o}:`,l,r);let p={"google-cloud-resource-prefix":this._e,"x-goog-request-params":this.ce};this.he(p,i,s);let{host:g}=new URL(l),_=wn(g);return this.de(t,l,p,r,_).then(w=>(re(Fn,`Received RPC '${t}' ${o}: `,w),w),w=>{throw Hi(Fn,`RPC '${t}' ${o} failed with error: `,w,"url: ",l,"request:",r),w})}me(t,n,r,i,s,o){return this.le(t,n,r,i,s)}he(t,n,r){if(t["X-Goog-Api-Client"]=function(){return"gl-js/ fire/"+Ht}(),t["Content-Type"]="text/plain",this.databaseInfo.appId&&(t["X-Firebase-GMPID"]=this.databaseInfo.appId),n&&n.headers.forEach((i,s)=>t[s]=i),r&&r.headers.forEach((i,s)=>t[s]=i),this.databaseInfo._customHeaders)for(let i of Object.keys(this.databaseInfo._customHeaders))t[i]=this.databaseInfo._customHeaders[i]}fe(t,n){let r=ra[t],i=`${this.ue}/v1/${n}:${r}`;return this.databaseInfo.apiKey&&(i=`${i}?key=${encodeURIComponent(this.databaseInfo.apiKey)}`),i}terminate(){}};var Vi,S,$,kt,Kn,Te,xe,te;function Di(e){if(e===void 0)return cn("RPC_ERROR","HTTP error has no status"),y.UNKNOWN;switch(e){case 200:return y.OK;case 400:return y.FAILED_PRECONDITION;case 401:return y.UNAUTHENTICATED;case 403:return y.PERMISSION_DENIED;case 404:return y.NOT_FOUND;case 409:return y.ABORTED;case 416:return y.OUT_OF_RANGE;case 429:return y.RESOURCE_EXHAUSTED;case 499:return y.CANCELLED;case 500:return y.UNKNOWN;case 501:return y.UNIMPLEMENTED;case 503:return y.UNAVAILABLE;case 504:return y.DEADLINE_EXCEEDED;default:return e>=200&&e<300?y.OK:e>=400&&e<500?y.FAILED_PRECONDITION:e>=500&&e<600?y.INTERNAL:y.UNKNOWN}}(S=Vi||(Vi={}))[S.OK=0]="OK",S[S.CANCELLED=1]="CANCELLED",S[S.UNKNOWN=2]="UNKNOWN",S[S.INVALID_ARGUMENT=3]="INVALID_ARGUMENT",S[S.DEADLINE_EXCEEDED=4]="DEADLINE_EXCEEDED",S[S.NOT_FOUND=5]="NOT_FOUND",S[S.ALREADY_EXISTS=6]="ALREADY_EXISTS",S[S.PERMISSION_DENIED=7]="PERMISSION_DENIED",S[S.UNAUTHENTICATED=16]="UNAUTHENTICATED",S[S.RESOURCE_EXHAUSTED=8]="RESOURCE_EXHAUSTED",S[S.FAILED_PRECONDITION=9]="FAILED_PRECONDITION",S[S.ABORTED=10]="ABORTED",S[S.OUT_OF_RANGE=11]="OUT_OF_RANGE",S[S.UNIMPLEMENTED=12]="UNIMPLEMENTED",S[S.INTERNAL=13]="INTERNAL",S[S.UNAVAILABLE=14]="UNAVAILABLE",S[S.DATA_LOSS=15]="DATA_LOSS";var Qn=class extends Wn{Ee(t,n){throw new Error("Not supported by FetchConnection")}async de(t,n,r,i,s){let o=JSON.stringify(i),l;try{let p={method:"POST",headers:r,body:o};s&&(p.credentials="include"),l=await fetch(n,p)}catch(p){let g=p,_=g?.message,w=g?.cause?String(g.cause):void 0,I=(_&&w?`${_} (${w})`:_??w)??g?.statusText??String(p);throw new E(Di(g?.status),`Request failed with error: ${I}`)}if(!l.ok){let p=await l.json();Array.isArray(p)&&(p=p[0]);let g=p?.error?.message;throw new E(Di(l.status),`Request failed with error: ${g??l.statusText}`)}return l.json()}};var Jn=class extends Error{constructor(){super(...arguments),this.name="Base64DecodeError"}};var X=class e{constructor(t){this.binaryString=t}static fromBase64String(t){let n=function(i){try{return atob(i)}catch(s){throw typeof DOMException<"u"&&s instanceof DOMException?new Jn("Invalid base64 string: "+s):s}}(t);return new e(n)}static fromUint8Array(t){let n=function(i){let s="";for(let o=0;o<i.length;++o)s+=String.fromCharCode(i[o]);return s}(t);return new e(n)}[Symbol.iterator](){let t=0;return{next:()=>t<this.binaryString.length?{value:this.binaryString.charCodeAt(t++),done:!1}:{value:void 0,done:!0}}}toBase64(){return function(n){return btoa(n)}(this.binaryString)}toUint8Array(){return function(n){let r=new Uint8Array(n.length);for(let i=0;i<n.length;i++)r[i]=n.charCodeAt(i);return r}(this.binaryString)}approximateByteSize(){return 2*this.binaryString.length}compareTo(t){return O(this.binaryString,t.binaryString)}isEqual(t){return this.binaryString===t.binaryString}};function se(e){let t=0;for(let n in e)Object.prototype.hasOwnProperty.call(e,n)&&t++;return t}function fn(e,t){for(let n in e)Object.prototype.hasOwnProperty.call(e,n)&&t(n,e[n])}X.EMPTY_BYTE_STRING=new X("");var L=class e{constructor(){this.exponent=0,this.Ve=0n,this.Te=0n,this.Ie=new Array(4).fill(0n),this.Ae=new Array(6).fill(0n),this.Re=new Array(6).fill(0n),this.Pe=new Array(6).fill(0n),this.pe=new Array(12).fill(0n)}static ye(t,n){let r=new e;return r.parse(t,n),r}parse(t,n){n+=t.length-1,this.exponent=0,this.Ve=0n,this.Te=0n;let r=this.Pe,i=this.be(t,r);if(i==0&&this.isEmpty(r)||(n+=i)<e.we)return;if(n>e.ge)return void(this.exponent=Number(e.Fe));let s=this.ve(n,r);this.xe(n,s,r)}be(t,n){for(let s=0;s<6;s++)n[s]=0n;let r=0;for(;r<t.length&&t[r]==0;)r+=1;if(r==t.length)return 0;let i=-r;if(t.length-r>e.De){let s=t[e.De]>=5,o=new Array(e.De).fill(0);for(let l=0;l<e.De;l++)o[l]=t[l+r];s&&(i+=this.Ne(o)),t=o,r=0}for(let s=t.length-1;s>=r;s--)n[0]|=BigInt(t[s])<<32n,this.Se(n);return i}Se(t){let n=t.length;for(let r=0;r<n;r++){let i=t[r]%10n;t[r]=t[r]/10n,r+1<n&&(t[r+1]+=i<<32n)}}isEmpty(t){for(let n=0;n<t.length;n++)if(t[n]!=0n)return!1;return!0}Ne(t){for(let n=t.length-1;n>=0;n--){if(t[n]!=9)return t[n]=t[n]+1,0;t[n]=0}return t[0]=1,1}ve(t,n){let r=n[0]<<31n|n[1]>>1n,i=Number(r)/e.Ce;return Math.floor(Number(t)*e.Be+this.log2(i))}log2(t){return e.Qe*Math.log(t)}xe(t,n,r){let i=this.Ie;this.Oe(-n,i);let s=this.pe;this.Me(r,i,s),this.qe(s),BigInt(i[0])!=BigInt(-t)&&this.qe(s),n+=this.Le(s),(n+=e.Ue)<=0||(n+=this.$e(s),BigInt(n)>=e.Fe?this.exponent=Number(e.Fe):(this.exponent=Number(n),this.Ve=(s[0]<<32n)+s[1]&0xffffffffffffffffn,this.Te=(s[2]<<32n)+s[3]&0xffffffffffffffffn))}Oe(t,n){if(t==0)return void this.ke(e.je[0],n);let r=e.je;t<0&&(t=-t,r=e.Ke);let i=e.ze,s=32,o=!0;for(;t>0;)t>=i&&(o?(this.ke(r[s],n),o=!1):this.We(n,r[s],n),t-=i),s-=1,i*=.5}ke(t,n){for(let r=0;r<n.length;r++)n[r]=t[r]}We(t,n,r){this.Ge(t,n,this.pe);let i=this.Je(this.pe);this.He(this.pe,r),r[0]=t[0]+n[0]+BigInt(i)}Ge(t,n,r){for(let i=0;i<r.length;i++)r[i]=0n;this.Ye(t,this.Ae),this.Ye(n,this.Re);for(let i=5;i>=0;i--)for(let s=5;s>=0;s--){let o=this.Ae[i]*this.Re[s];r[s+i+1]=r[s+i+1]+(o&e.Xe)&0xffffffffffffffffn,r[s+i]=r[s+i]+(o>>32n)&0xffffffffffffffffn}for(let i=11;i>=1;i--)r[i-1]=r[i-1]+(r[i]>>32n)&0xffffffffffffffffn,r[i]&=e.Xe}Je(t){let n=0;for(;this.Ze(t);)this.qe(t),n-=1;return n}Ze(t){if(t[0]<0x19999999n)return!0;if(t[0]>0x19999999n)return!1;for(let n=1;n<t.length;n++){if(t[n]<0x99999999n)return!0;if(t[n]>0x99999999n)return!1}return!1}Me(t,n,r){for(let o=0;o<r.length;o++)r[o]=0n;let i=this.Re;this.Ye(n,i);let s=t.length;for(let o=s-1;o>=0;o--)for(let l=s-1;l>=0;l--){let p=t[o]*i[l];r[l+o+1]=r[l+o+1]+(p&e.Xe)&0xffffffffffffffffn,r[l+o]=r[l+o]+(p>>32n)&0xffffffffffffffffn}for(let o=11;o>=1;o--)r[o-1]=r[o-1]+(r[o]>>32n)&0xffffffffffffffffn,r[o]&=e.Xe}qe(t){let n=t.length-1;t[0]&=e.Xe,t[n]*=10n;for(let r=n-1;r>=0;r--)t[r]=10n*t[r]+(t[r+1]>>32n)&0xffffffffffffffffn,t[r+1]&=e.Xe}Le(t){let n=31-e.et(t[0]);return n!=0&&this.tt(t,n),n}$e(t){return this.rt(t,5,100n),this.rt(t,4,0x80000000n),(t[0]&e.nt<<1n)!=0n?(this.tt(t,1),1):0}He(t,n){n[1]=(t[0]<<32n)+t[1],n[2]=(t[2]<<32n)+t[3],n[3]=(t[4]<<32n)+t[5]}Ye(t,n){n[0]=t[1]>>32n,n[1]=t[1]&e.Xe,n[2]=t[2]>>32n,n[3]=t[2]&e.Xe,n[4]=t[3]>>32n,n[5]=t[3]&e.Xe}tt(t,n){let r=t.length-1,i=BigInt(32-Math.abs(n));if(n>0){let s=BigInt(n);for(let o=r+1-1;o>=1;o--)t[o]=t[o]>>s|t[o-1]<<i&e.Xe;t[0]=t[0]>>s}else if(n<0){let s=BigInt(-n);t[0]=0xffffffffffffffffn&(t[0]<<s|t[1]>>i);for(let o=1;o<r;o++)t[o]=0xffffffffffffffffn&(t[o]<<s&e.Xe|t[o+1]>>i);t[r]=t[r]<<s&e.Xe}}rt(t,n,r){let i=n;t[i]=t[i]+r&0xffffffffffffffffn;for(let s=i+1-1;s>=1&&(t[s]&e.nt)!=0n;s--)t[s]&=e.Xe,t[s-1]+=1n}static et(t){let n=Number(t>>32n);return n==0?32+Math.clz32(Number(BigInt.asUintN(32,t))):Math.clz32(n)}};L.De=59,L.ge=646456993,L.we=-646457032,L.Ce=0xccccccccccccd00,L.it=0x8000000000000000n,L.ze=2147483648,L.Xe=0x00000000ffffffffn,L.nt=0xffffffff00000000n,L.Be=Math.log(10)/Math.log(2),L.Qe=1/Math.log(2),L.Ue=2147483647,L.Fe=0xffffffffn,L.je=[[1n,0x1999999999999999n,0x9999999999999999n,0x999999999999999an],[1n,0x3333333333333333n,0x3333333333333333n,0x3333333333333334n],[1n,0x6666666666666666n,0x6666666666666666n,0x6666666666666667n],[2n,0x28f5c28f5c28f5c2n,0x8f5c28f5c28f5c28n,0xf5c28f5c28f5c290n],[3n,0x4189374bc6a7ef9dn,0xb22d0e5604189374n,0xbc6a7ef9db22d0e6n],[5n,0xa7c5ac471b478423n,0x0fcf80dc33721d53n,0xcddd6e04c0592104n],[10n,0x6df37f675ef6eadfn,0x5ab9a2072d44268dn,0x97df837e6748956en],[20n,0x2f394219248446ban,0xa23d2ec729af3d61n,0x0607aa0167dd94cbn],[39n,0x571cbec554b60dbbn,0xd5f64baf0506840dn,0x451db70d5904029bn],[78n,0x1da48ce468e7c702n,0x6520247d3556476dn,0x1469caf6db224cfan],[155n,0x2252f0e5b39769dcn,0x9ae2eea30ca3ade0n,0xeeaa3c08dfe84e30n],[309n,0x2e055c9a3f6ba793n,0x16583a816eb60a59n,0x22c4b0826cf1ebf7n],[617n,0x52bb45e9cf23f17fn,0x7688c07606e50364n,0xb34479aa9d449a57n],[1234n,0x1abc81c8ff5f846cn,0x8f5e3c9853e38c97n,0x45060097f3bf9296n],[2467n,0x1bec53b510daa7b4n,0x48369ed77dbb0eb1n,0x3b05587b2187b41en],[4933n,0x1e75063a5ba91326n,0x8abfb8e460016ae3n,0x28008702d29e8a3cn],[9865n,0x243c5d8bb5c5fa55n,0x40c6d248c5881915n,0x4c0fd99fd5befc22n],[19729n,0x334a5570c3f4ef3cn,0xa13c36c43f979c90n,0xda7ac473555fb7a8n],[39457n,0x66c304445dd98f3bn,0xa8c293a20e47a41bn,0x4c5b03dc12604964n],[78914n,0x293ffbf5fb028cc4n,0x89d3e5ff44238406n,0x369a339e1bfe8c9bn],[157827n,0x427792fbb68e5d20n,0x7b297cd9fc154b62n,0xf09142114aa9a20cn],[315653n,0xac92bc65ad5c08fcn,0x00beeb115a566c19n,0x4ba882d8a4622437n],[631306n,0x745581440f92e80en,0x4da822cf7f896f41n,0x509d598678164ecdn],[1262612n,0x34dd99b4c69523a5n,0x64bc2e8f0d8b1044n,0xb03b1c96da5dd349n],[2525223n,0x6d2bbea9d6d25a08n,0xa0a4606a88e96b70n,0x182063bbc2fe8520n],[5050446n,0x2e8e47d63bfdd6e3n,0x2b55fa8976eaa3e9n,0x1a6b9d3086412a73n],[10100891n,0x54aa68efa1d719dfn,0xd8505806612c5c8fn,0xad068837fee8b43an],[20201782n,0x1c00464ccb7bae77n,0x9e3877784c77982cn,0xd94af3b61717404fn],[40403563n,0x1ea099c8be2b6cd0n,0x8bfb6d539fa50466n,0x6d3bc37e69a84218n],[80807125n,0x24a457f466ce8d18n,0xf2c8f3b81bc6bb59n,0xa78c757692e02d49n],[161614249n,0x347256677aba6b53n,0x3fbf90d30611a67cn,0x1e039d87e0bdb32bn],[323228497n,0x6b727daf0fd3432an,0x71f71121f9e4200fn,0x8fcd9942d486c10cn],[646456994n,0x2d18e84484d91f78n,0x4079bfe7829dec6fn,0x21551643e365abc6n]],L.Ke=[[1n,0x1999999999999999n,0x9999999999999999n,0x999999999999999an],[0n,0x8000000000000000n,0x0000000000000000n,0x0000000000000000n],[0n,0x4000000000000000n,0x0000000000000000n,0x0000000000000001n],[-1n,0xa000000000000000n,0x0000000000000000n,0x0000000000000000n],[-2n,0x6400000000000000n,0x0000000000000000n,0x0000000000000000n],[-4n,0x2710000000000000n,0x0000000000000000n,0x0000000000000001n],[-9n,0x3b9aca0000000000n,0x0000000000000000n,0x0000000000000001n],[-19n,0x8ac7230489e80000n,0x0000000000000000n,0x0000000000000000n],[-38n,0x4b3b4ca85a86c47an,0x098a224000000000n,0x0000000000000001n],[-77n,0xdd15fe86affad912n,0x49ef0eb713f39eben,0xaa987b6e6fd2a002n],[-154n,0xbeeefb584aff8603n,0xaafb550ffacfd8fan,0x5ca47e4f88d45371n],[-308n,0x8e679c2f5e44ff8fn,0x570f09eaa7ea7648n,0x5961db50c6d2b888n],[-616n,0x4f371b3399fc2ab0n,0x8170041c9feb05aan,0xc7c343447c75bcf6n],[-1233n,0xf51e928179013fd3n,0xde4bd12cde4d985cn,0x4a573ca6f94bff14n],[-2466n,0xeab388127bccaff7n,0x1667639142b9fbaen,0x775ec9995e1039fbn],[-4932n,0xd72cb2a95c7ef6ccn,0xe81bf1e825ba7515n,0xc2feb521d6cb5dcdn],[-9864n,0xb4dc1be6604502dcn,0xd491079b8eef6535n,0x578d3965d24de84dn],[-19728n,0x7fc6447bee60ea43n,0x2548da5c8b125b27n,0x5f42d1142f41d349n],[-39456n,0x3fc65180f88af8fbn,0x6a6915f383349413n,0x063c3708b6ceb291n],[-78913n,0x9ee0197c8dcd55bfn,0x2b2b9b942c38f4a2n,0x0f8ba634e9c706aen],[-157826n,0x629963a25b8b2d79n,0xd00b9d2286f70876n,0xe97004700c3644fcn],[-315652n,0x25f9cc308ceef4f3n,0x40f19543911a4546n,0xa2cd389452cfc366n],[-631305n,0x385597b0d47e76b8n,0x1b9f67e103bf2329n,0xc3119848595985f7n],[-1262611n,0x7bf795d276c12f66n,0x66a61d62a446659an,0xa1a4d73bebf093d5n],[-2525222n,0x3c07d96ab1ed7799n,0xcb7355c22cc05ac0n,0x4ffc0ab73b1f6a49n],[-5050445n,0x8cc4cd8c3edefb9an,0x6c8ff86a90a97e0cn,0x166cfddbf98b71bfn],[-10100890n,0x4d67d81cc88e1228n,0x1d7cfb06666b79b3n,0x7b916728aaa4e70dn],[-20201781n,0xea0c55494e7a552dn,0xb88cb9484bb86c61n,0x8d44893c610bb7dfn],[-40403562n,0xd5fa8c821ec0c24an,0xa80e46e764e0f8b0n,0xa7276bfa432fac7en],[-80807124n,0xb2dae307426f6791n,0xc970b82f58b12918n,0x0472592f7f39190en],[-161614248n,0x7cf51edd8a15f1c9n,0x656dab3498f8e697n,0x12daa2a80e53c807n],[-323228496n,0x3cfe609ab5883c50n,0xbec8b5d22b198871n,0xe18477703b4622b4n],[-646456993n,0x9152447b9d7cda9an,0x3b4d3f6110d77aadn,0xfa81bad1c394adb4n]];var V=class e{constructor(t,n,r,i){this.negative=t,this.st=n,this.Ve=r,this.Te=i}exponent(){return this.st-L.Ue}ot(){return this.st===0&&this.Ve===0n&&this.Te===0n}ut(){return this.st===F(e,$,"f",kt)&&this.Ve===0n&&this.Te===0n}isNaN(){return this.st===F(e,$,"f",kt)&&!(this.Ve===0n&&this.Te===0n)}compareTo(t){if(this.isNaN())return t.isNaN()?0:1;if(t.isNaN())return-1;let n,r;if(this.negative){if(!t.negative)return-1;n=1,r=-1}else{if(t.negative)return 1;n=-1,r=1}return this.st<t.st?n:this.st>t.st?r:this.Ve<t.Ve?n:this.Ve>t.Ve?r:this.Te<t.Te?n:this.Te>t.Te?r:0}debug(){return(this.negative?"+":"-")+F(e,$,"m",Kn).call(e,this.Ve)+F(e,$,"m",Kn).call(e,this.Te)+"*2^"+this.exponent()}static fromNumber(t){if(isNaN(t))return e.NaN;if(!isFinite(t))return t<0?e._t:e.ct;if(t===0)return Math.sign(1/t)>0?e.lt:e.ft;let n=new DataView(new ArrayBuffer(8));n.setFloat64(0,t);let r=n.getBigUint64(0),i=BigInt.asUintN(64,r<<12n),s=2047&Number(r>>52n);if(s===0){let o=L.et(i);i=o<63?i<<BigInt(o+1):0n,s=-o}return new e(t<0,F(e,$,"m",te).call(e,s-1023),i,0n)}static fromString(t){if(t==="NaN")return e.NaN;if(t==="-Infinity")return e._t;if(t==="Infinity"||t==="+Infinity")return e.ct;let n=new Array(t.length).fill(0),r=0,i=0,s=0,o=!1;for(t[r]==="-"?(o=!0,r++):t[r]==="+"&&r++;F(e,$,"m",Te).call(e,t,r);)n[i++]=F(e,$,"m",xe).call(e,t,r++);if(t[r]==="."){let p=++r;for(;F(e,$,"m",Te).call(e,t,r);)n[i++]=F(e,$,"m",xe).call(e,t,r++);s=p-r}if(t[r]==="e"||t[r]==="E"){let p=0;r++;let g=1;t[r]==="-"?(g=-1,r++):t[r]==="+"&&r++;let _=r;for(;F(e,$,"m",Te).call(e,t,r);)if(p=10*p+F(e,$,"m",xe).call(e,t,r++),r-_>9)throw new Error("Exponent too large "+t);if(r===_)throw new Error("Invalid number "+t);s+=p*g}if(i===0||r!==t.length)throw new Error("Invalid number "+t);let l=L.ye(n.slice(0,i),s);return new e(o,l.exponent,l.Ve,l.Te)}};$=V,Kn=function(t){return t.toString(16).padStart(16,"0")},Te=function(t,n){let r=t.codePointAt(n);return r!==void 0&&r>=48&&r<=57},xe=function(t,n){return t.codePointAt(n)-48},te=function(t){return t+L.Ue},kt={value:Number(L.Fe)},V.lt=new V(!1,0,0n,0n),V.ft=new V(!0,0,0n,0n),V.NaN=new V(!1,F(V,$,"f",kt),1n<<63n,0n),V._t=new V(!0,F(V,$,"f",kt),0n,0n),V.ct=new V(!1,F(V,$,"f",kt),0n,0n),new V(!0,F(V,$,"m",te).call(V,63),0n,0n),new V(!1,F(V,$,"m",te).call(V,0),0n,0n),new V(!0,F(V,$,"m",te).call(V,0),0n,0n);var ia=new RegExp(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.(\d+))?Z$/);function vt(e){if(gt(!!e,39018),typeof e=="string"){let t=0,n=ia.exec(e);if(gt(!!n,46558,{timestamp:e}),n[1]){let i=n[1];i=(i+"000000000").substr(0,9),t=Number(i)}let r=new Date(e);return{seconds:Math.floor(r.getTime()/1e3),nanos:t}}return{seconds:j(e.seconds),nanos:j(e.nanos)}}function j(e){return typeof e=="number"?e:typeof e=="string"?Number(e):0}function Le(e){return typeof e=="string"?X.fromBase64String(e):X.fromUint8Array(e)}function K(e,t){let n={typeString:e};return t&&(n.value=t),n}function ge(e,t){if(!Yi(e))throw new E(y.INVALID_ARGUMENT,"JSON must be an object");let n;for(let r in t)if(t[r]){let i=t[r].typeString,s="value"in t[r]?{value:t[r].value}:void 0,o=t[r].optional;if(!(r in e)){if(o)continue;n=`JSON missing required field: '${r}'`;break}let l=e[r];if(i&&typeof l!==i){n=`JSON field '${r}' must be a ${i}.`;break}if(s!==void 0&&l!==s.value){n=`Expected '${r}' field to equal '${s.value}'`;break}}if(n)throw new E(y.INVALID_ARGUMENT,n);return!0}var Ri=-62135596800,Pi=1e6,B=class e{static now(){return e.fromMillis(Date.now())}static fromDate(t){return e.fromMillis(t.getTime())}static fromMillis(t){let n=Math.floor(t/1e3),r=Math.floor((t-1e3*n)*Pi);return new e(n,r)}static fromInstant(t){if(!t||typeof t.ht!="bigint")throw new E(y.INVALID_ARGUMENT,"Invalid Temporal.Instant object provided.");return e._fromEpochNanoseconds(t.ht)}static _fromEpochNanoseconds(t){let n,r;if(t>=0n)n=Number(t/1000000000n),r=Number(t%1000000000n);else{let i=t%1000000000n;i===0n?(n=Number(t/1000000000n),r=0):(n=Number(t/1000000000n-1n),r=Number(i+1000000000n))}return new e(n,r)}constructor(t,n){if(this.seconds=t,this.nanoseconds=n,n<0)throw new E(y.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+n);if(n>=1e9)throw new E(y.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+n);if(t<Ri)throw new E(y.INVALID_ARGUMENT,"Timestamp seconds out of range: "+t);if(t>=253402300800)throw new E(y.INVALID_ARGUMENT,"Timestamp seconds out of range: "+t)}toDate(){return new Date(this.toMillis())}toMillis(){return 1e3*this.seconds+this.nanoseconds/Pi}toInstant(){if(typeof Temporal>"u"||!Temporal.Instant)throw new E(y.FAILED_PRECONDITION,"The Temporal object is not available in the current environment.");let t=1000000000n*BigInt(this.seconds)+BigInt(this.nanoseconds);return Temporal.Instant.__PRIVATE_fromEpochNanoseconds(t)}_compareTo(t){return this.seconds===t.seconds?O(this.nanoseconds,t.nanoseconds):O(this.seconds,t.seconds)}isEqual(t){return t.seconds===this.seconds&&t.nanoseconds===this.nanoseconds}toString(){return"Timestamp(seconds="+this.seconds+", nanoseconds="+this.nanoseconds+")"}toJSON(){return{type:e._jsonSchemaVersion,seconds:this.seconds,nanoseconds:this.nanoseconds}}static fromJSON(t){if(ge(t,e._jsonSchema))return new e(t.seconds,t.nanoseconds)}valueOf(){let t=this.seconds-Ri;return String(t).padStart(12,"0")+"."+String(this.nanoseconds).padStart(9,"0")}};B._jsonSchemaVersion="firestore/timestamp/1.0",B._jsonSchema={type:K("string",B._jsonSchemaVersion),seconds:K("number"),nanoseconds:K("number")};function sa(e){return(e?.mapValue?.fields||{}).__type__?.stringValue==="server_timestamp"}function ts(e){let t=e.mapValue.fields.__previous_value__;return sa(t)?ts(t):t}function oe(e){let t=vt(e.mapValue.fields.__local_write_time__.timestampValue);return new B(t.seconds,t.nanos)}var es="__type__",ns="__vector__",Me="value",oa="server_timestamp",rs="__min__",xr="__max__",pt="__regex__",Fe="pattern",$e="options",ae="__oid__",ye="__int__",Ft="__decimal128__",Et="__request_timestamp__",Ue="seconds",je="increment",hn="__binary__",Ie={},D,J;(J=D||(D={})).dt="regexValue",J.Et="bsonObjectIdValue",J.Vt="int32Value",J.Tt="decimal128Value",J.It="bsonTimestampValue",J.At="bsonBinaryValue",J.Rt="minKeyValue",J.Pt="maxKeyValue",J.yt="maxValue",J.bt="vectorValue",J.wt="serverTimestampValue",J.gt="regularMapValue";var Ci={[ns]:D.bt,[xr]:D.yt,[oa]:D.wt},is={[pt]:D.dt,[ae]:D.Et,[ye]:D.Vt,[Ft]:D.Tt,[Et]:D.It,[hn]:D.At,[rs]:D.Rt,[xr]:D.Pt};function At(e){if("nullValue"in e)return 0;if("booleanValue"in e)return 2;if("integerValue"in e||"doubleValue"in e)return 3;if("timestampValue"in e)return 4;if("stringValue"in e)return 7;if("bytesValue"in e)return 8;if("referenceValue"in e)return 9;if("geoPointValue"in e)return 11;if("arrayValue"in e)return 13;if(!("mapValue"in e))return k(28295,{value:e});switch(function(r){if(!r.mapValue?.fields)return D.gt;let i=r.mapValue.fields,s=i[es]?.stringValue;if(s&&Ci[s])return Ci[s];if(se(i)===1){let o=Object.keys(i);return is[o[0]]??D.gt}return D.gt}(e)){case D.wt:return 6;case D.yt:return 9007199254740991;case D.bt:return 14;case D.dt:return 12;case D.Et:return 10;case D.Vt:case D.Tt:return 3;case D.It:return 5;case D.At:return 8;case D.Rt:return 1;case D.Pt:return 16;default:return 15}}function Be(e,t,n){if(e===t)return!0;let r=At(e);if(r!==At(t))return!1;switch(r){case 0:case 9007199254740991:case 16:case 1:return!0;case 2:return e.booleanValue===t.booleanValue;case 6:return oe(e).isEqual(oe(t));case 4:return function(s,o){if(typeof s.timestampValue=="string"&&typeof o.timestampValue=="string"&&s.timestampValue.length===o.timestampValue.length)return s.timestampValue===o.timestampValue;let l=vt(s.timestampValue),p=vt(o.timestampValue);return l.seconds===p.seconds&&l.nanos===p.nanos}(e,t);case 7:return e.stringValue===t.stringValue;case 8:return function(s,o){return cs(s,o)===0}(e,t);case 9:return e.referenceValue===t.referenceValue;case 11:return function(s,o){return j(s.geoPointValue.latitude)===j(o.geoPointValue.latitude)&&j(s.geoPointValue.longitude)===j(o.geoPointValue.longitude)}(e,t);case 3:return function(s,o,l){if(It(s)&&It(o))return os(s,o)===0;if("integerValue"in s&&"integerValue"in o||ze(s)&&ze(o))return ue(s)===ue(o);let p,g;return!("doubleValue"in s)||!("doubleValue"in o)?!1:(p=j(s.doubleValue),g=j(o.doubleValue),p===g?ke(p)===ke(g):!!(l===void 0||l.vt)&&isNaN(p)&&isNaN(g))}(e,t,n);case 13:return Qi(e.arrayValue.values||[],t.arrayValue.values||[],(i,s)=>Be(i,s,n));case 14:case 15:return function(s,o,l){let p=s.mapValue.fields||{},g=o.mapValue.fields||{};if(se(p)!==se(g))return!1;for(let _ in p)if(p.hasOwnProperty(_)&&(g[_]===void 0||!Be(p[_],g[_],l)))return!1;return!0}(e,t,n);case 5:return as(e,t)===0;case 12:return us(e,t)===0;case 10:return ls(e,t)===0;default:return k(52216,{left:e})}}function ce(e,t){return(e.values||[]).find(n=>Be(n,t))!==void 0}function qe(e,t){if(e===t)return 0;let n=At(e),r=At(t);if(n!==r)return O(n,r);switch(n){case 0:case 1:case 16:case 9007199254740991:return 0;case 2:return O(e.booleanValue,t.booleanValue);case 3:return Yn(e,t);case 4:return ki(e.timestampValue,t.timestampValue);case 6:return ki(oe(e),oe(t));case 7:return ie(e.stringValue,t.stringValue);case 8:return cs(e,t);case 9:return function(s,o){let l=s.split("/"),p=o.split("/");for(let g=0;g<l.length&&g<p.length;g++){let _=O(l[g],p[g]);if(_!==0)return _}return O(l.length,p.length)}(e.referenceValue,t.referenceValue);case 11:return function(s,o){let l=O(j(s.latitude),j(o.latitude));return l!==0?l:O(j(s.longitude),j(o.longitude))}(e.geoPointValue,t.geoPointValue);case 13:return Li(e.arrayValue,t.arrayValue);case 14:return function(s,o){let l=s.fields||{},p=o.fields||{},g=l[Me]?.arrayValue,_=p[Me]?.arrayValue,w=O(g?.values?.length||0,_?.values?.length||0);return w!==0?w:Li(g,_)}(e.mapValue,t.mapValue);case 15:return function(s,o){if(s===Ie&&o===Ie)return 0;if(s===Ie)return 1;if(o===Ie)return-1;let l=s.fields||{},p=Object.keys(l),g=o.fields||{},_=Object.keys(g);p.sort(),_.sort();for(let w=0;w<p.length&&w<_.length;++w){let I=ie(p[w],_[w]);if(I!==0)return I;let R=qe(l[p[w]],g[_[w]]);if(R!==0)return R}return O(p.length,_.length)}(e.mapValue,t.mapValue);case 5:return as(e,t);case 12:return us(e,t);case 10:return ls(e,t);default:throw k(23264,{xt:n})}}function ue(e){let t;return t=ze(e)?e.mapValue.fields[ye].integerValue:e.integerValue||e.doubleValue,j(t)}function ss(e){return e.mapValue.fields[Ft].stringValue}function Yn(e,t){if(It(e)||It(t))return os(e,t);let n=ue(e),r=ue(t);return isNaN(n)?isNaN(r)?0:-1:isNaN(r)?1:O(n,r)}function os(e,t){let n=Oi(e),r=Oi(t);return n.ot()&&r.ot()?0:n.isNaN()?r.isNaN()?0:-1:r.isNaN()?1:n.compareTo(r)}function Oi(e){return It(e)?V.fromString(ss(e)):V.fromNumber(ue(e))}function ki(e,t){if(typeof e=="string"&&typeof t=="string"&&e.length===t.length)return O(e,t);let n=vt(e),r=vt(t),i=O(n.seconds,r.seconds);return i!==0?i:O(n.nanos,r.nanos)}function Li(e,t){let n=e.values||[],r=t.values||[];for(let i=0;i<n.length&&i<r.length;++i){let s=qe(n[i],r[i]);if(s!==void 0&&s!==0)return s}return O(n.length,r.length)}function as(e,t){let n=e.mapValue.fields?.[Et].mapValue?.fields?.[Ue],r=t.mapValue.fields?.[Et].mapValue?.fields?.[Ue],i=e.mapValue.fields?.[Et].mapValue?.fields?.[je],s=t.mapValue.fields?.[Et].mapValue?.fields?.[je],o=Yn(n,r);return o!==0?o:Yn(i,s)}function Mi(e){if("bytesValue"in e)return{subtype:0,bytes:Le(e.bytesValue)};let t=e.mapValue?.fields,n=t?.[hn],r=n?.bytesValue;if(!r)throw new Error("Received incorrect value for BsonBinaryData");let i=Le(r).toUint8Array();if(i.length===0)throw new Error("Received empty bytesValue for BsonBinaryData");let s=i[0],o=i.slice(1);return{subtype:s,bytes:X.fromUint8Array(o)}}function cs(e,t){let n=Mi(e),r=Mi(t);return n.subtype!==r.subtype?n.subtype<r.subtype?-1:1:n.bytes.compareTo(r.bytes)}function us(e,t){let n=e.mapValue.fields,r=n?.[pt]?.mapValue?.fields?.[Fe]?.stringValue??"",i=n?.[pt]?.mapValue?.fields?.[$e]?.stringValue??"",s=t.mapValue.fields,o=s?.[pt]?.mapValue?.fields?.[Fe]?.stringValue??"",l=s?.[pt]?.mapValue?.fields?.[$e]?.stringValue??"",p=ie(r,o);return p!==0?p:O(i,l)}function ls(e,t){return ie(e.mapValue.fields?.[ae]?.stringValue??"",t.mapValue.fields?.[ae]?.stringValue??"")}function It(e){if(!e.mapValue?.fields)return!1;let t=e.mapValue.fields;return se(t)===1&&t[Ft]&&!!t[Ft].stringValue}function ze(e){if(!e.mapValue?.fields)return!1;let t=e.mapValue.fields;return se(t)===1&&t[ye]?.integerValue!==void 0}function fs(e){return!!e&&"arrayValue"in e}function Fi(e){return!!e&&"nullValue"in e}function $i(e){return!(!function(n){return!!n&&"doubleValue"in n}(e)||!isNaN(Number(e.doubleValue)))||!(!It(e)||ss(e)!=="NaN")}function $n(e){return!!e&&"mapValue"in e}function ee(e){if(e.geoPointValue)return{geoPointValue:{...e.geoPointValue}};if(e.timestampValue&&typeof e.timestampValue=="object")return{timestampValue:{...e.timestampValue}};if(e.mapValue){let t={mapValue:{fields:{}}};return fn(e.mapValue.fields,(n,r)=>t.mapValue.fields[n]=ee(r)),t}if(e.arrayValue){let t={arrayValue:{values:[]}};for(let n=0;n<(e.arrayValue.values||[]).length;++n)t.arrayValue.values[n]=ee(e.arrayValue.values[n]);return t}return{...e}}new Set(Object.values(is));var Ge=class{constructor(t,n){this.position=t,this.inclusive=n}};var He=class{},st=class e extends He{constructor(t,n,r){super(),this.field=t,this.op=n,this.value=r}static create(t,n,r){return t.isKeyField()?n==="in"||n==="not-in"?this.createKeyFieldInFilter(t,n,r):new Xn(t,n,r):n==="array-contains"?new er(t,r):n==="in"?new nr(t,r):n==="not-in"?new rr(t,r):n==="array-contains-any"?new ir(t,r):new e(t,n,r)}static createKeyFieldInFilter(t,n,r){return n==="in"?new Zn(t,r):new tr(t,r)}matches(t){let n=t.data.field(this.field);return this.op==="!="?n!==null&&n.nullValue===void 0&&this.matchesComparison(qe(n,this.value)):n!==null&&At(this.value)===At(n)&&this.matchesComparison(qe(n,this.value))}matchesComparison(t){switch(this.op){case"<":return t<0;case"<=":return t<=0;case"==":return t===0;case"!=":return t!==0;case">":return t>0;case">=":return t>=0;default:return k(47266,{operator:this.op})}}isInequality(){return["<","<=",">",">=","!=","not-in"].indexOf(this.op)>=0}getFlattenedFilters(){return[this]}getFilters(){return[this]}},We=class e extends He{constructor(t,n){super(),this.filters=t,this.op=n,this.Dt=null}static create(t,n){return new e(t,n)}matches(t){return function(r){return r.op==="and"}(this)?this.filters.find(n=>!n.matches(t))===void 0:this.filters.find(n=>n.matches(t))!==void 0}getFlattenedFilters(){return this.Dt!==null||(this.Dt=this.filters.reduce((t,n)=>t.concat(n.getFlattenedFilters()),[])),this.Dt}getFilters(){return Object.assign([],this.filters)}};var Xn=class extends st{constructor(t,n,r){super(t,n,r),this.key=W.fromName(r.referenceValue)}matches(t){let n=W.comparator(t.key,this.key);return this.matchesComparison(n)}},Zn=class extends st{constructor(t,n){super(t,"in",n),this.keys=hs("in",n)}matches(t){return this.keys.some(n=>n.isEqual(t.key))}},tr=class extends st{constructor(t,n){super(t,"not-in",n),this.keys=hs("not-in",n)}matches(t){return!this.keys.some(n=>n.isEqual(t.key))}};function hs(e,t){return(t.arrayValue?.values||[]).map(n=>W.fromName(n.referenceValue))}var er=class extends st{constructor(t,n){super(t,"array-contains",n)}matches(t){let n=t.data.field(this.field);return fs(n)&&ce(n.arrayValue,this.value)}},nr=class extends st{constructor(t,n){super(t,"in",n)}matches(t){let n=t.data.field(this.field);return n!==null&&ce(this.value.arrayValue,n)}},rr=class extends st{constructor(t,n){super(t,"not-in",n)}matches(t){if(ce(this.value.arrayValue,{nullValue:"NULL_VALUE"}))return!1;let n=t.data.field(this.field);return n!==null&&n.nullValue===void 0&&!ce(this.value.arrayValue,n)}},ir=class extends st{constructor(t,n){super(t,"array-contains-any",n)}matches(t){let n=t.data.field(this.field);return!(!fs(n)||!n.arrayValue.values)&&n.arrayValue.values.some(r=>ce(this.value.arrayValue,r))}};var le=class{constructor(t,n="asc"){this.field=t,this.dir=n}};var G=class e{static fromTimestamp(t){return new e(t)}static min(){return new e(new B(0,0))}static max(){return new e(new B(253402300799,999999999))}constructor(t){this.timestamp=t}compareTo(t){return this.timestamp._compareTo(t.timestamp)}isEqual(t){return this.timestamp.isEqual(t.timestamp)}toMicroseconds(){return 1e6*this.timestamp.seconds+this.timestamp.nanoseconds/1e3}toString(){return"SnapshotVersion("+this.timestamp.toString()+")"}toTimestamp(){return this.timestamp}};var sr=class e{constructor(t,n){this.comparator=t,this.root=n||nt.EMPTY}insert(t,n){return new e(this.comparator,this.root.insert(t,n,this.comparator).copy(null,null,nt.BLACK,null,null))}remove(t){return new e(this.comparator,this.root.remove(t,this.comparator).copy(null,null,nt.BLACK,null,null))}get(t){let n=this.root;for(;!n.isEmpty();){let r=this.comparator(t,n.key);if(r===0)return n.value;r<0?n=n.left:r>0&&(n=n.right)}return null}indexOf(t){let n=0,r=this.root;for(;!r.isEmpty();){let i=this.comparator(t,r.key);if(i===0)return n+r.left.size;i<0?r=r.left:(n+=r.left.size+1,r=r.right)}return-1}isEmpty(){return this.root.isEmpty()}get size(){return this.root.size}minKey(){return this.root.minKey()}maxKey(){return this.root.maxKey()}inorderTraversal(t){return this.root.inorderTraversal(t)}forEach(t){this.inorderTraversal((n,r)=>(t(n,r),!1))}toString(){let t=[];return this.inorderTraversal((n,r)=>(t.push(`${n}:${r}`),!1)),`{${t.join(", ")}}`}reverseTraversal(t){return this.root.reverseTraversal(t)}getIterator(){return new Lt(this.root,null,this.comparator,!1)}getIteratorFrom(t){return new Lt(this.root,t,this.comparator,!1)}getReverseIterator(){return new Lt(this.root,null,this.comparator,!0)}getReverseIteratorFrom(t){return new Lt(this.root,t,this.comparator,!0)}},Lt=class{constructor(t,n,r,i){this.isReverse=i,this.nodeStack=[];let s=1;for(;!t.isEmpty();)if(s=n?r(t.key,n):1,n&&i&&(s*=-1),s<0)t=this.isReverse?t.left:t.right;else{if(s===0){this.nodeStack.push(t);break}this.nodeStack.push(t),t=this.isReverse?t.right:t.left}}getNext(){let t=this.nodeStack.pop(),n={key:t.key,value:t.value};if(this.isReverse)for(t=t.left;!t.isEmpty();)this.nodeStack.push(t),t=t.right;else for(t=t.right;!t.isEmpty();)this.nodeStack.push(t),t=t.left;return n}hasNext(){return this.nodeStack.length>0}peek(){if(this.nodeStack.length===0)return null;let t=this.nodeStack[this.nodeStack.length-1];return{key:t.key,value:t.value}}},nt=class e{constructor(t,n,r,i,s){this.key=t,this.value=n,this.color=r??e.RED,this.left=i??e.EMPTY,this.right=s??e.EMPTY,this.size=this.left.size+1+this.right.size}copy(t,n,r,i,s){return new e(t??this.key,n??this.value,r??this.color,i??this.left,s??this.right)}isEmpty(){return!1}inorderTraversal(t){return this.left.inorderTraversal(t)||t(this.key,this.value)||this.right.inorderTraversal(t)}reverseTraversal(t){return this.right.reverseTraversal(t)||t(this.key,this.value)||this.left.reverseTraversal(t)}min(){return this.left.isEmpty()?this:this.left.min()}minKey(){return this.min().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(t,n,r){let i=this,s=r(t,i.key);return i=s<0?i.copy(null,null,null,i.left.insert(t,n,r),null):s===0?i.copy(null,n,null,null,null):i.copy(null,null,null,null,i.right.insert(t,n,r)),i.fixUp()}removeMin(){if(this.left.isEmpty())return e.EMPTY;let t=this;return t.left.isRed()||t.left.left.isRed()||(t=t.moveRedLeft()),t=t.copy(null,null,null,t.left.removeMin(),null),t.fixUp()}remove(t,n){let r,i=this;if(n(t,i.key)<0)i.left.isEmpty()||i.left.isRed()||i.left.left.isRed()||(i=i.moveRedLeft()),i=i.copy(null,null,null,i.left.remove(t,n),null);else{if(i.left.isRed()&&(i=i.rotateRight()),i.right.isEmpty()||i.right.isRed()||i.right.left.isRed()||(i=i.moveRedRight()),n(t,i.key)===0){if(i.right.isEmpty())return e.EMPTY;r=i.right.min(),i=i.copy(r.key,r.value,null,null,i.right.removeMin())}i=i.copy(null,null,null,null,i.right.remove(t,n))}return i.fixUp()}isRed(){return this.color}fixUp(){let t=this;return t.right.isRed()&&!t.left.isRed()&&(t=t.rotateLeft()),t.left.isRed()&&t.left.left.isRed()&&(t=t.rotateRight()),t.left.isRed()&&t.right.isRed()&&(t=t.colorFlip()),t}moveRedLeft(){let t=this.colorFlip();return t.right.left.isRed()&&(t=t.copy(null,null,null,null,t.right.rotateRight()),t=t.rotateLeft(),t=t.colorFlip()),t}moveRedRight(){let t=this.colorFlip();return t.left.left.isRed()&&(t=t.rotateRight(),t=t.colorFlip()),t}rotateLeft(){let t=this.copy(null,null,e.RED,null,this.right.left);return this.right.copy(null,null,this.color,t,null)}rotateRight(){let t=this.copy(null,null,e.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,t)}colorFlip(){let t=this.left.copy(null,null,!this.left.color,null,null),n=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,t,n)}checkMaxDepth(){let t=this.check();return Math.pow(2,t)<=this.size+1}check(){if(this.isRed()&&this.left.isRed())throw k(43730,{key:this.key,value:this.value});if(this.right.isRed())throw k(14113,{key:this.key,value:this.value});let t=this.left.check();if(t!==this.right.check())throw k(27949);return t+(this.isRed()?0:1)}};nt.EMPTY=null,nt.RED=!0,nt.BLACK=!1;nt.EMPTY=new class{constructor(){this.size=0}get key(){throw k(57766)}get value(){throw k(16141)}get color(){throw k(16727)}get left(){throw k(29726)}get right(){throw k(36894)}copy(t,n,r,i,s){return this}insert(t,n,r){return new nt(t,n)}remove(t,n){return this}isEmpty(){return!0}inorderTraversal(t){return!1}reverseTraversal(t){return!1}minKey(){return null}maxKey(){return null}isRed(){return!1}checkMaxDepth(){return!0}check(){return 0}};var Ke=class e{constructor(t){this.comparator=t,this.data=new sr(this.comparator)}has(t){return this.data.get(t)!==null}first(){return this.data.minKey()}last(){return this.data.maxKey()}get size(){return this.data.size}indexOf(t){return this.data.indexOf(t)}forEach(t){this.data.inorderTraversal((n,r)=>(t(n),!1))}forEachInRange(t,n){let r=this.data.getIteratorFrom(t[0]);for(;r.hasNext();){let i=r.getNext();if(this.comparator(i.key,t[1])>=0)return;n(i.key)}}forEachWhile(t,n){let r;for(r=n!==void 0?this.data.getIteratorFrom(n):this.data.getIterator();r.hasNext();)if(!t(r.getNext().key))return}firstAfterOrEqual(t){let n=this.data.getIteratorFrom(t);return n.hasNext()?n.getNext().key:null}getIterator(){return new Qe(this.data.getIterator())}getIteratorFrom(t){return new Qe(this.data.getIteratorFrom(t))}add(t){return this.copy(this.data.remove(t).insert(t,!0))}delete(t){return this.has(t)?this.copy(this.data.remove(t)):this}isEmpty(){return this.data.isEmpty()}unionWith(t){let n=this;return n.size<t.size&&(n=t,t=this),t.forEach(r=>{n=n.add(r)}),n}isEqual(t){if(!(t instanceof e)||this.size!==t.size)return!1;let n=this.data.getIterator(),r=t.data.getIterator();for(;n.hasNext();){let i=n.getNext().key,s=r.getNext().key;if(this.comparator(i,s)!==0)return!1}return!0}toArray(){let t=[];return this.forEach(n=>{t.push(n)}),t}toString(){let t=[];return this.forEach(n=>t.push(n)),"SortedSet("+t.toString()+")"}copy(t){let n=new e(this.comparator);return n.data=t,n}},Qe=class{constructor(t){this.iter=t}getNext(){return this.iter.getNext().key}hasNext(){return this.iter.hasNext()}};var Je=class e{constructor(t){this.fields=t,t.sort(mt.comparator)}static empty(){return new e([])}unionWith(t){let n=new Ke(mt.comparator);for(let r of this.fields)n=n.add(r);for(let r of t)n=n.add(r);return new e(n.toArray())}covers(t){for(let n of this.fields)if(n.isPrefixOf(t))return!0;return!1}isEqual(t){return Qi(this.fields,t.fields,(n,r)=>n.isEqual(r))}};var et=class e{constructor(t){this.value=t}static empty(){return new e({mapValue:{}})}field(t){if(t.isEmpty())return this.value;{let n=this.value;for(let r=0;r<t.length-1;++r)if(n=(n.mapValue.fields||{})[t.get(r)],!$n(n))return null;return n=(n.mapValue.fields||{})[t.lastSegment()],n||null}}set(t,n){this.getFieldsMap(t.popLast())[t.lastSegment()]=ee(n)}setAll(t){let n=mt.emptyPath(),r={},i=[];t.forEach((o,l)=>{if(!n.isImmediateParentOf(l)){let p=this.getFieldsMap(n);this.applyChanges(p,r,i),r={},i=[],n=l.popLast()}o?r[l.lastSegment()]=ee(o):i.push(l.lastSegment())});let s=this.getFieldsMap(n);this.applyChanges(s,r,i)}delete(t){let n=this.field(t.popLast());$n(n)&&n.mapValue.fields&&delete n.mapValue.fields[t.lastSegment()]}isEqual(t){return Be(this.value,t.value)}getFieldsMap(t){let n=this.value;n.mapValue.fields||(n.mapValue={fields:{}});for(let r=0;r<t.length;++r){let i=n.mapValue.fields[t.get(r)];$n(i)&&i.mapValue.fields||(i={mapValue:{fields:{}}},n.mapValue.fields[t.get(r)]=i),n=i}return n.mapValue.fields}applyChanges(t,n,r){fn(n,(i,s)=>t[i]=s);for(let i of r)delete t[i]}clone(){return new e(ee(this.value))}};var or=class e{constructor(t,n,r,i,s,o,l){this.key=t,this.documentType=n,this.version=r,this.readTime=i,this.createTime=s,this.data=o,this.documentState=l}static newInvalidDocument(t){return new e(t,0,G.min(),G.min(),G.min(),et.empty(),0)}static newFoundDocument(t,n,r,i){return new e(t,1,n,G.min(),r,i,0)}static newNoDocument(t,n){return new e(t,2,n,G.min(),G.min(),et.empty(),0)}static newUnknownDocument(t,n){return new e(t,3,n,G.min(),G.min(),et.empty(),2)}convertToFoundDocument(t,n){return!this.createTime.isEqual(G.min())||this.documentType!==2&&this.documentType!==0||(this.createTime=t),this.version=t,this.documentType=1,this.data=n,this.documentState=0,this}convertToNoDocument(t){return this.version=t,this.documentType=2,this.data=et.empty(),this.documentState=0,this}convertToUnknownDocument(t){return this.version=t,this.documentType=3,this.data=et.empty(),this.documentState=2,this}setHasCommittedMutations(){return this.documentState=2,this}setHasLocalMutations(){return this.documentState=1,this.version=G.min(),this}setReadTime(t){return this.readTime=t,this}get hasLocalMutations(){return this.documentState===1}get hasCommittedMutations(){return this.documentState===2}get hasPendingWrites(){return this.hasLocalMutations||this.hasCommittedMutations}isValidDocument(){return this.documentType!==0}isFoundDocument(){return this.documentType===1}isNoDocument(){return this.documentType===2}isUnknownDocument(){return this.documentType===3}isEqual(t){return t instanceof e&&this.key.isEqual(t.key)&&this.version.isEqual(t.version)&&this.documentType===t.documentType&&this.documentState===t.documentState&&this.data.isEqual(t.data)}mutableCopy(){return new e(this.key,this.documentType,this.version,this.readTime,this.createTime,this.data.clone(),this.documentState)}toString(){return`Document(${this.key}, ${this.version}, ${JSON.stringify(this.data.value)}, {createTime: ${this.createTime}}), {documentType: ${this.documentType}}), {documentState: ${this.documentState}})`}};var ar=class{constructor(t,n=null,r=[],i=[],s=null,o=null,l=null){this.path=t,this.collectionGroup=n,this.orderBy=r,this.filters=i,this.limit=s,this.startAt=o,this.endAt=l,this.Nt=null}};function Ui(e,t=null,n=[],r=[],i=null,s=null,o=null){return new ar(e,t,n,r,i,s,o)}var cr=class{constructor(t,n=null,r=[],i=[],s=null,o="F",l=null,p=null){this.path=t,this.collectionGroup=n,this.explicitOrderBy=r,this.filters=i,this.limit=s,this.limitType=o,this.startAt=l,this.endAt=p,this.St=null,this.Ct=null,this.Bt=null,this.startAt,this.endAt}};function aa(e){let t=un(e);if(t.St===null){t.St=[];let n=new Set;for(let s of t.explicitOrderBy)t.St.push(s),n.add(s.field.canonicalString());let r=t.explicitOrderBy.length>0?t.explicitOrderBy[t.explicitOrderBy.length-1].dir:"asc";(function(o){let l=new Ke(mt.comparator);return o.filters.forEach(p=>{p.getFlattenedFilters().forEach(g=>{g.isInequality()&&(l=l.add(g.field))})}),l})(t).forEach(s=>{n.has(s.canonicalString())||s.isKeyField()||t.St.push(new le(s,r))}),n.has(mt.keyField().canonicalString())||t.St.push(new le(mt.keyField(),r))}return t.St}function ca(e){let t=un(e);return t.Ct||(t.Ct=ua(t,aa(e))),t.Ct}function ua(e,t){if(e.limitType==="F")return Ui(e.path,e.collectionGroup,t,e.filters,e.limit,e.startAt,e.endAt);{t=t.map(i=>{let s=i.dir==="desc"?"asc":"desc";return new le(i.field,s)});let n=e.endAt?new Ge(e.endAt.position,e.endAt.inclusive):null,r=e.startAt?new Ge(e.startAt.position,e.startAt.inclusive):null;return Ui(e.path,e.collectionGroup,t,e.filters,e.limit,n,r)}}function ds(e,t){if(e.useProto3Json){if(isNaN(t))return{doubleValue:"NaN"};if(t===1/0)return{doubleValue:"Infinity"};if(t===-1/0)return{doubleValue:"-Infinity"}}return{doubleValue:ke(t)?"-0":t}}function Se(e){return{integerValue:""+e}}function la(e,t,n){return function(i){return typeof i=="number"&&Number.isInteger(i)&&!ke(i)&&i<=Number.MAX_SAFE_INTEGER&&i>=Number.MIN_SAFE_INTEGER}(t)?Se(t):ds(e,t)}var $t=class{constructor(){this._=void 0}},ur=class extends $t{},lr=class extends $t{constructor(t){super(),this.elements=t}},fr=class extends $t{constructor(t){super(),this.elements=t}},fe=class extends $t{constructor(t,n){super(),this.serializer=t,this.Qt=n}},hr=class extends fe{},dr=class extends fe{},pr=class extends fe{};var Ye=class e{constructor(t,n){this.updateTime=t,this.exists=n}static none(){return new e}static exists(t){return new e(void 0,t)}static updateTime(t){return new e(t)}get isNone(){return this.updateTime===void 0&&this.exists===void 0}isEqual(t){return this.exists===t.exists&&(this.updateTime?!!t.updateTime&&this.updateTime.isEqual(t.updateTime):!t.updateTime)}},Ut=class{},Xe=class extends Ut{constructor(t,n,r,i=[]){super(),this.key=t,this.value=n,this.precondition=r,this.fieldTransforms=i,this.type=0}getFieldMask(){return null}},Ze=class extends Ut{constructor(t,n,r,i,s=[]){super(),this.key=t,this.data=n,this.fieldMask=r,this.precondition=i,this.fieldTransforms=s,this.type=1}getFieldMask(){return this.fieldMask}},tn=class extends Ut{constructor(t,n){super(),this.key=t,this.precondition=n,this.type=2,this.fieldTransforms=[]}getFieldMask(){return null}},en=class extends Ut{constructor(t,n){super(),this.key=t,this.precondition=n,this.type=3,this.fieldTransforms=[]}getFieldMask(){return null}};var fa={asc:"ASCENDING",desc:"DESCENDING"},ha={"<":"LESS_THAN","<=":"LESS_THAN_OR_EQUAL",">":"GREATER_THAN",">=":"GREATER_THAN_OR_EQUAL","==":"EQUAL","!=":"NOT_EQUAL","array-contains":"ARRAY_CONTAINS",in:"IN","not-in":"NOT_IN","array-contains-any":"ARRAY_CONTAINS_ANY"},da={and:"AND",or:"OR"},mr=class{constructor(t,n){this.databaseId=t,this.useProto3Json=n}};function Ne(e,t){return e.useProto3Json?`${new Date(1e3*t.seconds).toISOString().replace(/\.\d*/,"").replace("Z","")}.${("000000000"+t.nanoseconds).slice(-9)}Z`:{seconds:""+t.seconds,nanos:t.nanoseconds}}function ji(e,t){return e.useProto3Json?t.toBase64():t.toUint8Array()}function pa(e,t){return Ne(e,t.toTimestamp())}function Bi(e){return gt(!!e,49232),G.fromTimestamp(function(n){let r=vt(n);return new B(r.seconds,r.nanos)}(e))}function Sr(e,t){return gr(e,t).canonicalString()}function gr(e,t){let n=function(i){return new U(["projects",i.projectId,"databases",i.database])}(e).child("documents");return t===void 0?n:n.child(t)}function yr(e,t){return Sr(e.databaseId,t.path)}function ma(e,t){let n=function(i){let s=U.fromString(i);return gt(ms(s),10190,{key:s.toString()}),s}(t);if(n.get(1)!==e.databaseId.projectId)throw new E(y.INVALID_ARGUMENT,"Tried to deserialize key from different project: "+n.get(1)+" vs "+e.databaseId.projectId);if(n.get(3)!==e.databaseId.database)throw new E(y.INVALID_ARGUMENT,"Tried to deserialize key from different database: "+n.get(3)+" vs "+e.databaseId.database);return new W(function(i){return gt(i.length>4&&i.get(4)==="documents",29091,{key:i.toString()}),i.popFirst(5)}(n))}function qi(e,t,n){return{name:yr(e,t),fields:n.value.mapValue.fields}}function ga(e,t){let n;if(t instanceof Xe)n={update:qi(e,t.key,t.value)};else if(t instanceof tn)n={delete:yr(e,t.key)};else if(t instanceof Ze)n={update:qi(e,t.key,t.data),updateMask:Ea(t.fieldMask)};else{if(!(t instanceof en))return k(16599,{Ot:t.type});n={verify:yr(e,t.key)}}return t.fieldTransforms.length>0&&(n.updateTransforms=t.fieldTransforms.map(r=>function(s,o){let l=o.transform;if(l instanceof ur)return{fieldPath:o.field.canonicalString(),setToServerValue:"REQUEST_TIME"};if(l instanceof lr)return{fieldPath:o.field.canonicalString(),appendMissingElements:{values:l.elements}};if(l instanceof fr)return{fieldPath:o.field.canonicalString(),removeAllFromArray:{values:l.elements}};if(l instanceof hr)return{fieldPath:o.field.canonicalString(),increment:l.Qt};if(l instanceof dr)return{fieldPath:o.field.canonicalString(),minimum:l.Qt};if(l instanceof pr)return{fieldPath:o.field.canonicalString(),maximum:l.Qt};throw k(20930,{transform:o.transform})}(0,r))),t.precondition.isNone||(n.currentDocument=function(i,s){return s.updateTime!==void 0?{updateTime:pa(i,s.updateTime)}:s.exists!==void 0?{exists:s.exists}:k(27497)}(e,t.precondition)),n}function ya(e,t){let n={structuredQuery:{}},r=t.path,i;t.collectionGroup!==null?(i=r,n.structuredQuery.from=[{collectionId:t.collectionGroup,allDescendants:!0}]):(i=r.popLast(),n.structuredQuery.from=[{collectionId:r.lastSegment()}]),n.parent=function(g,_){return Sr(g.databaseId,_)}(e,i);let s=function(g){if(g.length!==0)return ps(We.create(g,"and"))}(t.filters);s&&(n.structuredQuery.where=s);let o=function(g){if(g.length!==0)return g.map(_=>function(I){return{field:Ot(I.field),direction:_a(I.dir)}}(_))}(t.orderBy);o&&(n.structuredQuery.orderBy=o);let l=function(g,_){return g.useProto3Json||Zi(_)?_:{value:_}}(e,t.limit);return l!==null&&(n.structuredQuery.limit=l),t.startAt&&(n.structuredQuery.startAt=function(g){return{before:g.inclusive,values:g.position}}(t.startAt)),t.endAt&&(n.structuredQuery.endAt=function(g){return{before:!g.inclusive,values:g.position}}(t.endAt)),{Mt:n,parent:i}}function _a(e){return fa[e]}function ba(e){return ha[e]}function wa(e){return da[e]}function Ot(e){return{fieldPath:e.canonicalString()}}function ps(e){return e instanceof st?function(n){if(n.op==="=="){if($i(n.value))return{unaryFilter:{field:Ot(n.field),op:"IS_NAN"}};if(Fi(n.value))return{unaryFilter:{field:Ot(n.field),op:"IS_NULL"}}}else if(n.op==="!="){if($i(n.value))return{unaryFilter:{field:Ot(n.field),op:"IS_NOT_NAN"}};if(Fi(n.value))return{unaryFilter:{field:Ot(n.field),op:"IS_NOT_NULL"}}}return{fieldFilter:{field:Ot(n.field),op:ba(n.op),value:n.value}}}(e):e instanceof We?function(n){let r=n.getFilters().map(i=>ps(i));return r.length===1?r[0]:{compositeFilter:{op:wa(n.op),filters:r}}}(e):k(54877,{filter:e})}function Ea(e){let t=[];return e.fields.forEach(n=>t.push(n.canonicalString())),{fieldPaths:t}}function ms(e){return e.length>=4&&e.get(0)==="projects"&&e.get(2)==="databases"}function gs(e){return!!e&&typeof e._toProto=="function"&&e._protoValueType==="ProtoValue"}function Nr(e){return new mr(e,!0)}var _r=class{},br=class extends _r{constructor(t,n,r,i){super(),this.authCredentials=t,this.appCheckCredentials=n,this.connection=r,this.serializer=i,this.qt=!1}Lt(){if(this.qt)throw new E(y.FAILED_PRECONDITION,"The client has already been terminated.")}le(t,n,r,i){return this.Lt(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then(([s,o])=>this.connection.le(t,gr(n,r),i,s,o)).catch(s=>{throw s.name==="FirebaseError"?(s.code===y.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),s):new E(y.UNKNOWN,s.toString())})}me(t,n,r,i,s){return this.Lt(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then(([o,l])=>this.connection.me(t,gr(n,r),i,o,l,s)).catch(o=>{throw o.name==="FirebaseError"?(o.code===y.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),o):new E(y.UNKNOWN,o.toString())})}terminate(){this.qt=!0,this.connection.terminate()}};async function ys(e,t){let n=un(e),r={writes:t.map(i=>ga(n.serializer,i))};await n.le("Commit",n.serializer.databaseId,U.emptyPath(),r)}async function va(e,t){let n=un(e),{Mt:r,parent:i}=ya(n.serializer,ca(t));return(await n.me("RunQuery",n.serializer.databaseId,i,{structuredQuery:r.structuredQuery})).filter(s=>!!s.document).map(s=>function(l,p,g){let _=ma(l,p.name),w=Bi(p.updateTime),I=p.createTime?Bi(p.createTime):G.min(),R=new et({mapValue:{fields:p.fields}}),M=or.newFoundDocument(_,w,I,R);return g?M.setHasCommittedMutations():M}(n.serializer,s.document,void 0))}var _s="ComponentProvider",ne=new Map;function Vr(e){if(e._terminated)throw new E(y.FAILED_PRECONDITION,"The client has already been terminated.");if(!ne.has(e)){re(_s,"Initializing Datastore");let t=function(s){return new Qn(s)}(function(s,o,l,p,g){return new zn(s,o,l,g.host,g.ssl,g.experimentalForceLongPolling,g.experimentalAutoDetectLongPolling,Xi(g.experimentalLongPollingOptions),g.useFetchStreams,g.isUsingEmulator,p,g._customHeaders,g.grpcFlowControlWindow)}(e._databaseId,e.app.options.appId||"",e._persistenceKey,e.app.options.apiKey,e._freezeSettings())),n=Nr(e._databaseId),r=function(s,o,l,p){return new br(s,o,l,p)}(e._authCredentials,e._appCheckCredentials,t,n);ne.set(e,r)}return ne.get(e)}var Aa=1048576,bs="firestore.googleapis.com",zi=!0,nn=class{constructor(t){if(t.host===void 0){if(t.ssl!==void 0)throw new E(y.INVALID_ARGUMENT,"Can't provide ssl option if host option is not set");this.host=bs,this.ssl=zi}else this.host=t.host,this.ssl=t.ssl??zi;if(this.isUsingEmulator=t.emulatorOptions!==void 0,this.credentials=t.credentials,this.ignoreUndefinedProperties=!!t.ignoreUndefinedProperties,this.localCache=t.localCache,t._customHeaders&&(this._customHeaders={...t._customHeaders}),t.cacheSizeBytes===void 0)this.cacheSizeBytes=41943040;else{if(t.cacheSizeBytes!==-1&&t.cacheSizeBytes<Aa)throw new E(y.INVALID_ARGUMENT,"cacheSizeBytes must be at least 1048576");this.cacheSizeBytes=t.cacheSizeBytes}if(function(r,i,s,o){if(i===!0&&o===!0)throw new E(y.INVALID_ARGUMENT,`${r} and ${s} cannot be used together.`)}("experimentalForceLongPolling",t.experimentalForceLongPolling,"experimentalAutoDetectLongPolling",t.experimentalAutoDetectLongPolling),this.experimentalForceLongPolling=!!t.experimentalForceLongPolling,this.experimentalForceLongPolling?this.experimentalAutoDetectLongPolling=!1:t.experimentalAutoDetectLongPolling===void 0?this.experimentalAutoDetectLongPolling=!0:this.experimentalAutoDetectLongPolling=!!t.experimentalAutoDetectLongPolling,this.experimentalLongPollingOptions=Xi(t.experimentalLongPollingOptions??{}),function(r){if(r.timeoutSeconds!==void 0){if(isNaN(r.timeoutSeconds))throw new E(y.INVALID_ARGUMENT,`invalid long polling timeout: ${r.timeoutSeconds} (must not be NaN)`);if(r.timeoutSeconds<5)throw new E(y.INVALID_ARGUMENT,`invalid long polling timeout: ${r.timeoutSeconds} (minimum allowed value is 5)`);if(r.timeoutSeconds>30)throw new E(y.INVALID_ARGUMENT,`invalid long polling timeout: ${r.timeoutSeconds} (maximum allowed value is 30)`)}}(this.experimentalLongPollingOptions),this.useFetchStreams=!!t.useFetchStreams,t.grpcFlowControlWindow!==void 0){if(typeof t.grpcFlowControlWindow!="number"||t.grpcFlowControlWindow<=0||t.grpcFlowControlWindow>2147483647||!Number.isInteger(t.grpcFlowControlWindow))throw new E(y.INVALID_ARGUMENT,"grpcFlowControlWindow must be a positive integer and cannot exceed 2147483647");this.grpcFlowControlWindow=t.grpcFlowControlWindow}}isEqual(t){return this.host===t.host&&this.ssl===t.ssl&&this.credentials===t.credentials&&this.cacheSizeBytes===t.cacheSizeBytes&&this.experimentalForceLongPolling===t.experimentalForceLongPolling&&this.experimentalAutoDetectLongPolling===t.experimentalAutoDetectLongPolling&&function(r,i){return r.timeoutSeconds===i.timeoutSeconds}(this.experimentalLongPollingOptions,t.experimentalLongPollingOptions)&&this.ignoreUndefinedProperties===t.ignoreUndefinedProperties&&this.useFetchStreams===t.useFetchStreams&&this.grpcFlowControlWindow===t.grpcFlowControlWindow&&function(r,i){if(r===i)return!0;if(!r||!i)return!1;let s=Object.keys(r),o=Object.keys(i);if(s.length!==o.length)return!1;for(let l of s)if(r[l]!==i[l])return!1;return!0}(this._customHeaders,t._customHeaders)}},Tt=class{constructor(t,n,r,i){this._authCredentials=t,this._appCheckCredentials=n,this._databaseId=r,this._app=i,this.type="firestore-lite",this._persistenceKey="(lite)",this._settings=new nn({}),this._settingsFrozen=!1,this._emulatorOptions={},this._terminateTask="notTerminated"}get app(){if(!this._app)throw new E(y.FAILED_PRECONDITION,"Firestore was not initialized using the Firebase SDK. 'app' is not available");return this._app}get _initialized(){return this._settingsFrozen}get _terminated(){return this._terminateTask!=="notTerminated"}_setSettings(t){if(this._settingsFrozen)throw new E(y.FAILED_PRECONDITION,"Firestore has already been started and its settings can no longer be changed. You can only modify settings before calling any other methods on a Firestore object.");this._settings=new nn(t),this._emulatorOptions=t.emulatorOptions||{},t.credentials!==void 0&&(this._authCredentials=function(r){if(!r)return new Un;switch(r.type){case"firstParty":return new qn(r.sessionIndex||"0",r.iamToken||null,r.authTokenFactory||null);case"provider":return r.client;default:throw new E(y.INVALID_ARGUMENT,"makeAuthCredentialsProvider failed due to invalid credential type")}}(t.credentials))}_getSettings(){return this._settings}_getEmulatorOptions(){return this._emulatorOptions}_freezeSettings(){return this._settingsFrozen=!0,this._settings}_delete(){return this._terminateTask==="notTerminated"&&(this._terminateTask=this._terminate()),this._terminateTask}async _restart(){this._terminateTask==="notTerminated"?await this._terminate():this._terminateTask="notTerminated"}toJSON(){return{app:this._app,databaseId:this._databaseId,settings:this._settings}}_terminate(){return function(n){let r=ne.get(n);r&&(re(_s,"Removing Datastore"),ne.delete(n),r.terminate())}(this),Promise.resolve()}};function Dr(e,t){let n=typeof e=="object"?e:Ei(),r=typeof e=="string"?e:t||"(default)",i=_i(n,"firestore/lite").getImmediate({identifier:r});if(!i._initialized){let s=ei("firestore");s&&ws(i,...s)}return i}function ws(e,t,n,r={}){e=ln(e,Tt);let i=wn(t),s=e._getSettings(),o={...s,emulatorOptions:e._getEmulatorOptions()},l=`${t}:${n}`;i&&si(`https://${l}`),s.host!==bs&&s.host!==l&&Hi("Host has been set in both settings() and connectFirestoreEmulator(), emulator host will be used.");let p={...s,host:l,ssl:i,emulatorOptions:r};if(!_t(p,o)&&(e._setSettings(p),r.mockUserToken)){let g,_;if(typeof r.mockUserToken=="string")g=r.mockUserToken,_=q.MOCK_USER;else{g=ni(r.mockUserToken,e._app?.options.projectId);let w=r.mockUserToken.sub||r.mockUserToken.user_id;if(!w)throw new E(y.INVALID_ARGUMENT,"mockUserToken must contain 'sub' or 'user_id' field!");_=new q(w)}e._authCredentials=new jn(new Ve(g,_))}}var he=class e{constructor(t,n,r){this.converter=n,this._query=r,this.type="query",this.firestore=t}withConverter(t){return new e(this.firestore,t,this._query)}},z=class e{constructor(t,n,r){this.converter=n,this._key=r,this.type="document",this.firestore=t}get _path(){return this._key.path}get id(){return this._key.path.lastSegment()}get path(){return this._key.path.canonicalString()}get parent(){return new ft(this.firestore,this.converter,this._key.path.popLast())}withConverter(t){return new e(this.firestore,t,this._key)}toJSON(){return{type:e._jsonSchemaVersion,referencePath:this._key.toString()}}static fromJSON(t,n,r){if(ge(n,e._jsonSchema))return new e(t,r||null,new W(U.fromString(n.referencePath)))}};z._jsonSchemaVersion="firestore/documentReference/1.0",z._jsonSchema={type:K("string",z._jsonSchemaVersion),referencePath:K("string")};var ft=class e extends he{constructor(t,n,r){super(t,n,function(s){return new cr(s)}(r)),this._path=r,this.type="collection"}get id(){return this._query.path.lastSegment()}get path(){return this._query.path.canonicalString()}get parent(){let t=this._path.popLast();return t.isEmpty()?null:new z(this.firestore,null,new W(t))}withConverter(t){return new e(this.firestore,t,this._path)}};function dn(e,t,...n){if(e=bt(e),Ji("collection","path",t),e instanceof Tt){let r=U.fromString(t,...n);return Ni(r),new ft(e,null,r)}{if(!(e instanceof z||e instanceof ft))throw new E(y.INVALID_ARGUMENT,"Expected first argument to collection() to be a CollectionReference, a DocumentReference or FirebaseFirestore");let r=e._path.child(U.fromString(t,...n));return Ni(r),new ft(e.firestore,null,r)}}function Rr(e,t,...n){if(e=bt(e),arguments.length===1&&(t=Hn.newId()),Ji("doc","path",t),e instanceof Tt){let r=U.fromString(t,...n);return Si(r),new z(e,null,new W(r))}{if(!(e instanceof z||e instanceof ft))throw new E(y.INVALID_ARGUMENT,"Expected first argument to doc() to be a CollectionReference, a DocumentReference or FirebaseFirestore");let r=e._path.child(U.fromString(t,...n));return Si(r),new z(e.firestore,e instanceof ft?e.converter:null,new W(r))}}var rt=class e{constructor(t,n=0){if(this.subtype=n,!Number.isInteger(n)||n<0||n>255)throw new E(y.INVALID_ARGUMENT,"The subtype for Bytes must be a value in the inclusive [0, 255] range.");this._byteString=t}static fromBase64String(t,n=0){try{return new e(X.fromBase64String(t),n)}catch(r){throw new E(y.INVALID_ARGUMENT,"Failed to construct data from Base64 string: "+r)}}static fromUint8Array(t,n=0){return new e(X.fromUint8Array(t),n)}toBase64(){return this._byteString.toBase64()}toUint8Array(){return this._byteString.toUint8Array()}get data(){return this.toUint8Array()}toString(){return"Bytes(base64: "+this.toBase64()+", subtype: "+this.subtype+")"}isEqual(t){return this.subtype===t.subtype&&this._byteString.isEqual(t._byteString)}toJSON(){let t={type:e._jsonSchemaVersion,bytes:this.toBase64()};return this.subtype!==0&&(t.subtype=this.subtype),t}static fromJSON(t){if(ge(t,e._jsonSchema)){let n=t.subtype??0;return e.fromBase64String(t.bytes,n)}}};rt._jsonSchemaVersion="firestore/bytes/1.0",rt._jsonSchema={type:K("string",rt._jsonSchemaVersion),bytes:K("string"),subtype:{...K("number"),optional:!0}};var de=class{constructor(...t){for(let n=0;n<t.length;++n)if(t[n].length===0)throw new E(y.INVALID_ARGUMENT,"Invalid field name at argument $(i + 1). Field names must not be empty.");this._internalPath=new mt(t)}isEqual(t){return this._internalPath.isEqual(t._internalPath)}};var jt=class{constructor(t){this.value=t}isEqual(t){return this.value===t.value}};var Bt=class{constructor(t,n){if(this.seconds=t,this.increment=n,!Number.isInteger(t)||t<0||t>4294967295)throw new Error("BsonTimestamp 'seconds' must be in the range of a 32-bit unsigned integer (0-4294967295).");if(!Number.isInteger(n)||n<0||n>4294967295)throw new Error("BsonTimestamp 'increment' must be in the range of a 32-bit unsigned integer (0-4294967295).")}isEqual(t){return this.seconds===t.seconds&&this.increment===t.increment}};var qt=class{constructor(t){this.stringValue=t,this.value=V.fromString(t)}isEqual(t){return!(!this.value.ot()||!t.value.ot())||this.value.compareTo(t.value)===0}toJSON(){return{$t:{stringValue:this.stringValue}}}};var pe=class{constructor(t){this._methodName=t}};var ht=class e{constructor(t,n){if(!isFinite(t)||t<-90||t>90)throw new E(y.INVALID_ARGUMENT,"Latitude must be a number between -90 and 90, but was: "+t);if(!isFinite(n)||n<-180||n>180)throw new E(y.INVALID_ARGUMENT,"Longitude must be a number between -180 and 180, but was: "+n);this._lat=t,this._long=n}get latitude(){return this._lat}get longitude(){return this._long}isEqual(t){return this._lat===t._lat&&this._long===t._long}_compareTo(t){return O(this._lat,t._lat)||O(this._long,t._long)}toJSON(){return{latitude:this._lat,longitude:this._long,type:e._jsonSchemaVersion}}static fromJSON(t){if(ge(t,e._jsonSchema))return new e(t.latitude,t.longitude)}};ht._jsonSchemaVersion="firestore/geoPoint/1.0",ht._jsonSchema={type:K("string",ht._jsonSchemaVersion),latitude:K("number"),longitude:K("number")};var zt=class{constructor(t){this.value=t}isEqual(t){return this.value===t.value}};var xt=class e{constructor(){this.type="MaxKey"}static instance(){return e.MAX_KEY_VALUE_INSTANCE||(e.MAX_KEY_VALUE_INSTANCE=new e),e.MAX_KEY_VALUE_INSTANCE}};xt.MAX_KEY_VALUE_INSTANCE=null;var St=class e{constructor(){this.type="MinKey"}static instance(){return e.MIN_KEY_VALUE_INSTANCE||(e.MIN_KEY_VALUE_INSTANCE=new e),e.MIN_KEY_VALUE_INSTANCE}};St.MIN_KEY_VALUE_INSTANCE=null;var Gt=class{constructor(t,n){this.pattern=t,this.options=n}isEqual(t){return this.pattern===t.pattern&&this.options===t.options}};var it=class e{constructor(t){this._values=(t||[]).map(n=>n)}toArray(){return this._values.map(t=>t)}isEqual(t){return function(r,i){if(r.length!==i.length)return!1;for(let s=0;s<r.length;++s)if(r[s]!==i[s])return!1;return!0}(this._values,t._values)}toJSON(){return{type:e._jsonSchemaVersion,vectorValues:this._values}}static fromJSON(t){if(ge(t,e._jsonSchema)){if(Array.isArray(t.vectorValues)&&t.vectorValues.every(n=>typeof n=="number"))return new e(t.vectorValues);throw new E(y.INVALID_ARGUMENT,"Expected 'vectorValues' field to be a number array")}}};it._jsonSchemaVersion="firestore/vectorValue/1.0",it._jsonSchema={type:K("string",it._jsonSchemaVersion),vectorValues:K("object")};var Ia=/^__.*__$/,wr=class{constructor(t,n,r){this.data=t,this.fieldMask=n,this.fieldTransforms=r}toMutation(t,n){return this.fieldMask!==null?new Ze(t,this.data,this.fieldMask,n,this.fieldTransforms):new Xe(t,this.data,n,this.fieldTransforms)}};function Es(e){switch(e){case 0:case 2:case 1:return!0;case 3:case 4:return!1;default:throw k(40011,{dataSource:e})}}var Er=class e{constructor(t,n,r,i,s,o){this.settings=t,this.databaseId=n,this.serializer=r,this.ignoreUndefinedProperties=i,s===void 0&&this.validatePath(),this.fieldTransforms=s||[],this.fieldMask=o||[]}get path(){return this.settings.path}get dataSource(){return this.settings.dataSource}contextWith(t){return new e({...this.settings,...t},this.databaseId,this.serializer,this.ignoreUndefinedProperties,this.fieldTransforms,this.fieldMask)}childContextForField(t){let n=this.path?.child(t),r=this.contextWith({path:n,arrayElement:!1});return r.validatePathSegment(t),r}childContextForFieldPath(t){let n=this.path?.child(t),r=this.contextWith({path:n,arrayElement:!1});return r.validatePath(),r}childContextForArray(t){return this.contextWith({path:void 0,arrayElement:!0})}createError(t){return rn(t,this.settings.methodName,this.settings.hasConverter||!1,this.path,this.settings.targetDoc)}contains(t){return this.fieldMask.find(n=>t.isPrefixOf(n))!==void 0||this.fieldTransforms.find(n=>t.isPrefixOf(n.field))!==void 0}validatePath(){if(this.path)for(let t=0;t<this.path.length;t++)this.validatePathSegment(this.path.get(t))}validatePathSegment(t){if(t.length===0)throw this.createError("Document fields must not be empty");if(Es(this.dataSource)&&Ia.test(t))throw this.createError('Document fields cannot begin and end with "__"')}},vr=class{constructor(t,n,r){this.databaseId=t,this.ignoreUndefinedProperties=n,this.serializer=r||Nr(t)}createContext(t,n,r,i=!1){return new Er({dataSource:t,methodName:n,targetDoc:r,path:mt.emptyPath(),arrayElement:!1,hasConverter:i},this.databaseId,this.serializer,this.ignoreUndefinedProperties)}};function vs(e){let t=e._freezeSettings(),n=Nr(e._databaseId);return new vr(e._databaseId,!!t.ignoreUndefinedProperties,n)}function As(e,t,n,r,i,s={}){let o=e.createContext(s.merge||s.mergeFields?2:0,t,n,i);Ns("Data must be an object, but it was:",o,r);let l=Ts(r,o),p,g;if(s.merge)p=new Je(o.fieldMask),g=o.fieldTransforms;else if(s.mergeFields){let _=[];for(let w of s.mergeFields){let I=Pr(t,w,n);if(!o.contains(I))throw new E(y.INVALID_ARGUMENT,`Field '${I}' is specified in your field mask but missing from your input data.`);Sa(_,I)||_.push(I)}p=new Je(_),g=o.fieldTransforms.filter(w=>p.covers(w.field))}else p=null,g=o.fieldTransforms;return new wr(new et(l),p,g)}function Is(e,t,n){if(Ss(e=bt(e)))return Ns("Unsupported field value:",t,e),Ts(e,t);if(e instanceof pe)return function(i,s){if(!Es(s.dataSource))throw s.createError(`${i._methodName}() can only be used with update() and set()`);if(!s.path)throw s.createError(`${i._methodName}() is not currently supported inside arrays`);let o=i._toFieldTransform(s);o&&s.fieldTransforms.push(o)}(e,t),null;if(e===void 0&&t.ignoreUndefinedProperties)return null;if(t.path&&t.fieldMask.push(t.path),e instanceof Array){if(t.settings.arrayElement&&t.dataSource!==4)throw t.createError("Nested arrays are not supported");return function(i,s){let o=[],l=0;for(let p of i){let g=Is(p,s.childContextForArray(l));g==null&&(g={nullValue:"NULL_VALUE"}),o.push(g),l++}return{arrayValue:{values:o}}}(e,t)}return function(i,s,o){if((i=bt(i))===null)return{nullValue:"NULL_VALUE"};if(typeof i=="number")return la(s.serializer,i);if(typeof i=="boolean")return{booleanValue:i};if(typeof i=="string")return{stringValue:i};if(i instanceof Date){let l=B.fromDate(i);return{timestampValue:Ne(s.serializer,l)}}if(i instanceof B){let l=new B(i.seconds,1e3*Math.floor(i.nanoseconds/1e3));return{timestampValue:Ne(s.serializer,l)}}if(xs(i)){let l=B.fromInstant(i),p=new B(l.seconds,1e3*Math.floor(l.nanoseconds/1e3));return{timestampValue:Ne(s.serializer,p)}}if(i instanceof ht)return{geoPointValue:{latitude:i.latitude,longitude:i.longitude}};if(i instanceof rt)return i.subtype===0?{bytesValue:ji(s.serializer,i._byteString)}:function(p,g){let _=g.toUint8Array(),w=new Uint8Array(_.length+1);return w[0]=g.subtype,w.set(_,1),{mapValue:{fields:{[hn]:{bytesValue:ji(p,X.fromUint8Array(w))}}}}}(s.serializer,i);if(i instanceof z){let l=s.databaseId,p=i.firestore._databaseId;if(!p.isEqual(l))throw s.createError(`Document reference is for database ${p.projectId}/${p.database} but should be for database ${l.projectId}/${l.database}`);return{referenceValue:Sr(i.firestore._databaseId||s.databaseId,i._key.path)}}if(i instanceof it)return function(p,g){let _=p instanceof it?p.toArray():p;return{mapValue:{fields:{[es]:{stringValue:ns},[Me]:{arrayValue:{values:_.map(I=>{if(typeof I!="number")throw g.createError("VectorValues must only contain numeric values.");return ds(g.serializer,I)})}}}}}}(i,s);if(i instanceof Gt)return function(p){return{mapValue:{fields:{[pt]:{mapValue:{fields:{[Fe]:{stringValue:p.pattern},[$e]:{stringValue:p.options}}}}}}}}(i);if(i instanceof jt)return function(p){return{mapValue:{fields:{[ae]:{stringValue:p.value}}}}}(i);if(i instanceof zt)return function(p){return{mapValue:{fields:{[ye]:Se(p.value)}}}}(i);if(i instanceof qt)return function(p){return{mapValue:{fields:{[Ft]:{stringValue:p.stringValue}}}}}(i);if(i instanceof Bt)return function(p){return{mapValue:{fields:{[Et]:{mapValue:{fields:{[Ue]:Se(p.seconds),[je]:Se(p.increment)}}}}}}}(i);if(i instanceof St)return function(){return{mapValue:{fields:{[rs]:{nullValue:"NULL_VALUE"}}}}}();if(i instanceof xt)return function(){return{mapValue:{fields:{[xr]:{nullValue:"NULL_VALUE"}}}}}();if(gs(i))return i._toProto(s.serializer);throw s.createError(`Unsupported field value: ${Tr(i)}`)}(e,t)}function Ts(e,t){let n={};return function(i){for(let s in i)if(Object.prototype.hasOwnProperty.call(i,s))return!1;return!0}(e)?t.path&&t.path.length>0&&t.fieldMask.push(t.path):fn(e,(r,i)=>{let s=Is(i,t.childContextForField(r));s!=null&&(n[r]=s)}),{mapValue:{fields:n}}}function xs(e){if(typeof e!="object"||e===null)return!1;if(typeof Temporal<"u"&&typeof Temporal.Instant=="function"&&e instanceof Temporal.Instant)return!0;let t=e;return t[Symbol.toStringTag]==="Temporal.Instant"&&typeof t.ht=="bigint"}function Ss(e){return!(typeof e!="object"||e===null||e instanceof Array||e instanceof Date||e instanceof B||e instanceof ht||e instanceof rt||e instanceof z||e instanceof pe||e instanceof it||e instanceof St||e instanceof xt||e instanceof zt||e instanceof qt||e instanceof Gt||e instanceof jt||e instanceof Bt||xs(e)||gs(e))}function Ns(e,t,n){if(!Ss(n)||!Yi(n)){let r=Tr(n);throw r==="an object"?t.createError(e+" a custom object"):t.createError(e+" "+r)}}function Pr(e,t,n){if((t=bt(t))instanceof de)return t._internalPath;if(typeof t=="string")return xa(e,t);throw rn("Field path arguments must be of type string or ",e,!1,void 0,n)}var Ta=new RegExp("[~\\*/\\[\\]]");function xa(e,t,n){if(t.search(Ta)>=0)throw rn(`Invalid field path (${t}). Paths must not contain '~', '*', '/', '[', or ']'`,e,!1,void 0,n);try{return new de(...t.split("."))._internalPath}catch{throw rn(`Invalid field path (${t}). Paths must not be empty, begin with '.', end with '.', or contain '..'`,e,!1,void 0,n)}}function rn(e,t,n,r,i){let s=r&&!r.isEmpty(),o=i!==void 0,l=`Function ${t}() called with invalid data`;n&&(l+=" (via `toFirestore()`)"),l+=". ";let p="";return(s||o)&&(p+=" (found",s&&(p+=` in field ${r}`),o&&(p+=` in document ${i}`),p+=")"),new E(y.INVALID_ARGUMENT,l+e+p)}function Sa(e,t){return e.some(n=>n.isEqual(t))}var sn=class{constructor(t,n,r,i,s){this._firestore=t,this._userDataWriter=n,this._key=r,this._document=i,this._converter=s}get id(){return this._key.path.lastSegment()}get ref(){return new z(this._firestore,this._converter,this._key)}exists(){return this._document!==null}data(){if(this._document){if(this._converter){let t=new me(this._firestore,this._userDataWriter,this._key,this._document,null);return this._converter.fromFirestore(t)}return this._userDataWriter.convertValue(this._document.data.value)}}_fieldsProto(){return this._document?.data.clone().value.mapValue.fields??void 0}get(t){if(this._document){let n=this._document.data.field(Pr("DocumentSnapshot.get",t));if(n!==null)return this._userDataWriter.convertValue(n)}}},me=class extends sn{data(){return super.data()}},on=class{constructor(t,n){this._docs=n,this.query=t}get docs(){return[...this._docs]}get size(){return this.docs.length}get empty(){return this.docs.length===0}forEach(t,n){this._docs.forEach(t,n)}};var Ar=class{convertValue(t,n="none"){switch(At(t)){case 0:return null;case 2:return t.booleanValue;case 3:if("mapValue"in t){if(ze(t))return this.convertToInt32Value(t.mapValue);if(It(t))return this.convertToDecimal128Value(t.mapValue)}return j(t.integerValue||t.doubleValue);case 4:return this.convertTimestamp(t.timestampValue);case 6:return this.convertServerTimestamp(t,n);case 7:return t.stringValue;case 8:return"bytesValue"in t?this.convertBytes(Le(t.bytesValue)):this.convertToBytesWithSubtype(t.mapValue);case 9:return this.convertReference(t.referenceValue);case 11:return this.convertGeoPoint(t.geoPointValue);case 13:return this.convertArray(t.arrayValue,n);case 15:return this.convertObject(t.mapValue,n);case 14:return this.convertVectorValue(t.mapValue);case 12:return this.convertToRegexValue(t.mapValue);case 10:return this.convertToBsonObjectId(t.mapValue);case 5:return this.convertToBsonTimestamp(t.mapValue);case 16:return xt.instance();case 1:return St.instance();default:throw k(62114,{value:t})}}convertObject(t,n){return this.convertObjectMap(t.fields,n)}convertObjectMap(t,n="none"){let r={};return fn(t,(i,s)=>{r[i]=this.convertValue(s,n)}),r}convertVectorValue(t){let n=t.fields?.[Me].arrayValue?.values?.map(r=>j(r.doubleValue));return new it(n)}convertToBsonObjectId(t){let n=t.fields?.[ae]?.stringValue??"";return new jt(n)}convertToBytesWithSubtype(t){let n=t.fields?.[hn],r=n?.bytesValue;if(!r)throw new Error("Received incorrect bytesValue for Bytes with subtype");let i=Le(r).toUint8Array();if(i.length===0)throw new Error("Received empty bytesValue for Bytes with subtype");let s=i[0],o=i.slice(1);return new rt(X.fromUint8Array(o),s)}convertToBsonTimestamp(t){let n=t.fields?.[Et],r=Number(n?.mapValue?.fields?.[Ue]?.integerValue),i=Number(n?.mapValue?.fields?.[je]?.integerValue);return new Bt(r,i)}convertToRegexValue(t){let n=t.fields?.[pt]?.mapValue?.fields?.[Fe]?.stringValue??"",r=t.fields?.[pt]?.mapValue?.fields?.[$e]?.stringValue??"";return new Gt(n,r)}convertToInt32Value(t){let n=Number(t.fields?.[ye]?.integerValue);return new zt(n)}convertToDecimal128Value(t){let n=t.fields?.[Ft]?.stringValue??"";return new qt(n)}convertGeoPoint(t){return new ht(j(t.latitude),j(t.longitude))}convertArray(t,n){return(t.values||[]).map(r=>this.convertValue(r,n))}convertServerTimestamp(t,n){switch(n){case"previous":let r=ts(t);return r==null?null:this.convertValue(r,n);case"estimate":return this.convertTimestamp(oe(t));default:return null}}convertTimestamp(t){let n=vt(t);return new B(n.seconds,n.nanos)}convertDocumentKey(t,n){let r=U.fromString(t);gt(ms(r),9688,{name:t});let i=new Ce(r.get(1),r.get(3)),s=new W(r.popFirst(5));return i.isEqual(n)||cn(`A document reference to ${s} refers to a different database (${i.projectId}/${i.database}), which is not supported. It will be treated as a reference in the current database (${n.projectId}/${n.database}) instead.`),s}};function Vs(e,t,n){let r;return r=e?n&&(n.merge||n.mergeFields)?e.toFirestore(t,n):e.toFirestore(t):t,r}var an=class extends Ar{constructor(t){super(),this.firestore=t}convertBytes(t){return new rt(t)}convertReference(t){let n=this.convertDocumentKey(t,this.firestore._databaseId);return new z(this.firestore,null,n)}};function Cr(e){(function(i){if(i.limitType==="L"&&i.explicitOrderBy.length===0)throw new E(y.UNIMPLEMENTED,"limitToLast() queries require specifying at least one orderBy() clause")})((e=ln(e,he))._query);let t=Vr(e.firestore),n=new an(e.firestore);return va(t,e._query).then(r=>{let i=r.map(s=>new me(e.firestore,n,s.key,s,e.converter));return e._query.limitType==="L"&&i.reverse(),new on(e,i)})}function Or(e,t,n){let r=Vs((e=ln(e,z)).converter,t,n),i=As(vs(e.firestore),"setDoc",e._key,r,e.converter!==null,n);return ys(Vr(e.firestore),[i.toMutation(e._key,Ye.none())])}var Ds="4.20.0";(function(){Gi(`${wi}_lite`),Xt(new ct("firestore/lite",(t,{instanceIdentifier:n,options:r})=>{let i=t.getProvider("app").getImmediate(),s=new Tt(new De(t.getProvider("auth-internal")),new Pe(i,t.getProvider("app-check-internal")),Ki(i,n),i);return r&&s._setSettings(r),s},"PUBLIC").setMultipleInstances(!0)),dt("firestore-lite",Ds,""),dt("firestore-lite",Ds,"esm2020")})();import{firebaseConfig as Na}from"./config.js";var Rs=Dr(kn(Na)),v=e=>document.querySelector(e),P=e=>String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),Q=e=>(+e||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}),Mr=e=>String(e).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"outros",pn=e=>(e=String(e||"").replace(/\D/g,""),e.length>=10?`(${e.slice(0,2)}) ${e.slice(2,e.length-4)}-${e.slice(-4)}`:e),H={},T={},C={};try{C=JSON.parse(localStorage.getItem("sj-pedido")||"{}")||{}}catch{C={}}var jr=()=>{try{localStorage.setItem("sj-pedido",JSON.stringify(C))}catch{}},Va={espeto:'<path d="M3 21L21 3" stroke-width="1.6"/><rect x="5.5" y="11.5" width="5" height="5" rx="1.4" transform="rotate(-45 8 14)" fill="currentColor" stroke="none"/><rect x="9.5" y="7.5" width="5" height="5" rx="1.4" transform="rotate(-45 12 10)" fill="currentColor" stroke="none" opacity=".75"/><rect x="13.5" y="3.5" width="5" height="5" rx="1.4" transform="rotate(-45 16 6)" fill="currentColor" stroke="none"/>',prato:'<circle cx="12" cy="13" r="8"/><circle cx="12" cy="13" r="4.5" opacity=".6"/><path d="M5 4v4M7 4v4M6 8v12M19 4c-1.5 1-2 3-2 5h2v11"/>',bebida:'<path d="M7 3h10l-1.5 18h-7z"/><path d="M7.6 9h8.8"/><path d="M14 3l2-2"/>',acomp:'<path d="M3 12h18a9 9 0 01-18 0z"/><path d="M8 8c0-2 2-2 2-4M12 8c0-2 2-2 2-4"/>',outro:'<path d="M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M8 9h8M8 13h8"/>'},Da=e=>(e=Mr(e),/espet|carne|churras/.test(e)?"espeto":/jantinh|prato|kit|combo|refei/.test(e)?"prato":/bebid|refri|suco|agua|cerv/.test(e)?"bebida":/acomp|porc|guarn|prepar|arroz|feij|mandioc/.test(e)?"acomp":"outro"),Ra=e=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${Va[e]}</svg>`,b={};try{b=JSON.parse(localStorage.getItem("sj-cliente")||"{}")||{}}catch{b={}}var Pa=()=>{try{let{obs:e,...t}=b;localStorage.setItem("sj-cliente",JSON.stringify(t))}catch{}};async function Ps(){let e;try{e=(await Cr(dn(Rs,"cardapio"))).docs}catch{v("#menu").innerHTML='<p class="vazio">N\xE3o deu para carregar o card\xE1pio. Verifique a internet e tente de novo.</p>';return}H={},T={},e.forEach(t=>{if(t.id==="_info")T=t.data();else{let n=t.data();n.disp&&(H[t.id]={...n,id:t.id})}});for(let t in C)H[t]||delete C[t];jr(),Cs(),gn()}var kr,mn=["domingo","segunda","ter\xE7a","quarta","quinta","sexta","s\xE1bado"],Wt=e=>{let[t,n]=e.split(":");return+n?`${+t}h${n}`:`${+t}h`},Br=()=>{let e=new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date),t=n=>e.find(r=>r.type===n)?.value;return{d:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(t("weekday")),m:+t("hour")*60+ +t("minute")}},Nt=e=>{let[t,n]=e.split(":");return+t*60+ +n};function Ca(e){if(!e)return null;let{d:t,m:n}=Br(),r=s=>(e[s]?.on?e[s].t||[]:[]).filter(o=>o.a&&o.f).map(o=>[o.a,o.f]);for(let s of r(t)){let o=Nt(s[0]),l=Nt(s[1]);if(l>o?n>=o&&n<l:n>=o)return{aberto:!0,txt:"Aberto agora \xB7 fecha \xE0s "+Wt(s[1])}}let i=(t+6)%7;for(let s of r(i)){let o=Nt(s[0]),l=Nt(s[1]);if(l<=o&&n<l)return{aberto:!0,txt:"Aberto agora \xB7 fecha \xE0s "+Wt(s[1])}}for(let s of r(t).sort())if(Nt(s[0])>n)return{aberto:!1,txt:"Fechado \xB7 abre hoje \xE0s "+Wt(s[0])};for(let s=1;s<=7;s++){let o=(t+s)%7,l=r(o).sort();if(l.length)return{aberto:!1,txt:`Fechado \xB7 abre ${s===1?"amanh\xE3":mn[o]} \xE0s ${Wt(l[0][0])}`}}return{aberto:!1,txt:"Fechado"}}function Oa(e){return[1,2,3,4,5,6,0].map(t=>{let n=e[t]?.on?(e[t].t||[]).filter(r=>r.a&&r.f).map(r=>[r.a,r.f]):[];return`<div class="hl${t===Br().d?" hj":""}"><span>${mn[t][0].toUpperCase()+mn[t].slice(1)}</span><span>${n.length?n.map(r=>Wt(r[0])+" \xE0s "+Wt(r[1])).join(" e "):"Fechado"}</span></div>`}).join("")}function Cs(){let e=T.cats||[],t=new Map;Object.values(H).sort((x,A)=>x.nome.localeCompare(A.nome,"pt-BR")).forEach(x=>{let A=x.cat||"Outros";t.has(A)||t.set(A,[]),t.get(A).push(x)});let n=[...t.keys()].sort((x,A)=>{let Y=e.indexOf(x),Z=e.indexOf(A);return(Y<0?999:Y)-(Z<0?999:Z)||x.localeCompare(A,"pt-BR")}),r=Vt(),i=r.bloq,s=r.st,o=!r.agora,l=v("#pStatus");l.classList.toggle("off",i||o),l.querySelector("span").textContent=T.aberto===!1?"Fechado no momento":s?s.txt:"Aberto para pedidos",v("#pTipo span").textContent="S\xF3 retirada";let p=v("#pHor");p.hidden=!!T.horas||!T.horario,p.querySelector("span").textContent=T.horario||"";let g=v("#aviso"),_=s&&!s.aberto?s.txt.replace("Fechado \xB7 ","A loja "):"",w=T.aberto===!1?"Estamos fechados no momento. D\xE1 para ver o card\xE1pio, e os pedidos voltam em breve.":i?`Estamos fechados agora. ${_?_+". ":""}Os pedidos ficam dispon\xEDveis no hor\xE1rio de funcionamento.`:o?`Estamos fechados agora. ${_?_+". ":""}Voc\xEA j\xE1 pode fazer seu pedido agendando a retirada.`:T.aviso||"";g.hidden=!w,g.classList.toggle("off",i||o),g.firstElementChild.textContent=w,v("#tabs").innerHTML=n.map((x,A)=>`<a href="#c-${Mr(x)}"${A?"":' class="on"'}>${P(x)}</a>`).join(""),v("#menu").innerHTML=n.length?n.map(x=>`<section id="c-${Mr(x)}"><h2>${P(x)}</h2><div class="list">${t.get(x).map(A=>`<article class="item">${A.foto?`<img class="ico foto" src="${A.foto}" alt="${P(A.nome)}" loading="lazy">`:`<span class="ico">${Ra(Da(x))}</span>`}<div class="info"><h3>${P(A.nome)}</h3>${A.desc||A.porcao?`<p>${P([A.desc,A.porcao].filter(Boolean).join(" \xB7 "))}</p>`:""}<span class="preco">${Q(A.preco)}</span></div>${i?"":`<div class="qty" data-id="${P(A.id)}"><button class="m" type="button" aria-label="Tirar ${P(A.nome)}">\u2212</button><b>0</b><button class="a" type="button" aria-label="Adicionar ${P(A.nome)}">+</button></div>`}</article>`).join("")}</div></section>`).join(""):'<p class="vazio">O card\xE1pio est\xE1 sendo preparado. Volte daqui a pouco!</p>';let I=T.whats?pn(T.whats):"";v("#fEnd").textContent=T.end||"Em breve";let R=v("#fMaps");R.hidden=!T.maps,T.maps&&(R.href=T.maps),T.horas?v("#fHor").innerHTML=`<div class="hrs">${Oa(T.horas)}</div>`:v("#fHor").textContent=T.horario||"Em breve",v("#fWa").innerHTML=I?`<a href="https://wa.me/55${P(T.whats)}" target="_blank" rel="noopener">${P(I)}</a>`:"Em breve";let M=[...document.querySelectorAll("#tabs a")];kr?.disconnect(),kr=new IntersectionObserver(x=>{x.forEach(A=>{A.isIntersecting&&M.forEach(Y=>{let Z=Y.getAttribute("href")==="#"+A.target.id;Y.classList.toggle("on",Z),Z&&Y.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})})})},{rootMargin:"-30% 0px -60% 0px"}),document.querySelectorAll("#menu section").forEach(x=>kr.observe(x))}function gn(){let e=0,t=0;document.querySelectorAll(".qty").forEach(r=>{let i=C[r.dataset.id]||0;r.querySelector("b").textContent=i,r.classList.toggle("has",i>0)});let n=Object.keys(C).filter(r=>C[r]>0&&H[r]);n.forEach(r=>{e+=C[r],t+=C[r]*H[r].preco}),v("#bq").textContent=e,v("#bt").textContent=Q(t),v("#bar").classList.toggle("show",e>0&&!Vt().bloq),Kt.classList.contains("show")&&$r===1&&Hr(),!n.length&&Kt.classList.contains("show")&&$r===1&&Dt(),!n.length&&v("#sheet").classList.contains("show")&&Dt()}var qr=()=>Object.keys(C).filter(e=>C[e]>0&&H[e]),Os=()=>qr().reduce((e,t)=>e+C[t]*H[t].preco,0);var Lr=()=>!1,zr=[["debito","Cart\xE3o de d\xE9bito",/d[eé]bito/i],["credito","Cart\xE3o de cr\xE9dito",/cr[eé]dito/i],["dinheiro","Dinheiro",/dinheiro/i],["pix","Pix",/pix/i]],ka=["Visa","Mastercard","Elo","Hipercard","American Express","Outra"],La=e=>{let t=zr.find(i=>i[0]===e);if(!t)return"";let n=(T.pgs||[]).filter(i=>t[2].test(i.nome)&&!/food|app|parcel/i.test(i.nome)),r=i=>(i.band&&i.band===b.band?4:0)+(i.band?0:2)+(/cart[aã]o|^d[eé]bito|^cr[eé]dito|^dinheiro|^pix/i.test(i.nome)?1:0);return n.sort((i,s)=>r(s)-r(i))[0]?.id||""},Ma=()=>{let e=zr.find(t=>t[0]===b.pgk);return e?e[1]+(/debito|credito/.test(b.pgk)&&b.band?" \u2013 "+b.band:""):""},ks=()=>(T.ens||[]).find(e=>/retir|balc|busca/i.test(e.nome)),Fr=e=>e.replace(":","h"),Ls=e=>{let t=e.split(" ");return t.length>1?t[0]+" \xE0s "+Fr(t[1]):"hoje \xE0s "+Fr(e)},Fa=()=>({on:!0,int:15,ant:30,fim:15,dias:0,...T.ag||{}}),$a=e=>{let t=new Date(Date.now()+e*864e5);return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(t)},Ua=e=>String(Math.floor(e/60)).padStart(2,"0")+":"+String(e%60).padStart(2,"0");function Gr(){let e=T.horas,t=Fa();if(!t.on||T.aberto===!1)return[];let{d:n,m:r}=Br(),i=[],s=Math.max(5,+t.int||15);for(let l=0;l<=(+t.dias||0);l++){let p=(n+l)%7;(e?e[p]?.on?(e[p].t||[]).filter(_=>_.a&&_.f):[]:l?[]:[{a:"00:00",f:"23:59"}]).forEach(_=>{let w=Nt(_.a),I=Nt(_.f);I<=w&&(I+=1440);for(let R=w;R<=I-(+t.fim||0);R+=s){if(l===0&&R<r+(+t.ant||0))continue;let M=l+Math.floor(R/1440),x=R%1440;i.push({k:M,ord:l*1440+R,dt:$a(M),h:Ua(x)})}})}let o=new Set;return i.sort((l,p)=>l.ord-p.ord).filter(l=>{let p=l.dt+" "+l.h;return o.has(p)?!1:(o.add(p),!0)}).map(l=>({...l,v:l.k===0?l.h:l.dt.slice(8,10)+"/"+l.dt.slice(5,7)+" "+l.h,dia:l.k===0?"Hoje":l.k===1?"Amanh\xE3":mn[(n+l.k)%7]+", "+l.dt.slice(8,10)+"/"+l.dt.slice(5,7)}))}var Vt=()=>{let e=T.aberto===!1,t=Ca(T.horas),n=!e&&(!t||t.aberto),r=!e&&Gr().length>0;return{fechado:e,st:t,agora:n,agenda:r,bloq:!n&&!r}};var Kt=v("#sheet"),ot=v("#msg"),$r=1,yn=e=>{$r=e,document.querySelectorAll("#steps span").forEach(t=>{let n=+t.dataset.s;t.classList.toggle("on",n===e),t.classList.toggle("ok",n<e)}),v("#steps").hidden=e>3,ot.textContent=""};function Hr(){yn(1),v("#st").textContent="Seu carrinho";let e=qr(),t=Os();v("#corpo").innerHTML=e.length?e.map(n=>`<div class="ln"><div><span class="nm">${P(H[n].nome)}</span><small>${Q(H[n].preco)} cada \xB7 ${Q(C[n]*H[n].preco)}</small></div><div class="qty has" data-id="${P(n)}"><button class="m" type="button" aria-label="Tirar">\u2212</button><b>${C[n]}</b><button class="a" type="button" aria-label="Adicionar">+</button></div></div>`).join("")+`<div class="tot"><span>Subtotal</span><span>${Q(t)}</span></div><div class="acts"><button class="wa" type="button" id="p1go" style="background:var(--vinho);box-shadow:0 8px 20px rgba(90,13,16,.25)">Continuar</button><button class="lk" type="button" id="p1add">+ Adicionar mais itens</button></div>`:'<p class="vazio" style="padding:20px 0">Seu carrinho est\xE1 vazio.</p>',v("#p1go")&&(v("#p1go").onclick=Ur),v("#p1add")&&(v("#p1add").onclick=Dt)}function Ur(){yn(2),v("#st").textContent="Seus dados";let e=T.ens||[],t=T.pgs||[];!b.ent&&e.length===1&&(b.ent=e[0].id),v("#corpo").innerHTML=`<label>Seu nome *<input id="fNome" autocomplete="name" value="${P(b.nome||"")}" placeholder="Como te chamamos na retirada"></label>
  <label>WhatsApp *<input id="fTel" type="tel" inputmode="tel" autocomplete="tel" value="${P(b.tel?pn(b.tel):"")}" placeholder="(62) 99999-9999"></label>
  <label>Forma de pagamento (na retirada) *</label><div class="opts">${zr.map(([r,i])=>`<label class="opt"><input type="radio" name="pgk" value="${r}" ${b.pgk===r?"checked":""}>${i}</label>`).join("")}</div>
  <div id="bandBox" ${/debito|credito/.test(b.pgk||"")?"":"hidden"}><label>Bandeira do cart\xE3o *<select id="fBand"><option value="">Selecione a bandeira</option>${ka.map(r=>`<option ${b.band===r?"selected":""}>${r}</option>`).join("")}</select></label></div>
  ${(()=>{let r=Vt();return r.agora||(b.ret="hora"),r.agenda?`<div class="opts" style="margin-top:16px"><label class="opt"><input type="checkbox" id="fAg" ${b.ret==="hora"?"checked":""} ${r.agora?"":"disabled"}><span class="tx">Agendar retirada<small>${r.agora?"Se n\xE3o marcar, preparamos seu pedido assim que ele chegar.":"Estamos fechados agora: escolha o hor\xE1rio da retirada."}</small></span></label></div>`:""})()}
  <div id="horaBox" ${b.ret==="hora"&&Vt().agenda?"":"hidden"}>${(()=>{let r=Gr();return r.length?`<label>Hor\xE1rio da retirada *<select id="fHora"><option value="">Selecione o hor\xE1rio</option>${[...new Set(r.map(s=>s.dia))].map(s=>`<optgroup label="${s}">${r.filter(o=>o.dia===s).map(o=>`<option value="${o.v}" ${b.hora===o.v?"selected":""}>${s==="Hoje"?"Hoje":s.split(",")[0]}, ${Fr(o.h)}</option>`).join("")}</optgroup>`).join("")}</select></label>`:""})()}</div>
  <label>Observa\xE7\xE3o (opcional)<textarea id="fObs" placeholder="Ex.: sem vinagrete, espeto bem passado">${P(b.obs||"")}</textarea></label>
  <div class="acts"><button class="wa" type="button" id="p2go" style="background:var(--vinho);box-shadow:0 8px 20px rgba(90,13,16,.25)">Revisar pedido</button><button class="lk" type="button" id="p2back">\u2190 Voltar ao carrinho</button></div>`;let n=v("#corpo");n.querySelector("#fTel").addEventListener("input",r=>{r.target.value=pn(r.target.value)}),n.addEventListener("input",r=>r.target.classList.remove("err")),n.addEventListener("change",r=>{r.target.name==="pgk"&&(v("#bandBox").hidden=!/debito|credito/.test(r.target.value)),r.target.id==="fAg"&&(v("#horaBox").hidden=!r.target.checked)}),v("#p2back").onclick=Hr,v("#p2go").onclick=()=>{let r=s=>n.querySelector(s);if(n.querySelectorAll(".err").forEach(s=>s.classList.remove("err")),b.nome=r("#fNome").value.trim(),b.tel=r("#fTel").value.replace(/\D/g,""),b.ent=ks()?.id||"",b.pgk=n.querySelector("[name=pgk]:checked")?.value||"",b.band=/debito|credito/.test(b.pgk)&&r("#fBand")?.value||"",b.pg=La(b.pgk),b.ret=r("#fAg")?.checked||!Vt().agora?"hora":"agora",b.hora=b.ret==="hora"&&r("#fHora")?.value||"",b.end="",b.loc="",b.obs=r("#fObs").value.trim(),Pa(),Vt().bloq){ot.style.color="#b3261e",ot.textContent="Estamos fechados agora e n\xE3o d\xE1 para fazer pedidos. Tente no hor\xE1rio de funcionamento.";return}let i=[];if(b.nome||i.push(["#fNome","seu nome"]),b.tel.length<10&&i.push(["#fTel","um WhatsApp v\xE1lido com DDD"]),b.pgk||i.push([null,"a forma de pagamento"]),/debito|credito/.test(b.pgk)&&!b.band&&i.push(["#fBand","a bandeira do cart\xE3o"]),b.ret==="hora"&&!b.hora&&i.push([r("#fHora")?"#fHora":null,"o hor\xE1rio da retirada"]),i.length){i.forEach(([o])=>o&&o!==".opts"&&r(o)?.classList.add("err")),ot.style.color="#b3261e",ot.textContent="Falta preencher: "+i.map(o=>o[1]).join(", ")+".";let s=i[0][0];s&&s!==".opts"&&r(s)?.focus();return}ot.style.color="",ja()}}function ja(){yn(3),v("#st").textContent="Confirme seu pedido";let e=qr(),t=Os(),n=0,r=null,i={nome:Ma()};v("#corpo").innerHTML=`<div class="rv">${e.map(s=>`<div class="r"><span>${C[s]}\xD7 ${P(H[s].nome)}</span><b>${Q(C[s]*H[s].preco)}</b></div>`).join("")}${n?`<div class="r"><span>Taxa de entrega</span><b>${Q(n)}</b></div>`:""}<div class="r" style="font-size:18px"><span style="color:var(--ink);font-weight:700">Total</span><b>${Q(t+n)}</b></div></div>
  <div class="rv"><div class="r"><span>Nome</span><b>${P(b.nome)}</b></div><div class="r"><span>WhatsApp</span><b>${P(pn(b.tel))}</b></div>${Lr()?`<div class="r"><span>Endere\xE7o</span><b>${P(b.end)}${b.loc?" \xB7 com localiza\xE7\xE3o":""}</b></div>`:""}<div class="r"><span>Pagamento</span><b>${P(i.nome)}</b></div><div class="r"><span>Retirada</span><b>${b.ret==="hora"?"Agendada: "+P(Ls(b.hora)):"Assim que ficar pronto"}</b></div>${b.obs?`<div class="r"><span>Obs.</span><b>${P(b.obs)}</b></div>`:""}</div>
  <div class="acts"><button class="wa" type="button" id="p3go" style="background:var(--ok)">Fazer pedido \xB7 ${Q(t+n)}</button><button class="lk" type="button" id="p3back">\u2190 Alterar dados</button></div><p class="note">O pagamento \xE9 feito na retirada${b.pgk==="pix"&&T.pix?" (ou adiantado pelo Pix: a chave aparece depois)":""}.</p>`,v("#p3back").onclick=Ur,v("#p3go").onclick=async()=>{let s=Vt();if(s.bloq||b.ret!=="hora"&&!s.agora||b.ret==="hora"&&!Gr().some(g=>g.v===b.hora)){ot.style.color="#b3261e",ot.textContent=s.bloq?"Estamos fechados agora e n\xE3o d\xE1 para fazer pedidos.":"Esse hor\xE1rio n\xE3o est\xE1 mais dispon\xEDvel. Escolha outro.",s.bloq||Ur();return}let o=v("#p3go");o.disabled=!0,o.textContent="Enviando\u2026";let l=Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*32)]).join(""),p={nome:b.nome.slice(0,80),tel:b.tel.slice(0,20),itens:e.map(g=>({r:g,nome:H[g].nome,q:C[g],p:H[g].preco})),sub:t,taxa:n,total:t+n,entrega:b.ent||"",entregaNome:ks()?.nome||"Retirada",pagamento:b.pg||"",pagamentoNome:i.nome,retirada:b.ret==="hora"?b.hora:"agora",end:Lr()?b.end.slice(0,300):"",loc:Lr()?(b.loc||"").slice(0,200):"",obs:(b.obs||"").slice(0,500),status:"novo",t:Date.now(),cod:l};try{await Or(Rr(dn(Rs,"encomendas")),p),qa(p,i)}catch(g){console.error(g),o.disabled=!1,o.textContent="Tentar de novo",ot.style.color="#b3261e",ot.textContent="N\xE3o deu para enviar. Verifique a internet e tente de novo."}}}var Ba=e=>`*Pedido online #${e.cod} \u2013 Santa Jantinha*
Nome: ${e.nome}

${e.itens.map(t=>`\u2022 ${t.q}x ${t.nome} \u2013 ${Q(t.q*t.p)}`).join(`
`)}${e.taxa?`
Taxa de entrega: ${Q(e.taxa)}`:""}
*Total: ${Q(e.total)}*
${e.entregaNome?"Recebe: "+e.entregaNome+`
`:""}${e.end?"Endere\xE7o: "+e.end+`
`:""}${e.loc?"Localiza\xE7\xE3o: "+e.loc+`
`:""}${e.pagamentoNome?"Pagamento: "+e.pagamentoNome+`
`:""}Retirada: ${e.retirada==="agora"?"assim que ficar pronto":"agendada para "+Ls(e.retirada)}${e.obs?`
Obs.: `+e.obs:""}`;function qa(e,t){yn(4),v("#st").textContent="Pedido enviado!",C={},jr(),gn(),v("#corpo").innerHTML=`<div class="ok-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div><p class="cen" style="margin:0">N\xFAmero do seu pedido</p><div class="cod">#${P(e.cod)}</div><p class="cen">Recebemos seu pedido de <b>${Q(e.total)}</b>. A loja j\xE1 foi avisada e confirma pelo WhatsApp.</p>
  ${b.pgk==="pix"&&T.pix?`<div class="pix"><div><small style="color:var(--soft)">Chave Pix</small><br><b id="pixK">${P(T.pix)}</b></div><button type="button" id="cpPix">Copiar</button></div>`:""}
  <div class="acts">${T.whats?'<button class="wa" type="button" id="sWa"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2z"/></svg>Avisar a loja no WhatsApp</button>':""}<button class="cp" type="button" id="sFim">Voltar ao card\xE1pio</button></div>`,v("#sFim").onclick=Dt,v("#sWa")&&(v("#sWa").onclick=()=>{location.href=`https://wa.me/55${T.whats}?text=${encodeURIComponent(Ba(e))}`}),v("#cpPix")&&(v("#cpPix").onclick=async()=>{try{await navigator.clipboard.writeText(T.pix),v("#cpPix").textContent="Copiada!"}catch{}})}var za=(e,t)=>{C[e]=Math.max(0,(C[e]||0)+t),C[e]||delete C[e],jr(),gn();try{navigator.vibrate?.(8)}catch{}};document.addEventListener("click",e=>{let t=e.target.closest(".qty button");t&&za(t.parentElement.dataset.id,t.classList.contains("a")?1:-1)});var Dt=()=>{Kt.classList.remove("show"),document.body.style.overflow=""};v("#open").onclick=()=>{Hr(),Kt.classList.add("show"),document.body.style.overflow="hidden"};v("#close").onclick=Dt;Kt.addEventListener("click",e=>{e.target===Kt&&Dt()});document.addEventListener("keydown",e=>{e.key==="Escape"&&Dt()});Ps();addEventListener("visibilitychange",()=>{document.hidden||Ps()});setInterval(()=>{T.horas&&(Cs(),gn())},6e4);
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
