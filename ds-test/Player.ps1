$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class Win {
 [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left,Top,Right,Bottom; }
 [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h,out RECT r);
 [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr h,int n);
 [DllImport("user32.dll")] public static extern int SetWindowLong(IntPtr h,int n,int v);
 [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h,IntPtr a,int x,int y,int w,int z,uint f);
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int k);
 [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
 [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h,int n);
 [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
}
'@
[void][Win]::SetProcessDPIAware()
$cfg=Get-Content -Raw (Join-Path $PSScriptRoot 'player.json') | ConvertFrom-Json
$url=[string]$cfg.url
if(!$url -or $url -eq 'PASTE_DS_TEST_LCD_URL'){ $url=Read-Host 'Paste full DS-TEST LCD URL (including player parameters)' }
$uri=[Uri]$url
if(!$uri.IsAbsoluteUri -or $uri.Scheme -notin @('http','https') -or $url.Contains('"')){throw 'Invalid LCD URL'}
$b=New-Object System.UriBuilder($uri); $q=$b.Query.TrimStart('?'); $b.Query=($q+'&nativePlayer=1').TrimStart('&'); $url=$b.Uri.AbsoluteUri
$chrome=@("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object {Test-Path $_} | Select-Object -First 1
if(!$chrome){throw 'Chrome not found'}
$profile=Join-Path $env:LOCALAPPDATA 'LobbyDisplay_R667'
$mutex=New-Object System.Threading.Mutex($false,'Local\LobbyDisplay_R667')
if(!$mutex.WaitOne(0)){throw 'Player already running'}
try {
$p=Start-Process $chrome -ArgumentList @('--no-first-run', '--no-default-browser-check', "--user-data-dir=`"$profile`"", "--app=`"$url`"", '--window-size=1000,650') -PassThru
$h=[IntPtr]::Zero
for($i=0;$i -lt 120;$i++){Start-Sleep -Milliseconds 250; $p.Refresh(); if($p.HasExited){break}; if($p.MainWindowHandle -ne 0){$h=$p.MainWindowHandle;break}}
if($h -eq 0){throw 'Dedicated Chrome window not found. Close previous player and retry.'}
[void][Win]::ShowWindow($h,9)
$style=[Win]::GetWindowLong($h,-16); $r=New-Object Win+RECT; [void][Win]::GetWindowRect($h,[ref]$r)
$full=$false; $lastEsc=$false; $lastF11=$false; $lastTitle=''
function Set-Mode([bool]$on){
 if($on){$script:r=New-Object Win+RECT; [void][Win]::GetWindowRect($h,[ref]$script:r); $s=[System.Windows.Forms.Screen]::FromHandle($h).Bounds; [void][Win]::SetWindowLong($h,-16,($style -band (-bnot 0x00CF0000))); [void][Win]::SetWindowPos($h,[IntPtr](-1),$s.X,$s.Y,$s.Width,$s.Height,0x30)}
 else{[void][Win]::SetWindowLong($h,-16,$style); [void][Win]::SetWindowPos($h,[IntPtr](-1),$r.Left,$r.Top,($r.Right-$r.Left),($r.Bottom-$r.Top),0x30)}
 $script:full=$on
}
[void][Win]::SetWindowPos($h,[IntPtr](-1),0,0,0,0,0x13)
if($cfg.fullscreen){Set-Mode $true}
while([Win]::IsWindow($h)){
 $p.Refresh(); $title=$p.MainWindowTitle
 if($title -ne $lastTitle){if($title -match 'LCD667-FULL-'){if(!$full){Set-Mode $true}} elseif($title -match 'LCD667-CLOSE-'){[void]$p.CloseMainWindow();break}; $lastTitle=$title}
 $esc=([Win]::GetAsyncKeyState(27) -band 0x8000) -ne 0; $f11=([Win]::GetAsyncKeyState(122) -band 0x8000) -ne 0
 if([Win]::GetForegroundWindow() -eq $h){if($esc -and !$lastEsc -and $full){Set-Mode $false}}
 $lastEsc=$esc; $lastF11=$f11
 [void][Win]::SetWindowPos($h,[IntPtr](-1),0,0,0,0,0x13)
 Start-Sleep -Milliseconds 100
}
} finally { $mutex.ReleaseMutex();$mutex.Dispose() }
