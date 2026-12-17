/**
 * PowerShell clipboard watcher used by the Host half on Windows.
 *
 * The child prints one ASCII `READY` line, then one `TEXT <base64 UTF-8>` line
 * per new clipboard text, or one
 * `IMAGE <base64 path> <base64 thumb> <width> <height>` line per new clipboard
 * image. Base64 keeps newlines, non-ASCII content and paths off the protocol
 * framing. The loop exits when its DSH parent disappears, so a crashed or
 * killed app does not leave an orphan polling the clipboard.
 */

export const WATCHER_SCRIPT = `
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class DshClipboardProbe {
  [DllImport("user32.dll")] public static extern uint GetClipboardSequenceNumber();
}
"@
try { Add-Type -AssemblyName System.Drawing } catch { }
try { Add-Type -AssemblyName System.Windows.Forms } catch { }
[Console]::OutputEncoding = [System.Text.Encoding]::ASCII
[Console]::Out.WriteLine('READY')
[Console]::Out.Flush()
$parentPid = 0
if ($env:DSH_TEXT_LIBRARY_PARENT_PID) {
  [int]::TryParse($env:DSH_TEXT_LIBRARY_PARENT_PID, [ref]$parentPid) | Out-Null
}
$staging = $env:DSH_TEXT_LIBRARY_IMAGE_STAGING
if ($staging) {
  try { New-Item -ItemType Directory -Force -Path $staging | Out-Null } catch { $staging = '' }
}
$lastSequence = [DshClipboardProbe]::GetClipboardSequenceNumber()
$ticks = 0
while ($true) {
  Start-Sleep -Milliseconds 450
  $ticks++
  if ($parentPid -gt 0 -and ($ticks % 8) -eq 0) {
    if (-not (Get-Process -Id $parentPid -ErrorAction SilentlyContinue)) { break }
  }
  try { $sequence = [DshClipboardProbe]::GetClipboardSequenceNumber() } catch { continue }
  if ($sequence -eq $lastSequence) { continue }
  $lastSequence = $sequence

  $image = $null
  try { $image = Get-Clipboard -Format Image -ErrorAction Stop } catch { }
  if ($null -ne $image -and $staging) {
    $full = ''
    $thumb = ''
    $width = 0
    $height = 0
    try {
      $width = [int]$image.Width
      $height = [int]$image.Height
      $stamp = [DateTime]::Now.ToString('yyyyMMdd-HHmmss')
      $id = [guid]::NewGuid().ToString('N').Substring(0, 8)
      $base = 'dsh-shot-' + $stamp + '-' + $id
      $full = Join-Path $staging ($base + '.png')
      $image.Save($full, [System.Drawing.Imaging.ImageFormat]::Png)
      if ($width -gt 0 -and $height -gt 0) {
        try {
          $max = 480.0
          $scale = [Math]::Min(1.0, $max / [double]$width)
          $tw = [Math]::Max(1, [int][Math]::Round($width * $scale))
          $th = [Math]::Max(1, [int][Math]::Round($height * $scale))
          $thumb = Join-Path $staging ($base + '-thumb.jpg')
          $bmp = New-Object System.Drawing.Bitmap($tw, $th)
          $graphics = [System.Drawing.Graphics]::FromImage($bmp)
          $graphics.Clear([System.Drawing.Color]::White)
          $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
          $graphics.DrawImage($image, 0, 0, $tw, $th)
          $bmp.Save($thumb, [System.Drawing.Imaging.ImageFormat]::Jpeg)
          $graphics.Dispose()
          $bmp.Dispose()
        } catch {
          $thumb = ''
        }
      }
      $image.Dispose()
      $image = $null
      $fullB64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($full))
      $thumbB64 = ''
      if ($thumb) {
        $thumbB64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($thumb))
      }
      $line = 'IMAGE' + [char]9 + $fullB64 + [char]9 + $thumbB64 + [char]9 + $width + [char]9 + $height
      [Console]::Out.WriteLine($line)
      [Console]::Out.Flush()
      continue
    } catch {
      if ($null -ne $image) { $image.Dispose() }
      continue
    }
  }
  if ($null -ne $image) { $image.Dispose() }

  $text = $null
  for ($attempt = 0; $attempt -lt 6; $attempt++) {
    try {
      $text = Get-Clipboard -Raw -Format Text -ErrorAction Stop
      break
    } catch {
      Start-Sleep -Milliseconds 75
    }
  }
  if ($null -eq $text) { continue }
  if ([string]::IsNullOrWhiteSpace($text)) { continue }
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($text)
  [Console]::Out.WriteLine('TEXT ' + [Convert]::ToBase64String($bytes))
  [Console]::Out.Flush()
}
`
