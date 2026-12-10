"use strict";var u=Object.defineProperty;var k=Object.getOwnPropertyDescriptor;var _=Object.getOwnPropertyNames;var N=Object.prototype.hasOwnProperty;var W=(t,e)=>{for(var n in e)u(t,n,{get:e[n],enumerable:!0})},M=(t,e,n,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of _(e))!N.call(t,s)&&s!==n&&u(t,s,{get:()=>e[s],enumerable:!(r=k(e,s))||r.enumerable});return t};var O=t=>M(u({},"__esModule",{value:!0}),t);var Q={};W(Q,{confirmation:()=>Y,default:()=>v});module.exports=O(Q);var x=require("@raycast/api");var h=require("child_process"),P=require("process"),K=3e3,L=2e3;var w="KILL_PROCESS_NAME";function p(t){return typeof t=="number"&&Number.isInteger(t)&&t>0}function G(t){if(t.length===0)throw new Error("A kill needs at least one process.");return t.map(e=>{let n=e.startedAt??"";if(!p(e.id)||!/^\d*$/.test(n))throw new Error("A kill needs valid process ids.");return`@{ id = ${e.id}; start = '${n}' }`}).join(", ")}function D(t){if(t.some(e=>!p(e)))throw new Error("A kill needs valid process ids.");return t.join(", ")}var F=`
$ErrorActionPreference = 'SilentlyContinue'
function Get-Start($process) {
  if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
}
function Read-Table { @(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,CreationDate) }
`;function U(t){let e=t.name!==void 0;if(e&&t.name.trim()==="")throw new Error("A process name is required.");return`${F}
$targets = @(${e?"":G(t.targets??[])})
$frozenIds = @(${D(t.notRespondingIds??[])})
$force = $${t.force?"true":"false"}
$tree = $${t.tree?"true":"false"}
$taskkill = Join-Path $env:SystemRoot 'System32\\taskkill.exe'

$table = Read-Table
$wanted = @{}
${e?`$name = $env:${w}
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
    $left = Wait-Exit ${K}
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
  $left = Wait-Exit ${L}
}
Write-Result $left $forced
`}function B(t){return Buffer.from(t,"utf16le").toString("base64")}function $(t){return t==null?[]:Array.isArray(t)?t:[t]}function H(t){let e;try{let o=t.trim();e=JSON.parse(o.charCodeAt(0)===65279?o.slice(1):o)}catch{throw new Error("The kill command did not report what it did.")}if(typeof e?.found!="number")throw new Error("The kill command did not report what it did.");let n=$(e.survivors).flatMap(o=>p(o?.id)?[{id:o.id,startedAt:String(o.start??"")}]:[]),r=e.forced===!0;if(e.found===0)return{outcome:"not-found",survivors:[],forced:!1};if(n.length===0)return{outcome:"killed",survivors:n,forced:r};let s=new Set($(e.asked));return{outcome:!r&&n.some(o=>s.has(o.id))?"still-running":"access-denied",survivors:n,forced:r}}var q=(t,e)=>new Promise(n=>{(0,h.execFile)("powershell",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",B(t)],{windowsHide:!0,encoding:"utf8",env:e?{...process.env,...e}:process.env},(r,s)=>{n({exitCode:r?typeof r.code=="number"?r.code:1:0,stdout:s??""})})});async function b(t,e=q){let n=t.name===void 0?void 0:{[w]:t.name},{stdout:r}=await e(U(t),n);return H(r)}var z={win32:["system","registry","smss","csrss","wininit","winlogon","services","lsass","lsaiso","svchost"],darwin:["kernel_task","launchd","windowserver","loginwindow"]};function y(t,e=P.platform){let n=t.trim().toLowerCase().replace(/\.exe$/,"");return(z[e]??[]).includes(n)}var I=process.platform,V=I==="darwin",m=I==="win32";function S(t,e=!1){let n=t.replace(/'/g,"'\\''");return e?`PROC_NAME='${n}' zsh -c 'sudo killall "$PROC_NAME"'`:`killall '${n}'`}function f(t,e){let n=t==="restart"?"Restart":"Kill",r=t==="restart"?"The process could not be restarted. It may have already exited or require elevated privileges.":"The process could not be terminated. It may have already exited or require elevated privileges.";return V&&e?{title:`Failed to Force ${n} Process`,message:"Please ensure that touch ID/password prompt is enabled for sudo",helpUrl:"https://dev.to/siddhantkcode/enable-touch-id-authentication-for-sudo-on-macos-sonoma-14x-4d28"}:m&&e?{title:`Failed to Force ${n} Process`,message:"Administrative privileges may be required. Try running as administrator."}:{title:`Failed to ${n} Process`,message:r}}var g=require("child_process");var T=require("os");var oe={maxBuffer:20*1024*1024,windowsHide:!0};function C(){let t;return{update(e){let n=new Map,r=t?e.takenAt-t.takenAt:0;if(t&&r>0)for(let[s,a]of e.engines){let o=Number(s.match(/^pid_(\d+)_/)?.[1]),i=t.engines.get(s)??0;if(!Number.isInteger(o)||a<i)continue;let c=Math.min(100,Math.round((a-i)/r*1e3)/10);c>(n.get(o)??0)&&n.set(o,c)}return t=e,n}}}function j(t,e){return t.startedAt||e.startedAt?t.startedAt===e.startedAt:t.name===e.name}function E(t=(0,T.cpus)().length){let e,n=Math.max(1,t);return{update(r){let s={takenAt:r.takenAt,timeByProcess:new Map(r.processes.map(i=>[i.id,{name:i.name,cpuTime:i.cpuTime,startedAt:i.startedAt}]))},a=new Map,o=e?s.takenAt-e.takenAt:0;if(e&&o>0){let i=o*1e4*n;for(let[c,d]of s.timeByProcess){let l=e.timeByProcess.get(c);if(!l||!j(l,d)||d.cpuTime<l.cpuTime){a.set(c,0);continue}let A=(d.cpuTime-l.cpuTime)/i*100;a.set(c,Math.min(100,Math.round(A*10)/10))}}return e=s,a},hasBaseline(){return e!==void 0}}}var X={maxBuffer:10*1024*1024};function J(t){return new Promise((e,n)=>{(0,g.exec)(t,X,r=>{if(r){n(r);return}e()})})}var Ce=E(),Ee=C();async function Z(t,e=!1){await J(S(t,e))}async function R(t,e=!1){return m?b({name:t,force:e}):(await Z(t,e),{outcome:"killed",survivors:[],forced:e})}async function v(t){let e=t.processName.trim();if(!e||e==="-")throw new Error("A valid process name is required");let n;try{({outcome:n}=await R(e,t.force))}catch(r){let s=f("kill",t.force??!1);throw new Error(`${s.title}: ${r instanceof Error?r.message:"Unknown error"}`)}if(n==="not-found")throw new Error(`No running process is named "${e}".`);if(n==="still-running")throw new Error(`"${e}" was asked to close and is still running. Use force to end it.`);if(n!=="killed")throw new Error(`"${e}" could not be ended. Windows requires administrator rights for it.`);return{success:!0,message:`Killed all "${e}" processes`}}var Y=async t=>{let e=[{name:"Process Name",value:t.processName}];return t.force&&e.push({name:"Force",value:"Yes (elevated privileges)"}),y(t.processName)?(e.push({name:"Warning",value:"The system depends on this process. Ending it can crash it or end your session."}),{style:x.Action.Style.Destructive,info:e}):{info:e}};0&&(module.exports={confirmation});
