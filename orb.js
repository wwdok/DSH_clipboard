/**
 * External Windows desktop orb, spawned by the Host. It is a separate topmost
 * WPF window, so it can live outside the DSH window and above other
 * applications. The Host communicates with it via tiny files:
 * `orb-click.json` for open/hide commands, `orb-ready` for readiness and
 * `orb-appearance.json` for persisted opacity/size preferences. The orb reads
 * the library state file for its visibility.
 */

export const ORB_SCRIPT = `
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class DshOrbWin32 {
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr value);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint flags);
  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint flags, UIntPtr extraInfo);
}
"@
try { [DshOrbWin32]::SetProcessDpiAwarenessContext([IntPtr](-4)) | Out-Null } catch { }
try { Add-Type -AssemblyName PresentationFramework } catch { }
try { Add-Type -AssemblyName PresentationCore } catch { }
try { Add-Type -AssemblyName WindowsBase } catch { }

$script:stateFile = $env:DSH_TEXT_LIBRARY_STATE_FILE
$script:clickFile = $env:DSH_TEXT_LIBRARY_ORB_CLICK
$script:positionFile = $env:DSH_TEXT_LIBRARY_ORB_POSITION
$script:readyFile = $env:DSH_TEXT_LIBRARY_ORB_READY
$script:appearanceFile = $env:DSH_TEXT_LIBRARY_ORB_APPEARANCE
$script:utf8 = [System.Text.UTF8Encoding]::new($false)
$script:parentPid = 0
if ($env:DSH_TEXT_LIBRARY_PARENT_PID) {
  [int]::TryParse($env:DSH_TEXT_LIBRARY_PARENT_PID, [ref]$script:parentPid) | Out-Null
}
$script:sizeKey = 'medium'
$script:opacityKey = 'medium'

$script:xaml = @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Width="104" Height="104" WindowStyle="None" AllowsTransparency="True"
        Background="Transparent" Topmost="True" ShowInTaskbar="False"
        ResizeMode="NoResize" ShowActivated="False" Focusable="False"
        Title="Clipboard Orb">
  <Window.Resources>
    <LinearGradientBrush x:Key="BallFill" StartPoint="0,0" EndPoint="1,1">
      <GradientStop Color="#F3E1BD" Offset="0"/>
      <GradientStop Color="#D9BD8A" Offset="0.5"/>
      <GradientStop Color="#BD995F" Offset="1"/>
    </LinearGradientBrush>
    <LinearGradientBrush x:Key="RimFill" StartPoint="0,0" EndPoint="1,1">
      <GradientStop Color="#FFF6DC" Offset="0"/>
      <GradientStop Color="#D8B77F" Offset="0.48"/>
      <GradientStop Color="#9D733F" Offset="1"/>
    </LinearGradientBrush>
    <LinearGradientBrush x:Key="GlyphFill" StartPoint="0,0" EndPoint="1,1">
      <GradientStop Color="#4E3A25" Offset="0"/>
      <GradientStop Color="#7A5936" Offset="1"/>
    </LinearGradientBrush>
    <RadialGradientBrush x:Key="Gloss" GradientOrigin="0.27,0.18" Center="0.27,0.18" RadiusX="0.86" RadiusY="0.86">
      <GradientStop Color="#80FFFDF2" Offset="0"/>
      <GradientStop Color="#22FFFDF2" Offset="0.34"/>
      <GradientStop Color="#00FFFDF2" Offset="0.74"/>
    </RadialGradientBrush>
    <DrawingBrush x:Key="PaperGrain" TileMode="Tile" Viewport="0,0,18,18" ViewportUnits="Absolute" Stretch="None">
      <DrawingBrush.Drawing>
        <DrawingGroup>
          <GeometryDrawing Brush="#246B4F2F">
            <GeometryDrawing.Geometry><EllipseGeometry Center="2,3" RadiusX="0.55" RadiusY="0.55"/></GeometryDrawing.Geometry>
          </GeometryDrawing>
          <GeometryDrawing Brush="#1C6B4F2F">
            <GeometryDrawing.Geometry><EllipseGeometry Center="9,7" RadiusX="0.4" RadiusY="0.4"/></GeometryDrawing.Geometry>
          </GeometryDrawing>
          <GeometryDrawing Brush="#206B4F2F">
            <GeometryDrawing.Geometry><EllipseGeometry Center="5,13" RadiusX="0.5" RadiusY="0.5"/></GeometryDrawing.Geometry>
          </GeometryDrawing>
          <GeometryDrawing Brush="#1E6B4F2F">
            <GeometryDrawing.Geometry><RectangleGeometry Rect="12,2,3,0.32"/></GeometryDrawing.Geometry>
          </GeometryDrawing>
          <GeometryDrawing Brush="#166B4F2F">
            <GeometryDrawing.Geometry><RectangleGeometry Rect="0,9,2,0.3"/></GeometryDrawing.Geometry>
          </GeometryDrawing>
          <GeometryDrawing Brush="#1A6B4F2F">
            <GeometryDrawing.Geometry><RectangleGeometry Rect="10,14,4,0.28"/></GeometryDrawing.Geometry>
          </GeometryDrawing>
        </DrawingGroup>
      </DrawingBrush.Drawing>
    </DrawingBrush>
    <DropShadowEffect x:Key="Shadow" Color="#33230F" BlurRadius="20" ShadowDepth="5" Opacity="0.36"/>
  </Window.Resources>
  <Grid x:Name="Root" Background="{x:Null}" RenderTransformOrigin="0.5,0.5">
    <Ellipse x:Name="Glow" Width="78" Height="78" HorizontalAlignment="Center" VerticalAlignment="Center"
             Fill="#2E9B7B4E" Effect="{StaticResource Shadow}" IsHitTestVisible="True"/>
    <Ellipse x:Name="Rim" Width="70" Height="70" HorizontalAlignment="Center" VerticalAlignment="Center"
             Stroke="{StaticResource RimFill}" StrokeThickness="1.3" Fill="Transparent" IsHitTestVisible="False"/>
    <Ellipse x:Name="Ball" Width="64" Height="64" HorizontalAlignment="Center" VerticalAlignment="Center"
             Fill="{StaticResource BallFill}" Stroke="#99FFF8E8" StrokeThickness="1"
             Effect="{StaticResource Shadow}" RenderTransformOrigin="0.5,0.5">
      <Ellipse.RenderTransform>
        <ScaleTransform x:Name="BallScale" ScaleX="1" ScaleY="1"/>
      </Ellipse.RenderTransform>
    </Ellipse>
    <Ellipse Width="64" Height="64" HorizontalAlignment="Center" VerticalAlignment="Center"
             Fill="{StaticResource PaperGrain}" IsHitTestVisible="False"/>
    <Ellipse Width="57" Height="57" HorizontalAlignment="Center" VerticalAlignment="Center"
             Fill="{StaticResource Gloss}" IsHitTestVisible="False"/>
    <Viewbox Width="32" Height="32" HorizontalAlignment="Center" VerticalAlignment="Center" IsHitTestVisible="False">
      <Canvas Width="24" Height="24">
        <Path Data="M8,4 H17 A3,3 0 0 1 20,7 V16" Stroke="{StaticResource GlyphFill}" StrokeThickness="1.65"
              StrokeStartLineCap="Round" StrokeEndLineCap="Round" StrokeLineJoin="Round" Fill="Transparent"/>
        <Path Data="M5,8 H14 A3,3 0 0 1 17,11 V18 A3,3 0 0 1 14,21 H8 A3,3 0 0 1 5,18 Z"
              Stroke="{StaticResource GlyphFill}" StrokeThickness="1.65"
              StrokeStartLineCap="Round" StrokeEndLineCap="Round" StrokeLineJoin="Round" Fill="#1A6B4F2F"/>
        <Path Data="M8.5,12 H13.5 M8.5,15.5 H12.5" Stroke="{StaticResource GlyphFill}" StrokeThickness="1.45"
              StrokeStartLineCap="Round" StrokeEndLineCap="Round"/>
        <Path Data="M19.2,3.2 L19.9,5.1 L21.8,5.8 L19.9,6.5 L19.2,8.4 L18.5,6.5 L16.6,5.8 L18.5,5.1 Z"
              Fill="#C9863B"/>
      </Canvas>
    </Viewbox>
  </Grid>
</Window>
'@

$script:reader = [System.Xml.XmlReader]::Create([System.IO.StringReader]::new($script:xaml))
$script:window = [System.Windows.Markup.XamlReader]::Load($script:reader)
$script:root = $script:window.FindName('Root')
$script:ball = $script:window.FindName('Ball')
$script:ballScale = $script:ball.RenderTransform

if ($script:appearanceFile -and (Test-Path $script:appearanceFile)) {
  try {
    $savedAppearance = Get-Content -Raw -Encoding UTF8 $script:appearanceFile | ConvertFrom-Json
    if ($savedAppearance.size -in @('large', 'medium', 'small')) { $script:sizeKey = [string]$savedAppearance.size }
    if ($savedAppearance.opacity -in @('high', 'medium', 'low')) { $script:opacityKey = [string]$savedAppearance.opacity }
  } catch { }
}

function Get-OrbSizeScale {
  switch ($script:sizeKey) {
    'large' { return 1.0 }
    'small' { return 0.72 }
    default { return 0.85 }
  }
}

function Get-OrbOpacity {
  switch ($script:opacityKey) {
    'high' { return 0.3 }
    'low' { return 0.7 }
    default { return 0.5 }
  }
}

function Save-OrbPosition {
  try {
    $payload = @{ left = [Math]::Round($script:window.Left, 2); top = [Math]::Round($script:window.Top, 2) } | ConvertTo-Json -Compress
    [IO.File]::WriteAllText($script:positionFile, $payload, $script:utf8)
  } catch { }
}

function Save-OrbAppearance {
  try {
    $payload = @{ size = $script:sizeKey; opacity = $script:opacityKey } | ConvertTo-Json -Compress
    [IO.File]::WriteAllText($script:appearanceFile, $payload, $script:utf8)
  } catch { }
}

function Clamp-OrbWindow {
  $screenLeft = [System.Windows.SystemParameters]::VirtualScreenLeft
  $screenTop = [System.Windows.SystemParameters]::VirtualScreenTop
  $screenWidth = [System.Windows.SystemParameters]::VirtualScreenWidth
  $screenHeight = [System.Windows.SystemParameters]::VirtualScreenHeight
  $script:window.Left = [Math]::Max($screenLeft, [Math]::Min($script:window.Left, $screenLeft + $screenWidth - $script:window.Width))
  $script:window.Top = [Math]::Max($screenTop, [Math]::Min($script:window.Top, $screenTop + $screenHeight - $script:window.Height))
}

function Apply-OrbAppearance([bool]$keepCenter) {
  $oldWidth = $script:window.Width
  $oldHeight = $script:window.Height
  $centerX = $script:window.Left + $oldWidth / 2
  $centerY = $script:window.Top + $oldHeight / 2
  $scale = Get-OrbSizeScale
  $newSize = 104 * $scale
  $script:root.LayoutTransform = [System.Windows.Media.ScaleTransform]::new($scale, $scale)
  $script:window.Width = $newSize
  $script:window.Height = $newSize
  $script:window.Opacity = Get-OrbOpacity
  if ($keepCenter) {
    $script:window.Left = $centerX - $newSize / 2
    $script:window.Top = $centerY - $newSize / 2
    Clamp-OrbWindow
    Save-OrbPosition
  }
}

function Write-OrbCommand([string]$action) {
  try {
    $payload = @{ action = $action; at = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() } | ConvertTo-Json -Compress
    [IO.File]::WriteAllText($script:clickFile, $payload, $script:utf8)
  } catch { }
}

function Focus-DshWindow {
  try {
    $process = Get-Process | Where-Object { $_.MainWindowHandle -ne 0 -and $_.ProcessName -like 'DeepSeek Harness*' } | Sort-Object StartTime -Descending | Select-Object -First 1
    if ($null -ne $process) {
      if ([DshOrbWin32]::IsIconic($process.MainWindowHandle)) {
        [void][DshOrbWin32]::ShowWindow($process.MainWindowHandle, 9)
      } else {
        [void][DshOrbWin32]::ShowWindow($process.MainWindowHandle, 5)
      }
      [DshOrbWin32]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero)
      [void][DshOrbWin32]::SetForegroundWindow($process.MainWindowHandle)
      [DshOrbWin32]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
    }
  } catch { }
}

function Open-OrbLibrary {
  Write-OrbCommand 'open'
  Focus-DshWindow
}

function Hide-Orb {
  Write-OrbCommand 'hide'
  try { $script:window.Hide() } catch { }
}

function Update-OrbMenuChecks {
  foreach ($key in $script:sizeItems.Keys) { $script:sizeItems[$key].IsChecked = ($key -eq $script:sizeKey) }
  foreach ($key in $script:opacityItems.Keys) { $script:opacityItems[$key].IsChecked = ($key -eq $script:opacityKey) }
}

$script:menu = New-Object System.Windows.Controls.ContextMenu
$openItem = New-Object System.Windows.Controls.MenuItem
$openItem.Header = '打开剪贴板'
$openItem.Add_Click({ Open-OrbLibrary })
[void]$script:menu.Items.Add($openItem)
[void]$script:menu.Items.Add((New-Object System.Windows.Controls.Separator))

$sizeMenu = New-Object System.Windows.Controls.MenuItem
$sizeMenu.Header = '大小'
$script:sizeItems = @{}
foreach ($option in @(@('large', '大'), @('medium', '中'), @('small', '小'))) {
  $item = New-Object System.Windows.Controls.MenuItem
  $item.Header = $option[1]
  $item.Tag = $option[0]
  $item.IsCheckable = $true
  $item.Add_Click({
    param($sender, $event)
    $script:sizeKey = [string]$sender.Tag
    Apply-OrbAppearance $true
    Save-OrbAppearance
    Update-OrbMenuChecks
  })
  [void]$sizeMenu.Items.Add($item)
  $script:sizeItems[$option[0]] = $item
}
[void]$script:menu.Items.Add($sizeMenu)

$opacityMenu = New-Object System.Windows.Controls.MenuItem
$opacityMenu.Header = '透明度'
$script:opacityItems = @{}
foreach ($option in @(@('high', '高透明度'), @('medium', '中透明度'), @('low', '低透明度'))) {
  $item = New-Object System.Windows.Controls.MenuItem
  $item.Header = $option[1]
  $item.Tag = $option[0]
  $item.IsCheckable = $true
  $item.Add_Click({
    param($sender, $event)
    $script:opacityKey = [string]$sender.Tag
    $script:window.Opacity = Get-OrbOpacity
    Save-OrbAppearance
    Update-OrbMenuChecks
  })
  [void]$opacityMenu.Items.Add($item)
  $script:opacityItems[$option[0]] = $item
}
[void]$script:menu.Items.Add($opacityMenu)
[void]$script:menu.Items.Add((New-Object System.Windows.Controls.Separator))

$hideItem = New-Object System.Windows.Controls.MenuItem
$hideItem.Header = '隐藏悬浮球'
$hideItem.Add_Click({ Hide-Orb })
[void]$script:menu.Items.Add($hideItem)
$script:menu.Add_Opened({ Update-OrbMenuChecks })
$script:root.ContextMenu = $script:menu
$script:window.ContextMenu = $script:menu
$script:ball.ToolTip = '左键打开剪贴板 · 拖动移动 · 右键设置'

$script:window.WindowStartupLocation = [System.Windows.WindowStartupLocation]::Manual
Apply-OrbAppearance $false
$area = [System.Windows.SystemParameters]::WorkArea
$left = $area.Right - $script:window.Width - 20
$top = $area.Bottom - $script:window.Height - 20
if ($script:positionFile -and (Test-Path $script:positionFile)) {
  try {
    $saved = Get-Content -Raw -Encoding UTF8 $script:positionFile | ConvertFrom-Json
    $left = [double]$saved.left
    $top = [double]$saved.top
  } catch { }
}
$script:window.Left = $left
$script:window.Top = $top
Clamp-OrbWindow
Update-OrbMenuChecks

$script:pressed = $false
$script:dragging = $false
$script:down = [System.Windows.Point]::new(0, 0)

$script:window.Add_PreviewMouseLeftButtonDown({
  param($sender, $event)
  $script:pressed = $true
  $script:dragging = $false
  $script:down = $event.GetPosition($script:window)
})
$script:window.Add_PreviewMouseMove({
  param($sender, $event)
  if (-not $script:pressed -or $script:dragging) { return }
  if ($event.LeftButton -ne [System.Windows.Input.MouseButtonState]::Pressed) {
    $script:pressed = $false
    return
  }
  $point = $event.GetPosition($script:window)
  if ([Math]::Abs($point.X - $script:down.X) -gt 6 -or [Math]::Abs($point.Y - $script:down.Y) -gt 6) {
    $script:dragging = $true
    $script:pressed = $false
    try { $script:window.DragMove() } catch { }
    Save-OrbPosition
    $script:dragging = $false
  }
})
$script:window.Add_PreviewMouseLeftButtonUp({
  param($sender, $event)
  if ($script:pressed -and -not $script:dragging) {
    $script:pressed = $false
    Open-OrbLibrary
  }
})

$script:ball.Add_MouseEnter({
  param($sender, $event)
  $script:ballScale.ScaleX = 1.045
  $script:ballScale.ScaleY = 1.045
})
$script:ball.Add_MouseLeave({
  param($sender, $event)
  $script:ballScale.ScaleX = 1
  $script:ballScale.ScaleY = 1
})

$script:updateTimer = New-Object System.Windows.Threading.DispatcherTimer
$script:updateTimer.Interval = [TimeSpan]::FromMilliseconds(700)
$script:updateTimer.Add_Tick({
  try {
    if (-not (Test-Path $script:stateFile)) { return }
    $state = Get-Content -Raw -Encoding UTF8 $script:stateFile | ConvertFrom-Json
    if ($null -ne $state.settings -and $state.settings.showFloatingButton -eq $false) {
      $script:window.Close()
    }
  } catch { }
})
$script:updateTimer.Start()

$script:parentTimer = New-Object System.Windows.Threading.DispatcherTimer
$script:parentTimer.Interval = [TimeSpan]::FromMilliseconds(2000)
$script:parentTimer.Add_Tick({
  if ($script:parentPid -gt 0) {
    try {
      $null = Get-Process -Id $script:parentPid -ErrorAction Stop
    } catch {
      $script:window.Close()
    }
  }
})
$script:parentTimer.Start()

$script:window.Add_Loaded({
  try {
    $helper = [System.Windows.Interop.WindowInteropHelper]::new($script:window)
    [void][DshOrbWin32]::SetWindowPos($helper.Handle, [IntPtr](-1), 0, 0, 0, 0, 0x0013)
    if ($script:readyFile) {
      $info = @{
        ready = $true
        left = $script:window.Left
        top = $script:window.Top
        width = $script:window.ActualWidth
        height = $script:window.ActualHeight
        visible = $script:window.IsVisible
        opacity = $script:window.Opacity
        size = $script:sizeKey
      } | ConvertTo-Json -Compress
      [IO.File]::WriteAllText($script:readyFile, $info, $script:utf8)
    }
  } catch { }
})

try {
  $null = $script:window.ShowDialog()
} finally {
  try {
    if ($script:readyFile) { Remove-Item -Force $script:readyFile -ErrorAction SilentlyContinue }
  } catch { }
}
`
