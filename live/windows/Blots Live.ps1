# The Windows app: a small window that runs the game server and opens the host screen.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
# If anything goes wrong before the window is up, say so instead of vanishing.
trap { [void][System.Windows.Forms.MessageBox]::Show("Blots Live couldn't start: $($_.Exception.Message)", 'Blots Live'); exit 1 }
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$data = Join-Path $env:LOCALAPPDATA 'Blots Live'

$first = $false
$only = New-Object System.Threading.Mutex($true, 'Local\BlotsLiveGame', [ref]$first)
if (-not $first) { [void][System.Windows.Forms.MessageBox]::Show('Blots Live is already open. Look for its window on the taskbar.', 'Blots Live'); exit }

[void](New-Item -ItemType Directory -Force -Path $data)

$script:port = 0; $script:quitting = $false; $script:server = $null; $script:line = $null; $script:trouble = $null
function Open-Host { if ($script:port) { Start-Process "http://localhost:$($script:port)/teacher" } }

$form = New-Object System.Windows.Forms.Form
$form.Text = 'Blots Live'; $form.ClientSize = New-Object System.Drawing.Size(380, 330); $form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'FixedSingle'; $form.MaximizeBox = $false
$form.BackColor = [System.Drawing.Color]::FromArgb(18, 13, 43); $form.ForeColor = [System.Drawing.Color]::White
$form.Font = New-Object System.Drawing.Font('Segoe UI', 10)
try { $form.Icon = New-Object System.Drawing.Icon((Join-Path $here 'icon.ico')) } catch { }
$picture = New-Object System.Windows.Forms.PictureBox
$picture.SetBounds(134, 22, 112, 112); $picture.SizeMode = 'Zoom'
try { $picture.Image = [System.Drawing.Image]::FromFile((Join-Path $here 'icon.png')) } catch { }
$title = New-Object System.Windows.Forms.Label
$title.Text = 'Blots Live'; $title.Font = New-Object System.Drawing.Font('Segoe UI', 20, [System.Drawing.FontStyle]::Bold); $title.TextAlign = 'MiddleCenter'; $title.SetBounds(10, 138, 360, 42)
$status = New-Object System.Windows.Forms.Label
$status.Text = 'Starting...'; $status.TextAlign = 'MiddleCenter'; $status.ForeColor = [System.Drawing.Color]::FromArgb(200, 195, 220); $status.SetBounds(20, 182, 340, 60)
function New-Button([string]$Text, [int]$X, [int]$Width, [int]$Y, [scriptblock]$Do) {
  $b = New-Object System.Windows.Forms.Button
  $b.Text = $Text; $b.SetBounds($X, $Y, $Width, 34); $b.FlatStyle = 'Flat'; $b.BackColor = [System.Drawing.Color]::FromArgb(58, 48, 104); $b.FlatAppearance.BorderSize = 0
  $b.Add_Click($Do); $b
}
$open = New-Button 'Open teacher window' 110 160 246 { Open-Host }
$open.Enabled = $false; $open.BackColor = [System.Drawing.Color]::FromArgb(200, 50, 160)
$folder = New-Button 'Students join' 30 155 288 { $status.Text = 'Open a class first. The code and QR show on the teacher screen.' }
$shortcut = New-Button 'Add to desktop' 195 155 288 {
  try {
    $link = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Blots Live.lnk'))
    $link.TargetPath = Join-Path (Split-Path -Parent $here) 'Blots Live.cmd'; $link.WorkingDirectory = Split-Path -Parent $here
    $link.IconLocation = Join-Path $here 'icon.ico'; $link.WindowStyle = 7; $link.Save()
    $status.Text = 'Added to your desktop.'
  } catch { $status.Text = "The shortcut couldn't be made." }
}
$form.Controls.AddRange(@($picture, $title, $status, $open, $folder, $shortcut)); $form.AcceptButton = $open

function Start-Game {
  $node = Join-Path $here 'node.exe'
  if (-not (Test-Path $node)) { $found = Get-Command node.exe -ErrorAction SilentlyContinue; if ($found) { $node = $found.Source } else { $status.Text = 'Blots Live needs Node.js, which is free. Install it from nodejs.org, then open Blots Live again.'; return } }
  $how = New-Object System.Diagnostics.ProcessStartInfo
  $how.FileName = $node; $how.Arguments = 'server.js'; $how.WorkingDirectory = Join-Path $here 'game'
  $how.UseShellExecute = $false; $how.CreateNoWindow = $true
  $how.RedirectStandardInput = $true; $how.RedirectStandardOutput = $true; $how.RedirectStandardError = $true
  foreach ($key in 'PORT', 'HOST_PASSWORD', 'PUBLIC_URL', 'NODE_OPTIONS') { $how.EnvironmentVariables.Remove($key) }
  $how.EnvironmentVariables['DATA_DIR'] = $data
  $how.EnvironmentVariables['IN_APP'] = '1' # the server stops by itself if this window goes away
  $script:server = [System.Diagnostics.Process]::Start($how)
  $script:line = $script:server.StandardOutput.ReadLineAsync()
  $script:trouble = $script:server.StandardError.ReadLineAsync()
}

# Both outputs are read all the time, so the server never has to wait for us.
$watch = New-Object System.Windows.Forms.Timer
$watch.Interval = 200
$watch.Add_Tick({
  if (-not $script:server) { return }
  while ($script:line -and $script:line.IsCompleted) {
    $text = $script:line.Result
    if ($null -eq $text) { $script:line = $null; break }
    if (-not $script:port -and $text -match 'ready on port (\d+)') {
      $script:port = [int]$Matches[1]; $open.Enabled = $true
      $status.Text = 'Ready. Keep this open while you play.'
      Open-Host
    }
    $script:line = $script:server.StandardOutput.ReadLineAsync()
  }
  while ($script:trouble -and $script:trouble.IsCompleted) {
    $text = $script:trouble.Result
    if ($null -eq $text) { $script:trouble = $null; break }
    try { Add-Content -Path (Join-Path $data 'problems.txt') -Value "$(Get-Date -Format s)  $text" } catch { }
    $script:trouble = $script:server.StandardError.ReadLineAsync()
  }
  if ($script:server.HasExited -and -not $script:quitting) { $watch.Stop(); $open.Enabled = $false; $status.Text = 'The game stopped. Close Blots Live and open it again.' }
})

# Keep the computer awake while the window is open.
try { $awake = Add-Type -Name Awake -Namespace BlotsLive -PassThru -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint flags);' } catch { $awake = $null }
$form.Add_Shown({
  $form.WindowState = 'Normal'; $form.Activate()
  if ($awake) { [void]$awake::SetThreadExecutionState([uint32]2147483649) }
  try { Start-Game; $watch.Start() } catch { $status.Text = "Blots Live couldn't start: $($_.Exception.Message)" }
})
$form.Add_FormClosing({
  $script:quitting = $true; $watch.Stop()
  if ($script:server -and -not $script:server.HasExited) {
    try { $script:server.StandardInput.Close() } catch { }
    if (-not $script:server.WaitForExit(2000)) { $script:server.Kill() }
  }
})
[void]$form.ShowDialog()
$only.ReleaseMutex()
