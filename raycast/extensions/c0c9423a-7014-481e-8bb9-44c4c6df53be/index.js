"use strict";var me=Object.defineProperty;var Bn=Object.getOwnPropertyDescriptor;var Kn=Object.getOwnPropertyNames;var Gn=Object.prototype.hasOwnProperty;var Un=(e,t)=>{for(var n in t)me(e,n,{get:t[n],enumerable:!0})},Hn=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Kn(t))!Gn.call(e,i)&&i!==n&&me(e,i,{get:()=>t[i],enumerable:!(r=Bn(t,i))||r.enumerable});return e};var Vn=e=>Hn(me({},"__esModule",{value:!0}),e);var ms={};Un(ms,{default:()=>Pn});module.exports=Vn(ms);var o=require("@raycast/api"),yn=require("os"),y=require("react");var L=require("react"),qn=()=>{};function jn(e,t){let n=(0,L.useRef)(qn);(0,L.useEffect)(()=>{n.current=e},[e]),(0,L.useEffect)(()=>{if(t===null||(n.current(),!(t>0)))return;let i=Math.max(t,1e3),a=setInterval(()=>n.current(),i);return()=>clearInterval(a)},[t])}var Ze=jn;var zn=["B","kB","MB","GB","TB","PB","EB","ZB","YB"],Jn=["B","KiB","MiB","GiB","TiB","PiB","EiB","ZiB","YiB"],Xn=["b","kbit","Mbit","Gbit","Tbit","Pbit","Ebit","Zbit","Ybit"],Yn=["b","kibit","Mibit","Gibit","Tibit","Pibit","Eibit","Zibit","Yibit"],Qe=(e,t,n)=>{let r=e;return typeof t=="string"||Array.isArray(t)?r=e.toLocaleString(t,n):(t===!0||n!==void 0)&&(r=e.toLocaleString(void 0,n)),r},tt=e=>{if(typeof e=="number")return Math.log10(e);let t=e.toString(10);return t.length+Math.log10(`0.${t.slice(0,15)}`)},Zn=e=>typeof e=="number"?Math.log(e):tt(e)*Math.log(10),Qn=(e,t)=>{if(typeof e=="number")return e/t;let n=e/BigInt(t),r=e%BigInt(t);return Number(n)+Number(r)/t},et=(e,t)=>{if(t===void 0)return e;if(typeof t!="number"||!Number.isSafeInteger(t)||t<0)throw new TypeError(`Expected fixedWidth to be a non-negative integer, got ${typeof t}: ${t}`);return t===0?e:e.length<t?e.padStart(t," "):e},er=e=>{let{minimumFractionDigits:t,maximumFractionDigits:n}=e;if(!(t===void 0&&n===void 0))return{...t!==void 0&&{minimumFractionDigits:t},...n!==void 0&&{maximumFractionDigits:n},roundingMode:"trunc"}};function ee(e,t){if(typeof e!="bigint"&&!Number.isFinite(e))throw new TypeError(`Expected a finite number, got ${typeof e}: ${e}`);t={bits:!1,binary:!1,space:!0,nonBreakingSpace:!1,...t};let n=t.bits?t.binary?Yn:Xn:t.binary?Jn:zn,r=t.space?t.nonBreakingSpace?"\xA0":" ":"",i=typeof e=="number"?e===0:e===0n;if(t.signed&&i){let P=` 0${r}${n[0]}`;return et(P,t.fixedWidth)}let a=e<0,l=a?"-":t.signed?"+":"";a&&(e=-e);let S=er(t),p;if(e<1){let P=Qe(e,t.locale,S);p=l+P+r+n[0]}else{let P=Math.min(Math.floor(t.binary?Zn(e)/Math.log(1024):tt(e)/3),n.length-1);if(e=Qn(e,(t.binary?1024:1e3)**P),!S){let se=Math.max(3,Math.floor(e).toString().length);e=e.toPrecision(se)}let E=Qe(Number(e),t.locale,S),I=n[P];p=l+E+r+I}return et(p,t.fixedWidth)}function fe(e){return Number.isFinite(e)?`${e.toFixed(1)}%`:"0%"}function nt(e){return!Number.isFinite(e)||e<=0?"0B":ee(e*1024,{binary:!0,space:!1})}function rt(e){return!Number.isFinite(e)||e<=0?"0B":ee(e*1024,{binary:!0,maximumFractionDigits:2})}function st(e){if(!Number.isFinite(e)||e<0)return"0m";let t=Math.floor(e/60),n=Math.floor(t/1440),r=Math.floor(t%1440/60),i=t%60;return n>0?`${n}d ${r}h`:r>0?`${r}h ${i}m`:`${i}m`}var it=process.platform,N=it==="darwin",w=it==="win32",tr={LC_ALL:"en_US.UTF-8"};function nr(e){return Buffer.from(e,"utf16le").toString("base64")}function ge(e){return`'${e.replace(/'/g,"'\\''")}'`}function at(){return{executable:"ps",args:["-eo","pid,ppid,pcpu,rss,comm"],env:tr}}function ct(e,t=!1){return w?t?`taskkill /F /PID ${e}`:`taskkill /PID ${e}`:t?`zsh -c 'sudo kill -9 ${e}'`:`kill -9 ${e}`}function lt(e,t=!1){if(w)return t?`taskkill /F /T /PID ${e}`:`taskkill /T /PID ${e}`;let i=`
kill_tree() {
  local target_pid="$1"
  local child_pid
  for child_pid in $(pgrep -P "$target_pid"); do
    kill_tree "$child_pid"
  done
  ${t?"sudo kill":"kill"} ${t?"-9":"-TERM"} "$target_pid" 2>/dev/null || true
}
kill_tree ${e}
`;return`zsh -c ${ge(i)}`}function dt(e,t=!1){let n=e.replace(/'/g,"'\\''");return t?`PROC_NAME='${n}' zsh -c 'sudo killall "$PROC_NAME"'`:`killall '${n}'`}function ot(e,t){return e.match(new RegExp(`(.+\\${t})(?:\\/.*)?$`))?.[1]??null}function W(e){let t=e.path.trim();return!t||t==="-"?null:N?e.type==="app"||e.type==="aggregatedApp"?ot(t,".app")??t:e.type==="prefPane"?ot(t,".prefPane")??t:t.startsWith("/")?t:null:w?t:null}function _(e){return W(e)!==null}function ut(e){let t=W(e);return t&&N?e.type==="app"||e.type==="aggregatedApp"||e.type==="prefPane"?`open ${ge(t)}`:`nohup ${ge(t)} >/dev/null 2>&1 &`:null}function pt(e){if(w){let t=`
$process = Get-Process -Id ${e} -ErrorAction SilentlyContinue
if ($null -eq $process) { exit 1 }
exit 0
`;return`powershell -NoLogo -NoProfile -EncodedCommand ${nr(t)}`}return N?`ps -p ${e} >/dev/null 2>&1`:`kill -0 ${e}`}function mt(e){let t=e.trim();if(!t)return null;let n=t.match(/(\d+)\s+(\d+)\s+(\d+[.|,]\d+)\s+(\d+)\s+(.*)/);if(!n)return null;let[,r,i,a,l,S]=n;return{id:parseInt(r),pid:parseInt(i),cpu:parseFloat(a),mem:parseInt(l),path:S,processName:S.match(/[^/]*$/)?.[0]??""}}function ft(e){return e.replace(/^\\\\\?\\UNC\\/i,"\\\\").replace(/^\\\\\?\\(?=[A-Za-z]:\\)/,"")}function he(e){if(N)return e.includes(".prefPane")?"prefPane":e.includes(".app/")?"app":"binary";if(w){let t=e.toLowerCase();return t.endsWith(".exe")&&(t.includes("program files")||t.includes("applications"))?"app":"binary"}return"binary"}function Se(e,t){return N?e.match(/(?<=\/)[^/]+(?=\.app\/)/)?.[0]:w?t.replace(/\.exe$/i,""):t}function gt(e){return N?e.type==="prefPane"?{fileIcon:e.path?.replace(/(.+\.prefPane)(.+)/,"$1")??""}:e.type==="app"||e.type==="aggregatedApp"?{fileIcon:e.path?.replace(/(.+\.app)(.+)/,"$1")??""}:"/System/Library/CoreServices/CoreTypes.bundle/Contents/Resources/ExecutableBinaryIcon.icns":w?e.type==="app"||e.type==="aggregatedApp"?{fileIcon:e.path}:"\u{1F5A5}\uFE0F":"\u2699\uFE0F"}function te(e,t){let n=e==="restart"?"Restart":"Kill",r=e==="restart"?"The process could not be restarted. It may have already exited or require elevated privileges.":"The process could not be terminated. It may have already exited or require elevated privileges.";return N&&t?{title:`Failed to Force ${n} Process`,message:"Please ensure that touch ID/password prompt is enabled for sudo",helpUrl:"https://dev.to/siddhantkcode/enable-touch-id-authentication-for-sudo-on-macos-sonoma-14x-4d28"}:w&&t?{title:`Failed to Force ${n} Process`,message:"Administrative privileges may be required. Try running as administrator."}:{title:`Failed to ${n} Process`,message:r}}function rr(e){return e.match(/^(.+?\.app)(?:\/|$)/)?.[1]}function sr(e){let t=new Map(e.map(n=>[n.id,n]));return n=>{if(!n.path)return;let r=n.path.toLowerCase(),i=new Set([n.id]),a=n;for(;;){let l=t.get(a.pid);if(!l||i.has(l.id)||l.path.toLowerCase()!==r)return`${r}#${a.id}`;i.add(l.id),a=l}}}function or(e){let t=sr(e);return n=>rr(n.path)??(w?t(n):void 0)}function ir(e,t){return w?t[0].processName:e.match(/([^/]+)\.app$/)?.[1]??e}function ar(e,t){let n=new Set(e.map(i=>i.id)),r=e.find(i=>!n.has(i.pid));return w?r??e[0]:e.find(i=>i.processName===t)??r??e[0]}function cr(e,t){let n=ir(e,t),r=ar(t,n),i=t.filter(a=>a.id!==r.id);return{...r,cpu:t.reduce((a,l)=>a+l.cpu,0),mem:t.reduce((a,l)=>a+l.mem,0),type:"aggregatedApp",path:r.path||e,processName:r.processName||n,appName:n,childProcessCount:i.length,childProcessIds:i.map(a=>a.id),isNotResponding:t.some(a=>a.isNotResponding)||void 0,gpu:t.some(a=>a.gpu!==void 0)?Math.min(100,t.reduce((a,l)=>a+(l.gpu??0),0)):void 0}}function ht(e){let t=new Map,n=[],r=or(e);for(let i of e){let a=r(i);if(!a){n.push(i);continue}let l=t.get(a);l?l.push(i):t.set(a,[i])}return t.forEach((i,a)=>{n.push(i.length>1?cr(a,i):i[0])}),n}var St=10,lr=["Automatic","Delayed","Manual","Disabled","Other"],dr=/^[0-9a-f]{64}$/;function F(e,t){return e.toLowerCase()===t.toLowerCase()}function $t(e){if(!e)return[];let t;try{t=JSON.parse(e)}catch{return[]}if(!Array.isArray(t))return[];let n=[];for(let r of t){if(!r||typeof r.name!="string"||r.name==="")continue;let i=r.name;n.some(a=>F(a.name,i))||n.push({name:i,displayName:typeof r.displayName=="string"&&r.displayName?r.displayName:i,restoreTo:lr.includes(r.restoreTo)?r.restoreTo:"Manual",...typeof r.pathHash=="string"&&dr.test(r.pathHash)?{pathHash:r.pathHash}:{}})}return n}function yt(e,t,n){return e.find(i=>F(i.name,t.name))&&n==="Disabled"?e:[...e.filter(i=>!F(i.name,t.name)),t]}function $e(e,t){return e.filter(n=>!F(n.name,t))}function wt(e,t,n=new Set){return e.filter(r=>{if(n.has(r.name.toLowerCase()))return!0;let i=t.find(a=>F(a.name,r.name));return!i||i.exists&&i.startMode==="Disabled"})}function Pt(e,t){let n=t.trim().toLowerCase();return n===""||e.name.toLowerCase().includes(n)||e.displayName.toLowerCase().includes(n)}var vt=require("child_process"),At=require("process"),ur=3e3,pr=2e3,B=1223,ye=258,It="KILL_PROCESS_NAME";function k(e){return typeof e=="number"&&Number.isInteger(e)&&e>0}function we(e){if(e.length===0)throw new Error("A kill needs at least one process.");return e.map(t=>{let n=t.startedAt??"";if(!k(t.id)||!/^\d*$/.test(n))throw new Error("A kill needs valid process ids.");return`@{ id = ${t.id}; start = '${n}' }`}).join(", ")}function mr(e){if(e.some(t=>!k(t)))throw new Error("A kill needs valid process ids.");return e.join(", ")}var Tt=`
$ErrorActionPreference = 'SilentlyContinue'
function Get-Start($process) {
  if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
}
function Read-Table { @(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,CreationDate) }
`;function fr(e){let t=e.name!==void 0;if(t&&e.name.trim()==="")throw new Error("A process name is required.");return`${Tt}
$targets = @(${t?"":we(e.targets??[])})
$frozenIds = @(${mr(e.notRespondingIds??[])})
$force = $${e.force?"true":"false"}
$tree = $${e.tree?"true":"false"}
$taskkill = Join-Path $env:SystemRoot 'System32\\taskkill.exe'

$table = Read-Table
$wanted = @{}
${t?`$name = $env:${It}
foreach ($process in $table) {
  if (($process.Name -replace '\\.[^.]*$', '') -eq $name -or $process.Name -eq $name) {
    $wanted[[int]$process.ProcessId] = Get-Start $process
  }
}`:`$byId = @{}
foreach ($process in $table) { $byId[[int]$process.ProcessId] = $process }
foreach ($target in $targets) {
  $process = $byId[$target.id]
  if (-not $process) { continue }
  $start = Get-Start $process
  if ($target.start -ne '' -and $start -ne $target.start) { continue }
  $wanted[$target.id] = $start
}`}
if ($tree) {
  $grew = $true
  while ($grew) {
    $grew = $false
    foreach ($process in $table) {
      $id = [int]$process.ProcessId
      $parent = [int]$process.ParentProcessId
      if ($id -eq 0 -or $wanted.ContainsKey($id) -or -not $wanted.ContainsKey($parent)) { continue }
      $start = Get-Start $process
      # A child is never older than its parent; an older process merely kept the id of a parent that is gone.
      if ($start -ne '' -and $wanted[$parent] -ne '' -and [long]$start -lt [long]$wanted[$parent]) { continue }
      $wanted[$id] = $start
      $grew = $true
    }
  }
}
# This script must live long enough to report.
$wanted.Remove($PID)
$found = $wanted.Count
$asked = @()

function Get-Remaining {
  $left = @{}
  foreach ($process in (Read-Table)) {
    $id = [int]$process.ProcessId
    if ($wanted.ContainsKey($id) -and ($wanted[$id] -eq '' -or (Get-Start $process) -eq $wanted[$id])) { $left[$id] = $wanted[$id] }
  }
  $left
}
function Wait-Exit($milliseconds) {
  $deadline = (Get-Date).AddMilliseconds($milliseconds)
  $left = Get-Remaining
  while ($left.Count -gt 0 -and (Get-Date) -lt $deadline) {
    Start-Sleep -Milliseconds 150
    $left = Get-Remaining
  }
  $left
}
function Write-Result($left, $forced) {
  $survivors = @()
  foreach ($id in $left.Keys) { $survivors += @{ id = $id; start = $left[$id] } }
  @{ found = $found; asked = @($asked); forced = $forced; survivors = $survivors } | ConvertTo-Json -Compress -Depth 3
}

if ($found -eq 0) { Write-Result @{} $false; exit 0 }

if (-not $force) {
  foreach ($process in @(Get-Process -Id @($wanted.Keys) | Where-Object { $_.MainWindowHandle -ne 0 })) {
    $id = [int]$process.Id
    if ($frozenIds -contains $id -and -not $process.Responding) { continue }
    & $taskkill /PID $id 2>&1 | Out-Null
    # A refused request (an elevated app) is not "asked and still open": it goes on to the forced kill, whose failure reads as access denied.
    if ($LASTEXITCODE -eq 0) { $asked += $id }
  }
  if ($asked.Count -gt 0) {
    $left = Wait-Exit ${ur}
    if (@($asked | Where-Object { $left.ContainsKey($_) }).Count -gt 0) { Write-Result $left $false; exit 0 }
  }
}

$left = Get-Remaining
$forced = $false
if ($left.Count -gt 0) {
  $forced = $true
  $arguments = @('/F')
  foreach ($id in $left.Keys) { $arguments += '/PID'; $arguments += [string]$id }
  & $taskkill $arguments 2>&1 | Out-Null
  $left = Wait-Exit ${pr}
}
Write-Result $left $forced
`}function gr(e){return`${Tt}
$targets = @(${we(e)})
$byId = @{}
foreach ($process in (Read-Table)) { $byId[[int]$process.ProcessId] = $process }
$survivors = @()
foreach ($target in $targets) {
  $process = $byId[$target.id]
  if ($process -and ($target.start -eq '' -or (Get-Start $process) -eq $target.start)) { $survivors += @{ id = $target.id; start = $target.start } }
}
@{ found = $targets.Count; asked = @(); forced = $true; survivors = $survivors } | ConvertTo-Json -Compress -Depth 3
`}function hr(e){return`$ErrorActionPreference = 'SilentlyContinue'
$arguments = @('/F')
foreach ($target in @(${we(e)})) {
  $process = Get-CimInstance Win32_Process -Filter "ProcessId = $($target.id)" -Property ProcessId,CreationDate
  if (-not $process) { continue }
  $start = if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
  if ($target.start -eq '' -or $start -eq $target.start) { $arguments += '/PID'; $arguments += [string]$target.id }
}
if ($arguments.Count -gt 1) { & (Join-Path $env:SystemRoot 'System32\\taskkill.exe') $arguments 2>&1 | Out-Null }
`}function Ct(e){return Buffer.from(e,"utf16le").toString("base64")}function Sr(e){return Pe(hr(e))}function Pe(e,t){let r=`Start-Process -FilePath $powershell -ArgumentList '-NoLogo','-NoProfile','-NonInteractive','-EncodedCommand','${Ct(e)}' -Verb RunAs -WindowStyle Hidden`;return`
try {
  $powershell = Join-Path $PSHOME 'powershell.exe'
  ${t===void 0?`${r} -Wait -ErrorAction Stop
  exit 0`:`$helper = ${r} -PassThru -ErrorAction Stop
  if (-not $helper.WaitForExit(${Math.max(1e3,Math.round(t))})) { exit ${ye} }
  exit $helper.ExitCode`}
} catch {
  $code = 1
  $exception = $_.Exception
  while ($exception) {
    if ($exception.NativeErrorCode -eq ${B}) { $code = ${B} }
    $exception = $exception.InnerException
  }
  exit $code
}
`}function bt(e){return e==null?[]:Array.isArray(e)?e:[e]}function Et(e){let t;try{let l=e.trim();t=JSON.parse(l.charCodeAt(0)===65279?l.slice(1):l)}catch{throw new Error("The kill command did not report what it did.")}if(typeof t?.found!="number")throw new Error("The kill command did not report what it did.");let n=bt(t.survivors).flatMap(l=>k(l?.id)?[{id:l.id,startedAt:String(l.start??"")}]:[]),r=t.forced===!0;if(t.found===0)return{outcome:"not-found",survivors:[],forced:!1};if(n.length===0)return{outcome:"killed",survivors:n,forced:r};let i=new Set(bt(t.asked));return{outcome:!r&&n.some(l=>i.has(l.id))?"still-running":"access-denied",survivors:n,forced:r}}var D=(e,t)=>new Promise(n=>{(0,vt.execFile)("powershell",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",Ct(e)],{windowsHide:!0,encoding:"utf8",env:t?{...process.env,...t}:process.env},(r,i)=>{n({exitCode:r?typeof r.code=="number"?r.code:1:0,stdout:i??""})})});async function ne(e,t=D){let n=e.name===void 0?void 0:{[It]:e.name},{stdout:r}=await t(fr(e),n);return Et(r)}async function Rt(e,t=D){let{exitCode:n}=await t(Sr(e));if(n===B)return{outcome:"cancelled",survivors:e,forced:!0};if(n!==0)throw new Error("The administrator prompt could not be opened.");let{stdout:r}=await t(gr(e)),{survivors:i}=Et(r);return{outcome:i.length===0?"killed":"access-denied",survivors:i,forced:!0}}var $r={win32:["system","registry","smss","csrss","wininit","winlogon","services","lsass","lsaiso","svchost"],darwin:["kernel_task","launchd","windowserver","loginwindow"]};function xt(e,t=At.platform){let n=e.trim().toLowerCase().replace(/\.exe$/,"");return($r[t]??[]).includes(n)}var Nt=1,yr=["prefPane","app","binary","aggregatedApp"];function Mt(e){return JSON.stringify({version:Nt,processes:e.map(t=>({id:t.id,pid:t.pid,cpu:t.cpu,mem:t.mem,type:t.type,path:t.path,processName:t.processName,appName:t.appName,gpu:t.gpu}))})}function K(e){return typeof e=="number"&&Number.isFinite(e)}function _t(e){if(!e)return[];try{let t=JSON.parse(e);return t?.version!==Nt||!Array.isArray(t.processes)?[]:t.processes.flatMap(n=>{if(!n||!K(n.id)||!K(n.pid)||!K(n.cpu)||!K(n.mem)||typeof n.processName!="string"||n.processName===""||typeof n.path!="string"||!yr.includes(n.type))return[];let r={id:n.id,pid:n.pid,cpu:n.cpu,mem:n.mem,type:n.type,path:n.path,processName:n.processName,appName:typeof n.appName=="string"?n.appName:void 0};return K(n.gpu)&&(r.gpu=n.gpu),[r]})}catch{return[]}}function kt(e){return e==="cpu"||e==="memory"||e==="gpu"}var G={viewportHeight:367,rowHeight:38,sectionHeaderHeight:32,loadMoreThreshold:80},wr=Math.ceil((G.viewportHeight-G.sectionHeaderHeight)/G.rowHeight),M=wr+Math.ceil(G.loadMoreThreshold/G.rowHeight),Pr=["app","aggregatedApp"];function be(e){return Pr.includes(e.type)}function br(e){return(t,n)=>{let r=n.cpu-t.cpu||n.mem-t.mem;return(e==="memory"?n.mem-t.mem||n.cpu-t.cpu:e==="gpu"&&(n.gpu??0)-(t.gpu??0)||r)||t.processName.localeCompare(n.processName)||t.id-n.id}}function vr(e,t,n){return e.processName.toLowerCase().includes(t)||n.searchInPaths&&e.path.toLowerCase().includes(t)||n.searchInPid&&e.id.toString().includes(t)?!0:e.type==="aggregatedApp"&&(e.appName?.toLowerCase().includes(t)??!1)}function Dt(e,t){let n=t.query.toLowerCase(),r=n===""?[...e]:e.filter(a=>vr(a,n,t)),i=br(t.sortBy);return r.sort((a,l)=>t.prioritizeApps&&be(a)!==be(l)?be(a)?-1:1:i(a,l))}function Ot(e,t,n){let r=e.slice(0,t),i=n?e.slice(t).find(n):void 0;return{items:i===void 0?r:[...r,i],hasMore:e.length>t}}function Lt(e){let t=e.filter(n=>n.isNotResponding);return t.length===0?{notResponding:t,others:e}:{notResponding:t,others:e.filter(n=>!n.isNotResponding)}}function Wt(e){return e!=="background"}var Ar=/^Request timeout after \d+ms$/,Ft=Symbol.for("kill-process.ignore-request-timeouts");function Ir(e){if(typeof e!="object"||e===null)return!1;let{message:t}=e;return typeof t=="string"&&Ar.test(t)}function Bt(e=process){if(e[Ft])return;e[Ft]=!0;let t=e.emit;e.emit=function(n,...r){return n==="unhandledRejection"&&Ir(r[0])?(console.warn("Raycast answered a request late; waiting for the next refresh."),!0):t.call(this,n,...r)}}var Kt=require("crypto");var Gt="KILL_PROCESS_SERVICE",Tr=15e3,Cr={stop:45e3,disable:45e3,enable:75e3},Er=16,b={gone:31,changed:32,neededByOthers:33,configFailed:34,stopRefused:35,alreadyEnabled:36,startFailed:37,failed:39},U=/^[A-Za-z0-9 _.$+()-]{1,256}$/,Rr=/^[0-9a-f]{64}$/,Ut=String.raw`
function Test-PartOfWindows([string]$commandLine) {
  try {
    $text = [Environment]::ExpandEnvironmentVariables($commandLine).Trim()
    if ($text.StartsWith('\??\')) { $text = $text.Substring(4) }
    if ($text.StartsWith('"')) {
      $end = $text.IndexOf('"', 1)
      if ($end -lt 2) { return $true }
      $file = $text.Substring(1, $end - 1)
    } else {
      $at = $text.IndexOf('.exe', [StringComparison]::OrdinalIgnoreCase)
      if ($at -lt 1) { return $true }
      $file = $text.Substring(0, $at + 4)
    }
    if ($file -notmatch '^[A-Za-z]:\\') { return $true }
    $full = [System.IO.Path]::GetFullPath($file)
    $root = [System.IO.Path]::GetFullPath($env:SystemRoot).TrimEnd('\') + '\'
    return $full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase)
  } catch { return $true }
}
`;function Ht(e){return(0,Kt.createHash)("sha256").update(e,"utf8").digest("hex")}function Ae(e,t,n=new Map){let r=[],i=e;for(;k(i)&&!r.includes(i)&&r.length<Er;){r.push(i);let a=t.get(i);if(a===void 0)break;let l=n.get(i),S=n.get(a);if(l&&S&&BigInt(S)>BigInt(l))break;i=a}return r}function Vt(e,t){switch(String(e??"").toLowerCase()){case"auto":case"automatic":return t===!0?"Delayed":"Automatic";case"manual":return"Manual";case"disabled":return"Disabled";default:return"Other"}}function ve(e){return e==null?[]:Array.isArray(e)?e:[e]}function xr(e){if(e.length===0||e.some(n=>!k(n)))throw new Error("A service lookup needs valid process ids.");let t=e.map(n=>`ProcessId = ${n}`).join(" OR ");return`
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false } catch { }
${Ut}
$services = @(Get-CimInstance Win32_Service -Filter '${t}' -Property Name,DisplayName,ProcessId,StartMode,State,ServiceType,PathName,DelayedAutoStart |
  ForEach-Object {
    $start = ''
    try {
      $process = Get-CimInstance Win32_Process -Filter "ProcessId = $([int]$_.ProcessId)" -Property ProcessId,CreationDate
      if ($process.CreationDate) { $start = [string]$process.CreationDate.ToUniversalTime().Ticks }
    } catch { }
    $dependents = @()
    if ($_.Name -match '${U.source}') {
      try { $dependents = @((Get-Service -Name $_.Name).DependentServices | Where-Object { [string]$_.Status -ne 'Stopped' } | ForEach-Object { [string]$_.DisplayName }) } catch { }
    }
    @{
      name = $_.Name
      displayName = $_.DisplayName
      pid = $_.ProcessId
      start = $start
      startMode = $_.StartMode
      delayed = $_.DelayedAutoStart
      state = $_.State
      type = $_.ServiceType
      path = $_.PathName
      windows = (Test-PartOfWindows ([string]$_.PathName))
      dependents = $dependents
    }
  })
@{ services = $services } | ConvertTo-Json -Compress -Depth 4
`}function qt(e){let t=e.trim();return JSON.parse(t.charCodeAt(0)===65279?t.slice(1):t)}function Nr(e){let t;try{t=qt(e)}catch{throw new Error("Windows did not answer the question about services.")}return ve(t.services).flatMap(n=>typeof n?.name=="string"&&n.name!==""?[{name:n.name,displayName:n.displayName||n.name,processId:typeof n.pid=="number"?n.pid:0,processStartedAt:n.start==null?"":String(n.start),startMode:Vt(n.startMode,n.delayed),isRunning:String(n.state).toLowerCase()!=="stopped",hasOwnProcess:String(n.type).toLowerCase()==="own process",path:n.path??"",isPartOfWindows:n.windows!==!1,runningDependents:ve(n.dependents).filter(r=>typeof r=="string"&&r!=="")}]:[])}function Mr(e,t,n=new Map){for(let r of t){let i=n.get(r),a=e.filter(l=>l.processId===r&&l.isRunning&&!(i&&l.processStartedAt&&i!==l.processStartedAt));if(a.length>0)return a.length===1?a[0]:{...a[0],hasOwnProcess:!1}}}async function Ie(e,t=new Map,n=D){if(e.length===0)return;let{stdout:r}=await n(xr(e));return Mr(Nr(r),e,t)}function Te(e){return e.hasOwnProcess?e.path===""||e.isPartOfWindows?"part-of-windows":U.test(e.name)?e.runningDependents.length>0?"needed-by-others":"allowed":"unsupported-name":"shared-process"}var _r={Automatic:"auto",Delayed:"delayed-auto",Manual:"demand",Disabled:"disabled",Other:void 0};function jt(e){return e==="Disabled"||e==="Other"?"Manual":e}function kr(e,t,n="Automatic"){if(!U.test(e.name))throw new Error("This service name cannot be used in a command.");if(e.pathHash!==void 0&&!Rr.test(e.pathHash))throw new Error("This service cannot be identified.");let r=p=>`& (Join-Path $env:SystemRoot 'System32\\sc.exe') config $name start= ${_r[p]??"demand"} | Out-Null
  if ($LASTEXITCODE -ne 0) { exit ${b.configFailed} }`,i=`try { Stop-Service -Name $name -NoWait } catch { exit ${b.stopRefused} }`,a=`if (@((Get-Service -Name $name).DependentServices | Where-Object { [string]$_.Status -ne 'Stopped' }).Count -gt 0) { exit ${b.neededByOthers} }`,l=t==="stop"?[a,i]:t==="disable"?[a,r("Disabled"),i]:[`if ([string]$service.StartMode -ne 'Disabled') { exit ${b.alreadyEnabled} }`,r(jt(n)),`try { Start-Service -Name $name } catch { exit ${b.startFailed} }`],S=e.pathHash?`
  $sha = New-Object System.Security.Cryptography.SHA256Managed
  $hash = -join ($sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes([string]$service.PathName)) | ForEach-Object { $_.ToString('x2') })
  if ($hash -ne '${e.pathHash}') { exit ${b.changed} }`:"";return`$ErrorActionPreference = 'Stop'
${Ut}
try {
  $name = '${e.name}'
  $service = Get-CimInstance Win32_Service -Filter ('Name = ''' + $name + '''') -Property Name,ServiceType,PathName,StartMode
  if (-not $service) { exit ${b.gone} }${S}
  if ([string]$service.ServiceType -ne 'Own Process' -or (Test-PartOfWindows ([string]$service.PathName))) { exit ${b.changed} }
  ${l.join(`
  `)}
  exit 0
} catch { exit ${b.failed} }
`}function Dr(e=0){return`
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false } catch { }
$names = @(([string]$env:${Gt}).Split('|') | Where-Object { $_ -match '${U.source}' })
function Read-Service([string]$name) {
  $service = Get-CimInstance Win32_Service -Filter ("Name = '" + $name + "'") -Property Name,State,StartMode,DelayedAutoStart
  if (-not $service) { return @{ name = $name; exists = $false } }
  @{ name = $name; exists = $true; state = [string]$service.State; startMode = [string]$service.StartMode; delayed = ($service.DelayedAutoStart -eq $true) }
}
$deadline = (Get-Date).AddMilliseconds(${Math.max(0,Math.round(e))})
while ($names.Count -gt 0 -and (Get-Date) -lt $deadline) {
  $first = Read-Service $names[0]
  if (-not $first.exists -or $first.state -eq 'Stopped') { break }
  Start-Sleep -Milliseconds 300
}
@{ services = @($names | ForEach-Object { Read-Service $_ }) } | ConvertTo-Json -Compress -Depth 3
`}function Or(e){let t;try{t=qt(e)}catch{throw new Error("Windows did not report the state of the service.")}if(typeof t!="object"||t===null||!("services"in t))throw new Error("Windows did not report the state of the service.");return ve(t.services).flatMap(n=>typeof n?.name=="string"&&n.name!==""?[{name:n.name,exists:n.exists===!0,startMode:Vt(n.startMode,n.delayed),isRunning:n.exists===!0&&String(n.state).toLowerCase()!=="stopped"}]:[])}async function Ce(e,t=0,n=D){let r=e.filter(a=>U.test(a));if(r.length===0)return[];let{stdout:i}=await n(Dr(t),{[Gt]:r.join("|")});return Or(i)}var Lr={[b.gone]:"gone",[b.changed]:"changed",[b.neededByOthers]:"needed-by-others",[b.alreadyEnabled]:"already-enabled"},Wr=new Set([0,b.configFailed,b.stopRefused,b.startFailed,b.failed,ye]);async function zt(e,t,n="Automatic",r=D){let i=kr(e,t,n),{exitCode:a}=await r(Pe(i,Cr[t]));if(a===B)return{outcome:"cancelled"};let l=Lr[a];if(l)return{outcome:"refused",reason:l};if(!Wr.has(a))throw new Error("The administrator prompt could not be opened.");let S=a===0&&t!=="enable"?Tr:0,[p]=await Ce([e.name],S,r);if(!p)throw new Error("Windows did not report the state of the service.");return p.exists?{outcome:(t==="stop"?!p.isRunning:t==="disable"?p.startMode==="Disabled":p.startMode===jt(n))?"done":"unchanged",startMode:p.startMode,isRunning:p.isRunning}:{outcome:"refused",reason:"gone"}}var H=require("child_process"),on=require("fs"),an=require("fs/promises"),cn=require("path");var Zt=require("child_process"),Qt=require("os");var Fr={maxBuffer:20*1024*1024,windowsHide:!0},Br=new Set(["dwm"]),Kr=`
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public static class KillProcessWindows {
  delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc callback, IntPtr lParam);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr hWnd);
  [DllImport("user32.dll")] static extern bool IsHungAppWindow(IntPtr hWnd);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr hWnd, uint command);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
  [DllImport("user32.dll")] static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint message, IntPtr wParam, IntPtr lParam, uint flags, uint timeout, out IntPtr result);
  public static string[] Scan() {
    var hungByProcess = new Dictionary<uint, bool>();
    EnumWindows((hWnd, lParam) => {
      if (!IsWindowVisible(hWnd) || GetWindow(hWnd, 4) != IntPtr.Zero) return true;
      uint processId;
      GetWindowThreadProcessId(hWnd, out processId);
      bool hung = false;
      if (IsHungAppWindow(hWnd)) {
        IntPtr result;
        hung = SendMessageTimeout(hWnd, 0, IntPtr.Zero, IntPtr.Zero, 2, 200, out result) == IntPtr.Zero;
      }
      bool known;
      hungByProcess.TryGetValue(processId, out known);
      hungByProcess[processId] = known || hung;
      return true;
    }, IntPtr.Zero);
    var rows = new List<string>();
    foreach (var entry in hungByProcess) rows.Add(entry.Key + ":" + (entry.Value ? 1 : 0));
    return rows.ToArray();
  }
}
`;function Gr(e={}){let t=Math.round(e.baselineMs??0),n=t>0?`
$baselineProcesses = @(Get-CimInstance Win32_Process -Property ProcessId,Name,KernelModeTime,UserModeTime,CreationDate |
  Where-Object { $_.ProcessId -ne 0 } |
  ForEach-Object {
    @{
      pid = $_.ProcessId
      name = $_.Name
      time = $_.KernelModeTime + $_.UserModeTime
      start = Get-Start $_
    }
  })
$baselineAt = Get-Now
$baseline = @{ t = $baselineAt; p = $baselineProcesses }
$gpuBaseline = Read-Gpu`:"",r=t>0?`
$remaining = ${t} - (([long](Get-Now) - [long]$baselineAt) / 10000)
if ($remaining -gt 0) { Start-Sleep -Milliseconds $remaining }`:"";return`
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false } catch { }
function Get-Now { [string](Get-Date).ToUniversalTime().Ticks }
function Get-Start($process) {
  if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
}
function Read-Gpu {
  try {
    $rows = @(Get-CimInstance Win32_PerfRawData_GPUPerformanceCounters_GPUEngine -Property Name,UtilizationPercentage,Timestamp_Sys100NS -ErrorAction Stop)
    if ($rows.Count -eq 0) { return $null }
    @{
      t = [string]$rows[0].Timestamp_Sys100NS
      e = @($rows | Where-Object { $_.UtilizationPercentage -gt 0 } | ForEach-Object { $_.Name + '|' + $_.UtilizationPercentage })
    }
  } catch { $null }
}
$baseline = $null
$gpuBaseline = $null${n}
$windows = @()
try {
  Add-Type -TypeDefinition @'
${Kr}
'@
  $windows = @([KillProcessWindows]::Scan())
} catch { $windows = @() }${r}
$processes = @(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,WorkingSetSize,ExecutablePath,KernelModeTime,UserModeTime,CreationDate |
  Where-Object { $_.ProcessId -ne 0 } |
  ForEach-Object {
    @{
      pid = $_.ProcessId
      ppid = $_.ParentProcessId
      name = $_.Name
      mem = $_.WorkingSetSize
      path = $_.ExecutablePath
      time = $_.KernelModeTime + $_.UserModeTime
      start = Get-Start $_
    }
  })
$takenAt = Get-Now
$gpu = Read-Gpu
@{ t = $takenAt; p = $processes; w = $windows; g = $gpu; b = $baseline; gb = $gpuBaseline } | ConvertTo-Json -Compress -Depth 4
`}function re(e){return e==null?[]:Array.isArray(e)?e:[e]}function Ur(e){return e.charCodeAt(0)===65279?e.slice(1):e}function Jt(e){return e.replace(/\.[^.]*$/,"")||e}function Xt(e){let t=Number(e);return e===void 0||e===""||!Number.isFinite(t)?void 0:t/1e4}function Hr(e){let t=JSON.parse(Ur(e).trim()),n=[],r=new Map;for(let p of re(t.p)){if(typeof p?.pid!="number"||!p.name)continue;let P=Jt(p.name);r.set(p.pid,P),n.push({id:p.pid,parentId:p.ppid??0,name:P,mem:Math.round((p.mem??0)/1024),path:ft(p.path??""),cpuTime:p.time??0,startedAt:String(p.start??"")})}let i=new Set,a=new Set;for(let p of re(t.w)){let[P,E]=String(p).split(":"),I=Number(P);!Number.isInteger(I)||!r.has(I)||(i.add(I),E==="1"&&!Br.has((r.get(I)??"").toLowerCase())&&a.add(I))}let l={takenAt:Xt(t.t)??Date.now(),processes:n,windowProcessIds:i,notRespondingProcessIds:a,gpu:Yt(t.g),gpuBaseline:Yt(t.gb)},S=Xt(t.b?.t);return t.b&&S!==void 0&&(l.baseline={takenAt:S,processes:re(t.b.p).flatMap(p=>typeof p?.pid=="number"&&p.name?[{id:p.pid,name:Jt(p.name),cpuTime:p.time??0,startedAt:String(p.start??"")}]:[])}),l}function Yt(e){let t=Number(e?.t);if(!e||!Number.isFinite(t)||t<=0)return;let n=new Map;for(let r of re(e.e)){let i=String(r).lastIndexOf("|"),a=Number(String(r).slice(i+1));i>0&&Number.isFinite(a)&&n.set(String(r).slice(0,i),a)}return{takenAt:t,engines:n}}function en(){let e;return{update(t){let n=new Map,r=e?t.takenAt-e.takenAt:0;if(e&&r>0)for(let[i,a]of t.engines){let l=Number(i.match(/^pid_(\d+)_/)?.[1]),S=e.engines.get(i)??0;if(!Number.isInteger(l)||a<S)continue;let p=Math.min(100,Math.round((a-S)/r*1e3)/10);p>(n.get(l)??0)&&n.set(l,p)}return e=t,n}}}function Vr(e,t){return e.startedAt||t.startedAt?e.startedAt===t.startedAt:e.name===t.name}function tn(e=(0,Qt.cpus)().length){let t,n=Math.max(1,e);return{update(r){let i={takenAt:r.takenAt,timeByProcess:new Map(r.processes.map(S=>[S.id,{name:S.name,cpuTime:S.cpuTime,startedAt:S.startedAt}]))},a=new Map,l=t?i.takenAt-t.takenAt:0;if(t&&l>0){let S=l*1e4*n;for(let[p,P]of i.timeByProcess){let E=t.timeByProcess.get(p);if(!E||!Vr(E,P)||P.cpuTime<E.cpuTime){a.set(p,0);continue}let I=(P.cpuTime-E.cpuTime)/S*100;a.set(p,Math.min(100,Math.round(I*10)/10))}}return t=i,a},hasBaseline(){return t!==void 0}}}function qr(e){return Buffer.from(e,"utf16le").toString("base64")}function nn(e={}){let t=["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand"];return new Promise((n,r)=>{(0,Zt.execFile)("powershell",[...t,qr(Gr(e))],{...Fr,encoding:"utf8"},(i,a)=>{if(i){r(i);return}try{n(Hr(a))}catch{r(new Error("Could not read the process list returned by PowerShell."))}})})}var Re={maxBuffer:10*1024*1024},jr=250,zr=5e3;function V(e){return new Promise((t,n)=>{(0,H.exec)(e,Re,r=>{if(r){n(r);return}t()})})}function Jr(e){return new Promise((t,n)=>{let r=e.env?{...Re,env:{...process.env,...e.env}}:Re;(0,H.execFile)(e.executable,e.args,r,(i,a)=>{if(i){n(i);return}t(a)})})}function Xr(){return new Promise(e=>{setTimeout(e,jr)})}async function Yr(e){try{return await V(pt(e)),!0}catch{return!1}}async function Zr(e){let t=Date.now()+zr;for(;Date.now()<t;){if(!await Yr(e))return;await Xr()}throw new Error("The process did not fully exit before restart.")}async function ln(e){let t=W(e);if(!t)throw new Error("The selected process cannot be restarted because its launch path is unavailable.");try{await(0,an.access)(t,on.constants.F_OK)}catch{throw new Error("The selected process cannot be restarted because its launch path no longer exists.")}}var Ee=tn(),rn=en(),Qr=250;function es(e,t,n){return e.processes.map(r=>{let i=he(r.path),a={id:r.id,pid:r.parentId,cpu:t.get(r.id)??0,mem:r.mem,type:i,path:r.path,processName:r.name,appName:i==="app"?Se(r.path,r.name):void 0};return r.startedAt&&(a.startedAt=r.startedAt),e.notRespondingProcessIds.has(r.id)&&(a.isNotResponding=!0),n&&(a.gpu=n.get(r.id)??0),a})}async function dn(){if(w){let n=await nn({baselineMs:Ee.hasBaseline()?void 0:Qr});n.baseline&&Ee.update(n.baseline),n.gpuBaseline&&rn.update(n.gpuBaseline);let r=n.gpu?rn.update(n.gpu):void 0;return es(n,Ee.update(n),r)}return(await Jr(at())).split(`
`).map(mt).filter(Boolean).filter(n=>n?.processName).map(n=>{let r=n.path||"",i=n.processName||"",a=he(r);return{id:n.id||0,pid:n.pid||0,cpu:n.cpu||0,mem:n.mem||0,type:a,path:r,processName:i,appName:a==="app"?Se(r,i):void 0}}).filter(n=>n.processName!=="")}async function ts(e,t=!1){await V(ct(e,t))}async function ns(e,t=!1){await V(dt(e,t))}async function un(e,t=!1){await V(lt(e,t))}function xe(e,t){return[e.id,...e.type==="aggregatedApp"?e.childProcessIds??[]:[]].map(r=>({id:r,startedAt:t.get(r)??""}))}async function pn(e,t,n=!1){return w?ne({targets:t,force:n,tree:e.type==="aggregatedApp",notRespondingIds:e.isNotResponding?t.map(r=>r.id):[]}):(e.type==="aggregatedApp"?await un(e.id,n):await ts(e.id,n),{outcome:"killed",survivors:[],forced:n})}async function mn(e,t=!1){return w?ne({name:e,force:t}):(await ns(e,t),{outcome:"killed",survivors:[],forced:t})}async function fn(e){return Rt(e)}function rs(e){let t=cn.win32.dirname(e),n=`
$ErrorActionPreference = 'Stop'
$directory = $env:KILL_PROCESS_LAUNCH_DIRECTORY -replace '([\\[\\]*?\`])', '\`$1'
if ($directory) {
  Start-Process -FilePath $env:KILL_PROCESS_LAUNCH_PATH -WorkingDirectory $directory
} else {
  Start-Process -FilePath $env:KILL_PROCESS_LAUNCH_PATH
}
`,r={...globalThis.process.env,KILL_PROCESS_LAUNCH_PATH:e,KILL_PROCESS_LAUNCH_DIRECTORY:t==="."||t===e?"":t};return new Promise((i,a)=>{(0,H.execFile)("powershell",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",Buffer.from(n,"utf16le").toString("base64")],{windowsHide:!0,env:r},l=>l?a(new Error("The process was ended, but it could not be started again.")):i())})}async function sn(e){if(!_(e))throw new Error("The selected process cannot be restarted because its launch path is unavailable.");if(await ln(e),w){await rs(W(e));return}let t=ut(e);if(!t)throw new Error("The selected process does not have a supported restart command on this platform.");await V(t)}async function gn(e,t,n=!1){if(!_(e))throw new Error("The selected process cannot be restarted because its launch path is unavailable.");if(await ln(e),w){let{outcome:r}=await ne({targets:t,force:n,tree:!0,notRespondingIds:e.isNotResponding?t.map(i=>i.id):[]});if(r==="still-running")throw new Error("It was asked to close and is still running. Use Force Restart to end it.");if(r==="access-denied")throw new Error("Windows did not allow it to be ended. Administrator rights are needed.");await sn(e);return}try{await un(e.id,n)}catch(r){let i=te("restart",n),a=r instanceof Error?r.message:"Unknown error",l=i.message?`${i.message}: ${a}`:a;throw new Error(l)}await Zr(e.id),await sn(e)}var $=require("react/jsx-runtime");Bt();var Ne="kill-process.app-grouping-enabled",hn="kill-process.disabled-services",ss="kill-process.sort-by",Sn="cpu",os=!0,is=e=>e==null?null:e===!0||e==="true"||e===1||e==="1"?!0:e===!1||e==="false"||e===0||e==="0"?!1:null,Me=cs(),wn="processes",as=1e4;function cs(){if(w)try{return new o.Cache}catch{return}}function ls(){try{return _t(Me?.get(wn))}catch{return[]}}var ds=w?"Windows depends on this process. Ending it can crash the system or sign you out, and unsaved work will be lost.":"macOS depends on this process. Ending it can crash the system or log you out, and unsaved work will be lost.",us=4e3,ps={gone:"The service no longer exists.",changed:"It is no longer the service that was confirmed, or no longer one that can be changed from here.","needed-by-others":"Other running services depend on it.","already-enabled":"It was enabled again by other means."},$n={stop:{now:"Stop",ing:"Stopping",done:"Stopped"},disable:{now:"Disable",ing:"Disabling",done:"Disabled"},enable:{now:"Enable",ing:"Enabling",done:"Enabled"}};async function A(e){try{return await(0,o.showToast)(e)}catch{return}}function Pn(){let e=Wt(o.environment.launchType),[t,n]=(0,y.useState)(()=>e?ls():[]),[r,i]=(0,y.useState)(()=>t.length>0),a=(0,y.useRef)(r),l=(0,y.useRef)(0),[S,p]=(0,y.useState)(),[P,E]=(0,y.useState)(e),[I,se]=(0,y.useState)(""),[bn,q]=(0,y.useState)(M),R=(0,o.getPreferenceValues)(),_e=R.shouldSearchInPaths,ke=R.shouldSearchInPid,De=R.shouldPrioritizeAppsWhenFiltering,vn=R.shouldShowPID,An=R.shouldShowPath,In=+R.refreshDuration,Tn=R.closeWindowAfterKill,oe=R.clearSearchBarAfterKill,Cn=R.goToRootAfterKill,En=R.skipConfirmation,[Oe,Rn]=(0,y.useState)(Sn),[j,ie]=(0,y.useState)(os),z=(0,y.useRef)(!1),Le=(0,y.useRef)(Promise.resolve()),We=(0,y.useRef)(new Set),Fe=(0,y.useRef)(null),[xn,Nn]=(0,y.useState)([]),ae=(0,y.useRef)(0),J=(0,y.useRef)(!1);(0,y.useEffect)(()=>{(async()=>{let c=await o.LocalStorage.getItem(Ne);if(typeof c=="boolean"){ie(c);return}let d=is(c);d!=null&&(ie(d),await o.LocalStorage.setItem(Ne,d))})()},[]);let Be=async()=>{let s=await o.LocalStorage.getItem(hn);return $t(typeof s=="string"?s:void 0)},X=s=>{let c=Le.current.then(async()=>{let d;try{let f=await Be();d=s(f),JSON.stringify(d)!==JSON.stringify(f)&&await o.LocalStorage.setItem(hn,JSON.stringify(d))}catch{throw new Error("The list of disabled services could not be stored, so nothing was changed.")}return Nn(f=>JSON.stringify(f)===JSON.stringify(d)?f:d),d});return Le.current=c.catch(()=>{}),c};(0,y.useEffect)(()=>{if(!w)return;(async()=>{let c=await Be();if(c.length===0)return;let d=await Ce(c.map(f=>f.name)).catch(()=>[]);await X(f=>wt(f,d,We.current))})().catch(()=>{})},[]);let Mn=async()=>{let s=ae.current,c=await dn();if(s!==ae.current){J.current=!0;return}if(a.current=!1,n(c),i(!1),Me&&Date.now()-l.current>=as){l.current=Date.now();try{Me.set(wn,Mt(c))}catch{}}},Y=(s=!1)=>{if(z.current){s&&(0,o.showToast)({title:"Refresh already in progress",style:o.Toast.Style.Animated});return}z.current=!0,Mn().then(()=>p(void 0)).catch(c=>{console.error("Failed to fetch processes:",c);let d=c instanceof Error?c.message:"Unknown error";p(d),a.current&&(a.current=!1,n([]),i(!1)),s&&(0,o.showToast)({title:"Failed to fetch processes",style:o.Toast.Style.Failure,message:d})}).finally(()=>{z.current=!1,E(!1),J.current&&(J.current=!1,Y())})},Z=(s=!1)=>{ae.current+=1,s&&(z.current?J.current=!0:Y())};Ze(Y,e?In:null);let ce=(0,y.useMemo)(()=>j?ht(t):t,[t,j]),Ke=(0,y.useMemo)(()=>Dt(ce,{query:I,sortBy:Oe,searchInPaths:_e,searchInPid:ke,prioritizeApps:De}),[ce,I,Oe,_e,ke,De]),{notResponding:Ge,others:_n}=(0,y.useMemo)(()=>Lt(Ke),[Ke]),T=(0,y.useMemo)(()=>({startedAtById:new Map(t.map(s=>[s.id,s.startedAt])),nameById:new Map(t.map(s=>[s.id,s.processName])),parentById:new Map(t.map(s=>[s.id,s.pid])),pathById:new Map(t.map(s=>[s.id,s.path]))}),[t]),Ue=Ot(_n,bn,s=>String(s.id)===Fe.current),He=xn.filter(s=>Pt(s,I)).slice(0,St),kn=s=>gt(s),Dn=s=>{let c=te("kill",s);s&&c.helpUrl?(0,o.confirmAlert)({title:c.title,message:c.message,primaryAction:{title:"Open Help",onAction:()=>(0,o.open)(c.helpUrl)}}):(0,o.showToast)({title:c.title,message:c.message,style:o.Toast.Style.Failure})},Ve=(s,c)=>{(0,o.showToast)({title:`Failed to Restart ${s}`,message:c instanceof Error?c.message:"Unknown error",style:o.Toast.Style.Failure})},On=()=>{Tn&&(0,o.closeMainWindow)(),Cn&&(0,o.popToRoot)({clearSearchBar:oe}),oe&&(0,o.clearSearchBar)({forceScrollToTop:!0})},qe=s=>[s.processName,...(s.type==="aggregatedApp"?s.childProcessIds??[]:[]).flatMap(c=>T.nameById.get(c)??[])],le=async(s,c,d,f)=>c.some(u=>xt(u))?(0,o.confirmAlert)({title:s,message:ds,icon:{source:o.Icon.Warning,tintColor:o.Color.Red},primaryAction:{title:f,style:o.Alert.ActionStyle.Destructive}}):En||(0,o.confirmAlert)({title:s,message:d,rememberUserChoice:!0}),Q=async(s,c,d)=>{let f=await A({title:`Killing ${s.subject}`,style:o.Toast.Style.Animated}),u=(m,h,v,C)=>{if(!f){A({style:m,title:h,message:v,primaryAction:C});return}f.style=m,f.title=h,f.message=v,f.primaryAction=C},g=s.isPlural?"Are":"Is";try{let m=d?await fn(d):await s.kill(c);if(m.outcome==="killed"||m.outcome==="not-found"){Z(),u(o.Toast.Style.Success,m.outcome==="killed"?`Killed ${s.subject}`:`${s.subject} ${g} No Longer Running`),s.removeRows();let h=m.outcome==="killed"?await s.startedByService?.lookup:void 0;if(h?.isRunning&&Te(h)==="allowed"){let{process:v}=s.startedByService;u(o.Toast.Style.Success,`Killed ${s.subject}`,`It was started by the service ${h.displayName}, which may start it again.`,{title:"Stop Service",onAction:()=>ue(v,"stop",h)}),oe&&(0,o.clearSearchBar)({forceScrollToTop:!0});return}On();return}m.outcome==="still-running"?u(o.Toast.Style.Failure,`${s.subject} ${g} Still Running`,"It was asked to close and did not. It may be waiting for you to save your work.",{title:"Force Kill",onAction:()=>Q(s,!0)}):m.outcome==="cancelled"?u(o.Toast.Style.Failure,`Canceled Killing ${s.subject}`,"Administrator access was not granted."):d?u(o.Toast.Style.Failure,`${s.subject} ${g} Protected`,"Windows does not let this be ended, even by an administrator."):u(o.Toast.Style.Failure,`Failed to Kill ${s.subject}`,"Windows did not allow it. Administrator rights are needed.",{title:"Retry as Administrator",onAction:()=>Q(s,!0,m.survivors)})}catch{await f?.hide().catch(()=>{}),Dn(c)}},je=async(s,c=!1)=>{let d=xe(s,T.startedAtById),f=qe(s),u=s.processName==="-"?`process ${s.id}`:s.processName,g=s.type==="aggregatedApp"?s.childProcessCount??0:0,m=g>0?`This ends ${u} and its ${g} other ${g===1?"process":"processes"}.`:`This ends ${u} (process ID ${s.id}).`,h=`${c?"Force ":""}Kill ${u}?`;if(!await le(h,f,m,"Kill Anyway")){A({title:`Canceled Killing ${u}`,style:o.Toast.Style.Failure});return}let v=new Set(d.map(x=>x.id)),C=ze(s);await Q({subject:u,isPlural:!1,kill:x=>pn(s,d,x),removeRows:()=>n(x=>x.filter(O=>!v.has(O.id))),startedByService:C?{process:s,lookup:Promise.race([Ie(C.slice(1),T.startedAtById).catch(()=>{}),new Promise(x=>setTimeout(()=>x(void 0),us))])}:void 0},c)},ze=s=>{if(!w)return;let c=Ae(s.id,T.parentById,T.startedAtById),d=c.findIndex(v=>T.nameById.get(v)?.toLowerCase()==="services");if(d<1)return;let f=c[d-1],u=(T.pathById.get(f)??"").toLowerCase(),g=(T.pathById.get(c[d])??"").toLowerCase(),m=g.endsWith("\\system32\\services.exe")?g.slice(0,-21):void 0,h=m?u.startsWith(m):/^[a-z]:\\windows\\/.test(u);if(!(T.nameById.get(f)?.toLowerCase()==="svchost"||h))return c.slice(0,d)},de=async(s,c)=>{let d=$n[c],f=await A({title:`${d.ing} ${s.displayName}`,style:o.Toast.Style.Animated}),u=(m,h,v,C)=>{if(!f){A({style:m,title:h,message:v,primaryAction:C});return}f.style=m,f.title=h,f.message=v,f.primaryAction=C},g=()=>X(m=>$e(m,s.name));We.current.add(s.name.toLowerCase());try{let m=s.startMode;if(c==="disable"){let C={name:s.name,displayName:s.displayName,restoreTo:s.startMode,pathHash:s.pathHash};m=(await X(O=>yt(O,C,s.startMode))).find(O=>O.name.toLowerCase()===s.name.toLowerCase())?.restoreTo??m}let h=await zt({name:s.name,pathHash:s.pathHash},c,m),v="startMode"in h&&h.startMode==="Disabled";if(c==="disable"&&!v&&s.startMode!=="Disabled"&&await g().catch(()=>{}),h.outcome==="cancelled"){u(o.Toast.Style.Failure,`Canceled ${d.ing} ${s.displayName}`,"Administrator access was not granted.");return}if(h.outcome==="refused"){c==="enable"&&(h.reason==="gone"||h.reason==="already-enabled")&&await g().catch(()=>{}),u(o.Toast.Style.Failure,`Did Not ${d.now} ${s.displayName}`,`${ps[h.reason]} Nothing was changed.`),Z(!0);return}if(h.outcome==="unchanged"){u(o.Toast.Style.Failure,`Failed to ${d.now} ${s.displayName}`,"Windows did not allow it.");return}c==="disable"?u(o.Toast.Style.Success,`Disabled ${s.displayName}`,h.isRunning?"Windows has not stopped it yet, so it may run until the next restart. Enable it again under Disabled Services.":"Enable it again under Disabled Services.",{title:"Enable Again",onAction:()=>de({...s,startMode:m},"enable")}):c==="enable"?(await g().catch(()=>{}),u(o.Toast.Style.Success,`Enabled ${s.displayName}`,h.isRunning?void 0:"It is set up as before, but it did not start now.")):u(o.Toast.Style.Success,`Stopped ${s.displayName}`),Z(!0)}catch(m){u(o.Toast.Style.Failure,`Failed to ${d.now} ${s.displayName}`,m instanceof Error?m.message:void 0)}},ue=async(s,c,d)=>{let f=s.processName,u=$n[c],g=d;if(!g){let C=await A({title:"Looking for the Service",style:o.Toast.Style.Animated});try{g=await Ie(Ae(s.id,T.parentById,T.startedAtById),T.startedAtById)}catch{g=void 0}await C?.hide().catch(()=>{})}if(!g){A({title:`${f} Is Not Run by a Service`,style:o.Toast.Style.Failure});return}let m=Te(g);if(m!=="allowed"){A({title:`Cannot ${u.now} ${g.displayName}`,message:m==="part-of-windows"?"It is part of Windows.":m==="shared-process"?"It shares its process with other Windows services.":m==="needed-by-others"?`These running services depend on it: ${g.runningDependents.join(", ")}.`:"Its name cannot be used in a command.",style:o.Toast.Style.Failure});return}let h=c==="stop"?"Stopping it asks Windows to end the service. It stays off until something starts it again or Windows restarts.":"Disabling it asks Windows to end the service and not to start it again, until you enable it under Disabled Services.";if(!await(0,o.confirmAlert)({title:`${u.now} ${g.displayName}?`,message:`${f} is run by the Windows service ${g.name}. ${h}`,icon:{source:o.Icon.Warning,tintColor:o.Color.Orange},primaryAction:{title:`${u.now} Service`,style:o.Alert.ActionStyle.Destructive}})){A({title:`Canceled ${u.ing} ${g.displayName}`,style:o.Toast.Style.Failure});return}await de({name:g.name,displayName:g.displayName,startMode:g.startMode,pathHash:Ht(g.path)},c)},Je=async(s,c=!1)=>{let d=s.processName;if(d==="-"){A({title:"Cannot Kill All for Unnamed Processes",style:o.Toast.Style.Failure});return}let f=`${c?"Force ":""}Kill all "${d}" processes?`,u=`This ends every running process named "${d}".`;if(!await le(f,[d],u,"Kill Anyway")){A({title:`Canceled Kill All ${d}`,style:o.Toast.Style.Failure});return}await Q({subject:`All "${d}" Processes`,isPlural:!0,kill:g=>mn(d,g),removeRows:()=>n(g=>g.filter(m=>m.processName!==d))},c)},Xe=async(s,c=!1)=>{let d=xe(s,T.startedAtById),f=qe(s),u=s.processName==="-"?`process ${s.id}`:s.processName;if(!_(s)){Ve(u,new Error("A launchable executable or app bundle path is required."));return}let g=`${c?"Force ":""}Restart ${u}?`,m=`This ends ${u} and starts it again.`;if(!await le(g,f,m,"Restart Anyway")){A({title:`Canceled Restarting ${u}`,style:o.Toast.Style.Failure});return}try{await gn(s,d,c),A({title:`Restarted ${u}`,style:o.Toast.Style.Success})}catch(h){Ve(u,h)}finally{Z(!0)}},Ln=s=>{let c=[],f=(s.processName?.trim()??"").toLowerCase(),u=g=>{let m=g?.trim();m&&m.toLowerCase()!==f&&(c.some(h=>h.toLowerCase()===m.toLowerCase())||c.push(m))};return s.type==="aggregatedApp"&&(u(s.appName),s.childProcessCount!=null&&s.childProcessCount>0&&u(`${s.childProcessCount+1} processes`)),vn&&u(s.id.toString()),An&&u(s.path),c.length>0?c.join(" - "):void 0},Wn=async()=>{let s=!j;await o.LocalStorage.setItem(Ne,s),ie(s),q(M),await(0,o.showToast)({title:`${s?"Enabled":"Disabled"} App Grouping`})},pe=ce.length,Fn=P&&(pe===0||r),Ye=s=>{let c=_(s),d=ze(s)!==void 0,f=kn(s);return(0,$.jsx)(o.List.Item,{id:String(s.id),title:s.processName,subtitle:Ln(s),icon:f,accessories:[{text:fe(s.cpu),icon:{source:"cpu.svg",tintColor:o.Color.PrimaryText},tooltip:`% CPU: ${s.cpu.toFixed(2)}%`},{text:nt(s.mem),icon:{source:"memorychip.svg",tintColor:o.Color.PrimaryText},tooltip:`Memory: ${rt(s.mem)}`},...s.gpu===void 0?[]:[{text:fe(s.gpu),icon:{source:"gpu.svg",tintColor:o.Color.PrimaryText},tooltip:`% GPU: ${s.gpu.toFixed(1)}%`}]],actions:r?void 0:(0,$.jsxs)(o.ActionPanel,{children:[(0,$.jsx)(o.Action,{title:"Kill",icon:o.Icon.XMarkCircle,onAction:()=>je(s)}),(0,$.jsx)(o.Action,{title:"Force Kill",icon:o.Icon.XMarkCircle,onAction:()=>je(s,!0)}),c?(0,$.jsx)(o.Action,{title:"Restart",icon:o.Icon.RotateAntiClockwise,shortcut:{macOS:{modifiers:["cmd","opt"],key:"r"},Windows:{modifiers:["ctrl","alt"],key:"r"}},onAction:()=>Xe(s)}):null,c?(0,$.jsx)(o.Action,{title:"Force Restart",icon:o.Icon.RotateAntiClockwise,shortcut:{macOS:{modifiers:["cmd","opt","shift"],key:"r"},Windows:{modifiers:["ctrl","alt","shift"],key:"r"}},onAction:()=>Xe(s,!0)}):null,(0,$.jsx)(o.Action,{title:"Kill All",icon:o.Icon.XMarkCircleFilled,shortcut:{modifiers:["opt"],key:"return"},onAction:()=>Je(s)}),(0,$.jsx)(o.Action,{title:"Force Kill All",icon:o.Icon.XMarkCircleFilled,shortcut:{modifiers:["opt","shift"],key:"return"},onAction:()=>Je(s,!0)}),d?(0,$.jsx)(o.Action,{title:"Stop Service",icon:o.Icon.Stop,onAction:()=>ue(s,"stop")}):null,d?(0,$.jsx)(o.Action,{title:"Disable Service",icon:o.Icon.MinusCircle,onAction:()=>ue(s,"disable")}):null,s.path==null?null:(0,$.jsx)(o.Action.CopyToClipboard,{title:"Copy Path",content:s.path,shortcut:o.Keyboard.Shortcut.Common.CopyPath}),(0,$.jsx)(o.Action,{title:"Reload",icon:o.Icon.ArrowClockwise,shortcut:o.Keyboard.Shortcut.Common.Refresh,onAction:()=>Y(!0)}),(0,$.jsx)(o.Action,{title:`${j?"Disable":"Enable"} App Grouping`,icon:o.Icon.AppWindow,shortcut:{modifiers:["shift"],key:"tab"},onAction:Wn})]})},s.id)};return(0,$.jsxs)(o.List,{isLoading:Fn,searchBarPlaceholder:"Filter by name",onSearchTextChange:s=>{se(s),q(M)},onSelectionChange:s=>{Fe.current=s},pagination:{pageSize:M,hasMore:Ue.hasMore,onLoadMore:()=>q(s=>s+M)},searchBarAccessory:(0,$.jsx)(o.List.Dropdown,{id:ss,tooltip:"Sort",storeValue:!0,defaultValue:Sn,onChange:s=>{kt(s)&&(Rn(s),q(M))},children:(0,$.jsxs)(o.List.Dropdown.Section,{title:"Sort By",children:[(0,$.jsx)(o.List.Dropdown.Item,{title:"CPU Usage",value:"cpu"}),(0,$.jsx)(o.List.Dropdown.Item,{title:"Memory Usage",value:"memory"}),w?(0,$.jsx)(o.List.Dropdown.Item,{title:"GPU Usage",value:"gpu"}):null]})}),children:[S?(0,$.jsx)(o.List.EmptyView,{title:"Failed to Fetch Processes",description:S}):null,!S&&!P&&pe===0?(0,$.jsx)(o.List.EmptyView,{title:"No Processes Found"}):null,Ge.length>0?(0,$.jsx)(o.List.Section,{title:"Not Responding",children:Ge.map(Ye)}):null,(0,$.jsx)(o.List.Section,{title:"Processes",subtitle:r?"Updating\u2026":`${pe} running \xB7 up ${st((0,yn.uptime)())}`,children:Ue.items.map(Ye)}),He.length>0?(0,$.jsx)(o.List.Section,{title:"Disabled Services",children:He.map(s=>(0,$.jsx)(o.List.Item,{id:`service:${s.name.toLowerCase()}`,title:s.displayName,subtitle:s.name,icon:{source:o.Icon.MinusCircle,tintColor:o.Color.SecondaryText},accessories:[{tag:"Disabled"}],actions:(0,$.jsxs)(o.ActionPanel,{children:[(0,$.jsx)(o.Action,{title:"Enable Service",icon:o.Icon.Play,onAction:()=>de({name:s.name,displayName:s.displayName,startMode:s.restoreTo,pathHash:s.pathHash},"enable")}),(0,$.jsx)(o.Action,{title:"Remove from List",icon:o.Icon.Trash,onAction:()=>X(c=>$e(c,s.name)).catch(()=>A({title:"Could Not Remove It from the List",style:o.Toast.Style.Failure}))})]})},`service:${s.name.toLowerCase()}`))}):null]})}
