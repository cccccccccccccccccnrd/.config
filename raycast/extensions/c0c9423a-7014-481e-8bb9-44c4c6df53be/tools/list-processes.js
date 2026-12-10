"use strict";var f=Object.defineProperty;var M=Object.getOwnPropertyDescriptor;var K=Object.getOwnPropertyNames;var L=Object.prototype.hasOwnProperty;var G=(e,t)=>{for(var r in t)f(e,r,{get:t[r],enumerable:!0})},D=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of K(t))!L.call(e,s)&&s!==r&&f(e,s,{get:()=>t[s],enumerable:!(n=M(t,s))||n.enumerable});return e};var B=e=>D(f({},"__esModule",{value:!0}),e);var ne={};G(ne,{default:()=>O});module.exports=B(ne);var h=require("child_process");var w=process.platform,b=w==="darwin",p=w==="win32",F={LC_ALL:"en_US.UTF-8"};function y(){return{executable:"ps",args:["-eo","pid,ppid,pcpu,rss,comm"],env:F}}function S(e){let t=e.trim();if(!t)return null;let r=t.match(/(\d+)\s+(\d+)\s+(\d+[.|,]\d+)\s+(\d+)\s+(.*)/);if(!r)return null;let[,n,s,o,c,a]=r;return{id:parseInt(n),pid:parseInt(s),cpu:parseFloat(o),mem:parseInt(c),path:a,processName:a.match(/[^/]*$/)?.[0]??""}}function I(e){return e.replace(/^\\\\\?\\UNC\\/i,"\\\\").replace(/^\\\\\?\\(?=[A-Za-z]:\\)/,"")}function g(e){if(b)return e.includes(".prefPane")?"prefPane":e.includes(".app/")?"app":"binary";if(p){let t=e.toLowerCase();return t.endsWith(".exe")&&(t.includes("program files")||t.includes("applications"))?"app":"binary"}return"binary"}function $(e,t){return b?e.match(/(?<=\/)[^/]+(?=\.app\/)/)?.[0]:p?t.replace(/\.exe$/i,""):t}var x=require("child_process"),E=require("os");var U={maxBuffer:20*1024*1024,windowsHide:!0},H=new Set(["dwm"]),q=`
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
`;function z(e={}){let t=Math.round(e.baselineMs??0),r=t>0?`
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
$gpuBaseline = Read-Gpu`:"",n=t>0?`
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
$gpuBaseline = $null${r}
$windows = @()
try {
  Add-Type -TypeDefinition @'
${q}
'@
  $windows = @([KillProcessWindows]::Scan())
} catch { $windows = @() }${n}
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
`}function m(e){return e==null?[]:Array.isArray(e)?e:[e]}function V(e){return e.charCodeAt(0)===65279?e.slice(1):e}function T(e){return e.replace(/\.[^.]*$/,"")||e}function C(e){let t=Number(e);return e===void 0||e===""||!Number.isFinite(t)?void 0:t/1e4}function j(e){let t=JSON.parse(V(e).trim()),r=[],n=new Map;for(let i of m(t.p)){if(typeof i?.pid!="number"||!i.name)continue;let l=T(i.name);n.set(i.pid,l),r.push({id:i.pid,parentId:i.ppid??0,name:l,mem:Math.round((i.mem??0)/1024),path:I(i.path??""),cpuTime:i.time??0,startedAt:String(i.start??"")})}let s=new Set,o=new Set;for(let i of m(t.w)){let[l,u]=String(i).split(":"),d=Number(l);!Number.isInteger(d)||!n.has(d)||(s.add(d),u==="1"&&!H.has((n.get(d)??"").toLowerCase())&&o.add(d))}let c={takenAt:C(t.t)??Date.now(),processes:r,windowProcessIds:s,notRespondingProcessIds:o,gpu:R(t.g),gpuBaseline:R(t.gb)},a=C(t.b?.t);return t.b&&a!==void 0&&(c.baseline={takenAt:a,processes:m(t.b.p).flatMap(i=>typeof i?.pid=="number"&&i.name?[{id:i.pid,name:T(i.name),cpuTime:i.time??0,startedAt:String(i.start??"")}]:[])}),c}function R(e){let t=Number(e?.t);if(!e||!Number.isFinite(t)||t<=0)return;let r=new Map;for(let n of m(e.e)){let s=String(n).lastIndexOf("|"),o=Number(String(n).slice(s+1));s>0&&Number.isFinite(o)&&r.set(String(n).slice(0,s),o)}return{takenAt:t,engines:r}}function A(){let e;return{update(t){let r=new Map,n=e?t.takenAt-e.takenAt:0;if(e&&n>0)for(let[s,o]of t.engines){let c=Number(s.match(/^pid_(\d+)_/)?.[1]),a=e.engines.get(s)??0;if(!Number.isInteger(c)||o<a)continue;let i=Math.min(100,Math.round((o-a)/n*1e3)/10);i>(r.get(c)??0)&&r.set(c,i)}return e=t,r}}}function X(e,t){return e.startedAt||t.startedAt?e.startedAt===t.startedAt:e.name===t.name}function v(e=(0,E.cpus)().length){let t,r=Math.max(1,e);return{update(n){let s={takenAt:n.takenAt,timeByProcess:new Map(n.processes.map(a=>[a.id,{name:a.name,cpuTime:a.cpuTime,startedAt:a.startedAt}]))},o=new Map,c=t?s.takenAt-t.takenAt:0;if(t&&c>0){let a=c*1e4*r;for(let[i,l]of s.timeByProcess){let u=t.timeByProcess.get(i);if(!u||!X(u,l)||l.cpuTime<u.cpuTime){o.set(i,0);continue}let d=(l.cpuTime-u.cpuTime)/a*100;o.set(i,Math.min(100,Math.round(d*10)/10))}}return t=s,o},hasBaseline(){return t!==void 0}}}function J(e){return Buffer.from(e,"utf16le").toString("base64")}function k(e={}){let t=["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand"];return new Promise((r,n)=>{(0,x.execFile)("powershell",[...t,J(z(e))],{...U,encoding:"utf8"},(s,o)=>{if(s){n(s);return}try{r(j(o))}catch{n(new Error("Could not read the process list returned by PowerShell."))}})})}var _={maxBuffer:10*1024*1024};function Z(e){return new Promise((t,r)=>{let n=e.env?{..._,env:{...process.env,...e.env}}:_;(0,h.execFile)(e.executable,e.args,n,(s,o)=>{if(s){r(s);return}t(o)})})}var P=v(),N=A(),Y=250;function Q(e,t,r){return e.processes.map(n=>{let s=g(n.path),o={id:n.id,pid:n.parentId,cpu:t.get(n.id)??0,mem:n.mem,type:s,path:n.path,processName:n.name,appName:s==="app"?$(n.path,n.name):void 0};return n.startedAt&&(o.startedAt=n.startedAt),e.notRespondingProcessIds.has(n.id)&&(o.isNotResponding=!0),r&&(o.gpu=r.get(n.id)??0),o})}async function W(){if(p){let r=await k({baselineMs:P.hasBaseline()?void 0:Y});r.baseline&&P.update(r.baseline),r.gpuBaseline&&N.update(r.gpuBaseline);let n=r.gpu?N.update(r.gpu):void 0;return Q(r,P.update(r),n)}return(await Z(y())).split(`
`).map(S).filter(Boolean).filter(r=>r?.processName).map(r=>{let n=r.path||"",s=r.processName||"",o=g(n);return{id:r.id||0,pid:r.pid||0,cpu:r.cpu||0,mem:r.mem||0,type:o,path:n,processName:s,appName:o==="app"?$(n,s):void 0}}).filter(r=>r.processName!=="")}var ee=(e,t="mem",r="desc")=>[...e].sort((n,s)=>{let o=n[t],c=s[t];if(o===c)return 0;if(o===void 0)return 1;if(c===void 0)return-1;let a=o<c?-1:1;return r==="desc"?-a:a}),te=(e,t)=>t?.length?e.filter(r=>{let n=`${r.path} ${r.processName} ${r.appName||""}`.toLowerCase();return t.some(s=>n.includes(s.toLowerCase()))}):e,re=(e,t)=>{if(e.length===0&&t?.length)throw new Error(`No processes found matching "${t.join(", ")}"`)};async function O(e){let t=(await W()).map(n=>({...n,startedAt:void 0})),r=te(t,e?.searchTerm);return re(r,e?.searchTerm),ee(r,e?.sortBy,e?.sortOrder)}
