$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
try {
    $target = Join-Path $env:LOCALAPPDATA 'Programs\AnatomyLab3D'
    if ((Split-Path -Parent $env:ANATOMYLAB_EXECUTABLE) -ne $target -or -not (Test-Path -LiteralPath (Join-Path $target 'AnatomyLab-3D.install'))) { throw 'This is not the installed AnatomyLab uninstaller.' }
    $appMutex = $null
    try { $appMutex = [Threading.Mutex]::OpenExisting('Local\AnatomyLab3D.Desktop') } catch [Threading.WaitHandleCannotBeOpenedException] {}
    if ($appMutex) { $appMutex.Dispose(); throw 'Close AnatomyLab completely before uninstalling.' }
    if ([Windows.Forms.MessageBox]::Show('Remove AnatomyLab 3D? Your local study profile will be retained.', 'AnatomyLab Uninstall','YesNo') -ne 'Yes') { return }
    $shell = New-Object -ComObject WScript.Shell
    foreach ($folder in @([Environment]::GetFolderPath('Programs'), [Environment]::GetFolderPath('DesktopDirectory'))) {
        if ($folder) {
            $path = Join-Path $folder 'AnatomyLab 3D.lnk'
            if ((Test-Path -LiteralPath $path) -and ($shell.CreateShortcut($path).TargetPath -eq (Join-Path $target 'AnatomyLab.exe'))) { Remove-Item -LiteralPath $path -Force }
        }
    }
    Set-Location $env:LOCALAPPDATA
    Remove-Item -LiteralPath $target -Recurse -Force
    Remove-Item -LiteralPath 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\AnatomyLab3D' -Recurse -Force -ErrorAction SilentlyContinue
    [void][Windows.Forms.MessageBox]::Show('AnatomyLab 3D was removed.', 'AnatomyLab Uninstall')
} catch { [void][Windows.Forms.MessageBox]::Show($_.Exception.Message,'AnatomyLab Uninstall error') }
