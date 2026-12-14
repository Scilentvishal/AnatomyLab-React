$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
$mutex = $null
$server = $null
try {
    $exe = $env:ANATOMYLAB_EXECUTABLE
    $dir = Split-Path -Parent $exe
    if (-not (Test-Path -LiteralPath (Join-Path $dir 'web/index.html'))) { throw 'Application assets are missing. Run the installer again.' }
    $created = $false
    $mutex = [Threading.Mutex]::new($true, 'Local\AnatomyLab3D.Desktop', [ref]$created)
    if (-not $created) { [void][Windows.Forms.MessageBox]::Show('AnatomyLab is already running. Switch to its window.', 'AnatomyLab 3D'); return }
    Add-Type -Language CSharp -TypeDefinition @'
__SERVER_CS__
'@
    $server = [AnatomyLabServer]::new((Join-Path $dir 'web'))
    $url = 'http://127.0.0.1:' + $server.Port + '/?desktop=1'
    $paths = @()
    foreach ($base in @(${env:ProgramFiles(x86)}, $env:ProgramFiles, $env:LOCALAPPDATA)) {
        if ($base) { $paths += Join-Path $base 'Microsoft\Edge\Application\msedge.exe'; $paths += Join-Path $base 'Google\Chrome\Application\chrome.exe' }
    }
    $browser = $paths | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
    if ($browser) {
        $profile = Join-Path $env:LOCALAPPDATA 'AnatomyLab3D\BrowserProfile'
        [void][IO.Directory]::CreateDirectory($profile)
        $browserArgs = @(('--app=' + $url), ('--user-data-dir="' + $profile + '"'), '--no-first-run', '--disable-background-mode')
        $process = Start-Process -FilePath $browser -ArgumentList $browserArgs -PassThru
        $process.WaitForExit()
    } else {
        Start-Process $url
        [void][Windows.Forms.MessageBox]::Show('AnatomyLab is open in your browser. Press OK only when you finish studying.', 'AnatomyLab 3D')
    }
} catch {
    [void][Windows.Forms.MessageBox]::Show($_.Exception.Message,'AnatomyLab error')
} finally {
    if ($server) { $server.Dispose() }
    if ($mutex) { if ($created) { $mutex.ReleaseMutex() }; $mutex.Dispose() }
}
