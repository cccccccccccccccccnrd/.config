"use strict";var P=Object.defineProperty;var J=Object.getOwnPropertyDescriptor;var Z=Object.getOwnPropertyNames;var Y=Object.prototype.hasOwnProperty;var Q=(e,t)=>{for(var n in t)P(e,n,{get:t[n],enumerable:!0})},ee=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Z(t))!Y.call(e,s)&&s!==n&&P(e,s,{get:()=>t[s],enumerable:!(r=J(t,s))||r.enumerable});return e};var te=e=>ee(P({},"__esModule",{value:!0}),e);var Ee={};Q(Ee,{confirmation:()=>xe,default:()=>X});module.exports=te(Ee);var V=require("child_process"),m=require("@raycast/api");var x=require("child_process"),E=require("process"),ne=3e3,re=2e3;var A="KILL_PROCESS_NAME";function p(e){return typeof e=="number"&&Number.isInteger(e)&&e>0}function v(e,t){return!!e&&!!t&&e!==t}function se(e){if(e.length===0)throw new Error("A kill needs at least one process.");return e.map(t=>{let n=t.startedAt??"";if(!p(t.id)||!/^\d*$/.test(n))throw new Error("A kill needs valid process ids.");return`@{ id = ${t.id}; start = '${n}' }`}).join(", ")}function oe(e){if(e.some(t=>!p(t)))throw new Error("A kill needs valid process ids.");return e.join(", ")}var ie=`
$ErrorActionPreference = 'SilentlyContinue'
function Get-Start($process) {
  if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
}
function Read-Table { @(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,CreationDate) }
`;function ae(e){let t=e.name!==void 0;if(t&&e.name.trim()==="")throw new Error("A process name is required.");return`${ie}
$targets = @(${t?"":se(e.targets??[])})
$frozenIds = @(${oe(e.notRespondingIds??[])})
$force = $${e.force?"true":"false"}
$tree = $${e.tree?"true":"false"}
$taskkill = Join-Path $env:SystemRoot 'System32\\taskkill.exe'

$table = Read-Table
$wanted = @{}
${t?`$name = $env:${A}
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
    $left = Wait-Exit ${ne}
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
  $left = Wait-Exit ${re}
}
Write-Result $left $forced
`}function ce(e){return Buffer.from(e,"utf16le").toString("base64")}function R(e){return e==null?[]:Array.isArray(e)?e:[e]}function le(e){let t;try{let a=e.trim();t=JSON.parse(a.charCodeAt(0)===65279?a.slice(1):a)}catch{throw new Error("The kill command did not report what it did.")}if(typeof t?.found!="number")throw new Error("The kill command did not report what it did.");let n=R(t.survivors).flatMap(a=>p(a?.id)?[{id:a.id,startedAt:String(a.start??"")}]:[]),r=t.forced===!0;if(t.found===0)return{outcome:"not-found",survivors:[],forced:!1};if(n.length===0)return{outcome:"killed",survivors:n,forced:r};let s=new Set(R(t.asked));return{outcome:!r&&n.some(a=>s.has(a.id))?"still-running":"access-denied",survivors:n,forced:r}}var de=(e,t)=>new Promise(n=>{(0,x.execFile)("powershell",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",ce(e)],{windowsHide:!0,encoding:"utf8",env:t?{...process.env,...t}:process.env},(r,s)=>{n({exitCode:r?typeof r.code=="number"?r.code:1:0,stdout:s??""})})});async function h(e,t=de){let n=e.name===void 0?void 0:{[A]:e.name},{stdout:r}=await t(ae(e),n);return le(r)}var ue={win32:["system","registry","smss","csrss","wininit","winlogon","services","lsass","lsaiso","svchost"],darwin:["kernel_task","launchd","windowserver","loginwindow"]};function k(e,t=E.platform){let n=e.trim().toLowerCase().replace(/\.exe$/,"");return(ue[t]??[]).includes(n)}var _=process.platform,w=_==="darwin",l=_==="win32",pe={LC_ALL:"en_US.UTF-8"};function N(){return{executable:"ps",args:["-eo","pid,ppid,pcpu,rss,comm"],env:pe}}function b(e,t=!1){return l?t?`taskkill /F /PID ${e}`:`taskkill /PID ${e}`:t?`zsh -c 'sudo kill -9 ${e}'`:`kill -9 ${e}`}function W(e){let t=e.trim();if(!t)return null;let n=t.match(/(\d+)\s+(\d+)\s+(\d+[.|,]\d+)\s+(\d+)\s+(.*)/);if(!n)return null;let[,r,s,o,a,c]=n;return{id:parseInt(r),pid:parseInt(s),cpu:parseFloat(o),mem:parseInt(a),path:c,processName:c.match(/[^/]*$/)?.[0]??""}}function M(e){return e.replace(/^\\\\\?\\UNC\\/i,"\\\\").replace(/^\\\\\?\\(?=[A-Za-z]:\\)/,"")}function I(e){if(w)return e.includes(".prefPane")?"prefPane":e.includes(".app/")?"app":"binary";if(l){let t=e.toLowerCase();return t.endsWith(".exe")&&(t.includes("program files")||t.includes("applications"))?"app":"binary"}return"binary"}function y(e,t){return w?e.match(/(?<=\/)[^/]+(?=\.app\/)/)?.[0]:l?t.replace(/\.exe$/i,""):t}function S(e,t){let n=e==="restart"?"Restart":"Kill",r=e==="restart"?"The process could not be restarted. It may have already exited or require elevated privileges.":"The process could not be terminated. It may have already exited or require elevated privileges.";return w&&t?{title:`Failed to Force ${n} Process`,message:"Please ensure that touch ID/password prompt is enabled for sudo",helpUrl:"https://dev.to/siddhantkcode/enable-touch-id-authentication-for-sudo-on-macos-sonoma-14x-4d28"}:l&&t?{title:`Failed to Force ${n} Process`,message:"Administrative privileges may be required. Try running as administrator."}:{title:`Failed to ${n} Process`,message:r}}var C=require("child_process");var L=require("child_process"),G=require("os");var me={maxBuffer:20*1024*1024,windowsHide:!0},fe=new Set(["dwm"]),ge=`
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
`;function $e(e={}){let t=Math.round(e.baselineMs??0),n=t>0?`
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
${ge}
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
`}function g(e){return e==null?[]:Array.isArray(e)?e:[e]}function Pe(e){return e.charCodeAt(0)===65279?e.slice(1):e}function K(e){return e.replace(/\.[^.]*$/,"")||e}function O(e){let t=Number(e);return e===void 0||e===""||!Number.isFinite(t)?void 0:t/1e4}function he(e){let t=JSON.parse(Pe(e).trim()),n=[],r=new Map;for(let i of g(t.p)){if(typeof i?.pid!="number"||!i.name)continue;let d=K(i.name);r.set(i.pid,d),n.push({id:i.pid,parentId:i.ppid??0,name:d,mem:Math.round((i.mem??0)/1024),path:M(i.path??""),cpuTime:i.time??0,startedAt:String(i.start??"")})}let s=new Set,o=new Set;for(let i of g(t.w)){let[d,f]=String(i).split(":"),u=Number(d);!Number.isInteger(u)||!r.has(u)||(s.add(u),f==="1"&&!fe.has((r.get(u)??"").toLowerCase())&&o.add(u))}let a={takenAt:O(t.t)??Date.now(),processes:n,windowProcessIds:s,notRespondingProcessIds:o,gpu:D(t.g),gpuBaseline:D(t.gb)},c=O(t.b?.t);return t.b&&c!==void 0&&(a.baseline={takenAt:c,processes:g(t.b.p).flatMap(i=>typeof i?.pid=="number"&&i.name?[{id:i.pid,name:K(i.name),cpuTime:i.time??0,startedAt:String(i.start??"")}]:[])}),a}function D(e){let t=Number(e?.t);if(!e||!Number.isFinite(t)||t<=0)return;let n=new Map;for(let r of g(e.e)){let s=String(r).lastIndexOf("|"),o=Number(String(r).slice(s+1));s>0&&Number.isFinite(o)&&n.set(String(r).slice(0,s),o)}return{takenAt:t,engines:n}}function F(){let e;return{update(t){let n=new Map,r=e?t.takenAt-e.takenAt:0;if(e&&r>0)for(let[s,o]of t.engines){let a=Number(s.match(/^pid_(\d+)_/)?.[1]),c=e.engines.get(s)??0;if(!Number.isInteger(a)||o<c)continue;let i=Math.min(100,Math.round((o-c)/r*1e3)/10);i>(n.get(a)??0)&&n.set(a,i)}return e=t,n}}}function we(e,t){return e.startedAt||t.startedAt?e.startedAt===t.startedAt:e.name===t.name}function U(e=(0,G.cpus)().length){let t,n=Math.max(1,e);return{update(r){let s={takenAt:r.takenAt,timeByProcess:new Map(r.processes.map(c=>[c.id,{name:c.name,cpuTime:c.cpuTime,startedAt:c.startedAt}]))},o=new Map,a=t?s.takenAt-t.takenAt:0;if(t&&a>0){let c=a*1e4*n;for(let[i,d]of s.timeByProcess){let f=t.timeByProcess.get(i);if(!f||!we(f,d)||d.cpuTime<f.cpuTime){o.set(i,0);continue}let u=(d.cpuTime-f.cpuTime)/c*100;o.set(i,Math.min(100,Math.round(u*10)/10))}}return t=s,o},hasBaseline(){return t!==void 0}}}function be(e){return Buffer.from(e,"utf16le").toString("base64")}function B(e={}){let t=["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand"];return new Promise((n,r)=>{(0,L.execFile)("powershell",[...t,be($e(e))],{...me,encoding:"utf8"},(s,o)=>{if(s){r(s);return}try{n(he(o))}catch{r(new Error("Could not read the process list returned by PowerShell."))}})})}var H={maxBuffer:10*1024*1024};function Ie(e){return new Promise((t,n)=>{let r=e.env?{...H,env:{...process.env,...e.env}}:H;(0,C.execFile)(e.executable,e.args,r,(s,o)=>{if(s){n(s);return}t(o)})})}var T=U(),q=F(),ye=250;function Se(e,t,n){return e.processes.map(r=>{let s=I(r.path),o={id:r.id,pid:r.parentId,cpu:t.get(r.id)??0,mem:r.mem,type:s,path:r.path,processName:r.name,appName:s==="app"?y(r.path,r.name):void 0};return r.startedAt&&(o.startedAt=r.startedAt),e.notRespondingProcessIds.has(r.id)&&(o.isNotResponding=!0),n&&(o.gpu=n.get(r.id)??0),o})}async function z(){if(l){let n=await B({baselineMs:T.hasBaseline()?void 0:ye});n.baseline&&T.update(n.baseline),n.gpuBaseline&&q.update(n.gpuBaseline);let r=n.gpu?q.update(n.gpu):void 0;return Se(n,T.update(n),r)}return(await Ie(N())).split(`
`).map(W).filter(Boolean).filter(n=>n?.processName).map(n=>{let r=n.path||"",s=n.processName||"",o=I(r);return{id:n.id||0,pid:n.pid||0,cpu:n.cpu||0,mem:n.mem||0,type:o,path:r,processName:s,appName:o==="app"?y(r,s):void 0}}).filter(n=>n.processName!=="")}async function j(e){return(await z()).find(t=>t.id===e)}var $=e=>`kill-process.confirmed-kill.${e}`;async function Te(e,t){try{t?await m.LocalStorage.setItem($(e),t):await m.LocalStorage.removeItem($(e))}catch{}}async function Ce(e){try{let t=await m.LocalStorage.getItem($(e));return await m.LocalStorage.removeItem($(e)),typeof t=="string"?t:void 0}catch{return}}function Re(e,t){let n=r=>r.trim().toLowerCase().replace(/\.exe$/,"");return n(e)===n(t)}async function X(e){if(!p(e.id))throw new Error("A process ID must be a positive whole number.");let t=e.processName?`${e.processName} `:"",n={success:!0,message:`Killed process: ${t}(PID: ${e.id})`};if(l){let r=await j(e.id);if(!r)throw new Error(`No running process has PID ${e.id}.`);if(e.processName&&!Re(e.processName,r.processName))throw new Error(`PID ${e.id} now belongs to "${r.processName}", not "${e.processName}". List the processes again.`);if(v(await Ce(e.id),r.startedAt))throw new Error(`PID ${e.id} belongs to a different process than the one that was confirmed. List the processes again.`);let{outcome:s}=await h({targets:[{id:r.id,startedAt:r.startedAt}],force:e.force??!1});if(s==="killed"||s==="not-found")return n;throw new Error(s==="still-running"?`${t}(PID: ${e.id}) was asked to close and is still running. Use force to end it.`:`${t}(PID: ${e.id}) could not be ended. Windows requires administrator rights for it.`)}return new Promise((r,s)=>{let o=b(e.id,e.force);(0,V.exec)(o,a=>{if(a){let c=S("kill",e.force||!1),i=new Error(`${c.title}: ${a.message}`);s(i);return}r(n)})})}var xe=async e=>{let t=p(e.id)?await j(e.id).catch(()=>{}):void 0,n=t?.processName??e.processName,r=t?.path||e.path;l&&p(e.id)&&await Te(e.id,t?.startedAt);let s=[];return n&&s.push({name:"Process Name",value:n}),s.push({name:"PID",value:String(e.id)}),r&&s.push({name:"Path",value:r}),n&&k(n)?(s.push({name:"Warning",value:"The system depends on this process. Ending it can crash it or end your session."}),{style:m.Action.Style.Destructive,info:s}):{info:s}};0&&(module.exports={confirmation});
