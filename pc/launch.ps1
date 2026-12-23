# Opens "Alwan Qamar" full screen on a Windows laptop, and keeps a tiny helper beside it until the game is closed.
# The helper listens on 127.0.0.1 only (this computer). It does two things that a web page cannot do by itself:
#   GET /pen     a live line that tells the game when the button on the side of the pen is pressed, also while the pen is in the air
#   GET /cast    sends the screen to the TV and stops it again (GET /status says whether that is possible)
$ErrorActionPreference = 'SilentlyContinue'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$tvName = 'Smart TV'
if (Test-Path "$dir\tv.txt") { $t = (Get-Content "$dir\tv.txt" -Raw).Trim(); if ($t) { $tvName = $t } }
$profileDir = "$dir\profile"
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | ? { Test-Path $_ } | Select -First 1
$url = 'file:///' + ($dir -replace '\\', '/') + '/index.html'
function App { Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | ? { $_.CommandLine -like "*$profileDir*" -and $_.CommandLine -notlike '*--type=*' } | Select -First 1 }

# already open? bring it forward. Still closing from the last time? wait until it is gone
for ($i = 0; $i -lt 20 -and ($a = App); $i++) {
  if ((Get-Process -Id $a.ProcessId).MainWindowHandle -ne 0) {
    if (-not (New-Object -ComObject WScript.Shell).AppActivate([int]$a.ProcessId)) { Start-Process $edge -ArgumentList "--user-data-dir=`"$profileDir`"", "--app=$url" }
    exit
  }
  Start-Sleep -Milliseconds 400
}

$flags = @("--app=$url", '--start-fullscreen', "--user-data-dir=`"$profileDir`"", '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', '--overscroll-history-navigation=0', '--disable-pinch', '--disable-features=Translate,msEdgeSidebar,msUndersideButton')
if (Test-Path "$dir\flags.txt") { $flags += (Get-Content "$dir\flags.txt" | ? { $_ -match '^--' }) }
$proc = Start-Process $edge -ArgumentList $flags -PassThru

# the two small programs: ready made if possible, otherwise compiled now
$castReady = $false; $penReady = $false; $ErrorActionPreference = 'Stop'
try { Add-Type -Path "$dir\lib\Interop.UIAutomationClient.dll"; try { Add-Type -Path "$dir\lib\QamarCast.dll" } catch { Add-Type -TypeDefinition (Get-Content "$dir\castui.cs" -Raw) -ReferencedAssemblies "$dir\lib\Interop.UIAutomationClient.dll" }; [CastUi]::SetProcessDPIAware() | Out-Null; $castReady = $true } catch {}
try { try { Add-Type -Path "$dir\lib\QamarPen.dll" } catch { Add-Type -TypeDefinition (Get-Content "$dir\penbutton.cs" -Raw) }; [PenButton]::Start(); $penReady = $true } catch {}
$ErrorActionPreference = 'SilentlyContinue'
$casting = $false; $live = New-Object System.Collections.ArrayList; $presses = 0; $end = 0; $held = 0

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, 47321)
$listener.ExclusiveAddressUse = $true
$up = $false; for ($i = 0; $i -lt 40 -and -not $up; $i++) { try { $listener.Start(); $up = $true } catch { Start-Sleep -Milliseconds 300 } } # the helper of the last visit may still be closing
if (-not $up) { exit }
$head = "Access-Control-Allow-Origin: *`r`nAccess-Control-Allow-Private-Network: true`r`nAccess-Control-Allow-Local-Network: true`r`nCache-Control: no-store`r`n"
function Tell($text) { $b = [Text.Encoding]::UTF8.GetBytes($text); foreach ($c in @($live)) { try { $c.GetStream().Write($b, 0, $b.Length) } catch { $live.Remove($c); try { $c.Close() } catch {} } } }

$started = Get-Date; $check = $started.AddSeconds(4); $beat = $started
while ($true) {
  $now = Get-Date
  if ($now -gt $check) { # is the game still open?
    $check = $now.AddSeconds(2)
    if (-not $proc -or $proc.HasExited) { $a = App; if ($a) { $proc = Get-Process -Id $a.ProcessId } else { break } }
  }
  if ($penReady -and $live.Count) {
    $p = [PenButton]::Presses; if ($p -ne $presses) { $presses = $p; Tell "data: side`n`n" }
    $q = [PenButton]::Held; if ($q -ne $held) { $held = $q; if (-not $q) { Tell "data: free`n`n" } }
    $e = [PenButton]::End; if ($e -ne $end) { $end = $e; if ($e) { Tell "data: end`n`n" } else { Tell "data: tip`n`n" } }
    if (($now - $beat).TotalSeconds -gt 8) { $beat = $now; Tell ":`n`n" }
  } elseif ($penReady) { $presses = [PenButton]::Presses }
  if (-not $listener.Pending()) { Start-Sleep -Milliseconds 15; continue }
  $c = $listener.AcceptTcpClient(); $c.NoDelay = $true; $hold = $false
  try {
    $s = $c.GetStream(); $s.ReadTimeout = 1500
    $rd = New-Object System.IO.StreamReader($s)
    $line = $rd.ReadLine()
    while (($h = $rd.ReadLine()) -and $h -ne '') { }
    if ($line -match '^GET /pen') {
      $b = [Text.Encoding]::UTF8.GetBytes("HTTP/1.1 200 OK`r`nContent-Type: text/event-stream`r`n${head}Connection: keep-alive`r`n`r`nretry: 1500`n`ndata: hello`n`n"); $s.Write($b, 0, $b.Length); $s.Flush()
      if ($penReady) { [void]$live.Add($c); $hold = $true }
    } else {
      $res = @{ ok = $castReady; casting = $casting; pen = $penReady }
      if ($line -match '^GET /cast' -and $castReady) {
        $r = [CastUi]::Toggle($tvName, $true)
        if ($r -eq 'on') { $casting = $true } elseif ($r -eq 'off') { $casting = $false }
        $res = @{ ok = ($r -notlike 'fail*'); casting = $casting; result = $r; pen = $penReady }
      } elseif ($line -match '^GET /status' -and $penReady) { $res.side = [PenButton]::Presses; $res.kinds = [PenButton]::Seen }
      $body = ($res | ConvertTo-Json -Compress)
      $b = [Text.Encoding]::UTF8.GetBytes("HTTP/1.1 200 OK`r`nContent-Type: application/json`r`n${head}Content-Length: $([Text.Encoding]::UTF8.GetByteCount($body))`r`nConnection: close`r`n`r`n$body"); $s.Write($b, 0, $b.Length); $s.Flush()
    }
  } catch {} finally { if (-not $hold) { $c.Close() } }
}
$listener.Stop()
if ($penReady) { Set-Content "$dir\pen-last.txt" "$(Get-Date -Format 'yyyy-MM-dd HH:mm') side button presses: $([PenButton]::Presses), kinds of reports: $([PenButton]::Seen)" -Encoding UTF8 }
# still sending to the TV when the game was closed? stop it
if ($casting -and $castReady) { [CastUi]::Toggle($tvName, $true) | Out-Null }
