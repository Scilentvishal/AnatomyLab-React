$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.IO.Compression.FileSystem
$stage = $null; $backup = $null; $zip = $null; $mutex = $null
try {
    $created = $false
    $mutex = [Threading.Mutex]::new($true, 'Local\AnatomyLab3D.Setup', [ref]$created)
    if (-not $created) { throw 'Another AnatomyLab installation is in progress.' }
    $parent = Join-Path $env:LOCALAPPDATA 'Programs'
    $target = Join-Path $parent 'AnatomyLab3D'
    $marker = 'AnatomyLab-3D.install'
    if (Test-Path -LiteralPath $target) {
        if (-not (Test-Path -LiteralPath (Join-Path $target $marker))) { throw 'The destination exists but is not an AnatomyLab installation. Setup will not modify it.' }
        if ([Windows.Forms.MessageBox]::Show('AnatomyLab is already installed. Close it before updating. Continue?', 'AnatomyLab Setup', 'YesNo') -ne 'Yes') { return }
        $appMutex = $null
        try { $appMutex = [Threading.Mutex]::OpenExisting('Local\AnatomyLab3D.Desktop') } catch [Threading.WaitHandleCannotBeOpenedException] {}
        if ($appMutex) { $appMutex.Dispose(); throw 'Close AnatomyLab completely before updating.' }
    } else {
        if ([Windows.Forms.MessageBox]::Show('Install AnatomyLab 3D for your Windows account? A Start menu shortcut and desktop shortcut will be created. No administrator privileges are required.', 'AnatomyLab Setup', 'YesNo') -ne 'Yes') { return }
    }
    [void][IO.Directory]::CreateDirectory($parent)
    $stage = Join-Path $parent ('AnatomyLab3D.setup-' + [Guid]::NewGuid().ToString('N'))
    $zip = "$stage.zip"
    $inputFile = [IO.File]::OpenRead($env:ANATOMYLAB_EXECUTABLE)
    try {
        $size = __PAYLOAD_SIZE__
        [void]$inputFile.Seek(-$size, [IO.SeekOrigin]::End)
        $outFile = [IO.File]::Create($zip)
        try { $inputFile.CopyTo($outFile) } finally { $outFile.Dispose() }
    } finally { $inputFile.Dispose() }
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $zip).Hash -ne '__PAYLOAD_HASH__') { throw 'The installer payload is damaged. Download it again.' }
    [IO.Compression.ZipFile]::ExtractToDirectory($zip,$stage)
    if (-not (Test-Path -LiteralPath (Join-Path $stage 'web/index.html'))) { throw 'The package is incomplete.' }
    if (Test-Path -LiteralPath $target) {
        $backup = Join-Path $parent ('AnatomyLab3D.backup-' + [Guid]::NewGuid().ToString('N'))
        Move-Item -LiteralPath $target -Destination $backup
    }
    try { Move-Item -LiteralPath $stage -Destination $target } catch {
        if ($backup -and (Test-Path -LiteralPath $backup)) { Move-Item -LiteralPath $backup -Destination $target; $backup=$null }
        throw
    }
    $shell = New-Object -ComObject WScript.Shell
    $programs = [Environment]::GetFolderPath('Programs')
    $desktop = [Environment]::GetFolderPath('DesktopDirectory')
    foreach ($folder in @($programs, $desktop)) {
        if ($folder) {
            $link = $shell.CreateShortcut((Join-Path $folder 'AnatomyLab 3D.lnk'))
            $link.TargetPath = Join-Path $target 'AnatomyLab.exe'
            $link.WorkingDirectory = $target
            $link.IconLocation = (Join-Path $target 'AnatomyLab.ico') + ',0'
            $link.Save()
        }
    }
    $key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\AnatomyLab3D'
    [void](New-Item -Path $key -Force)
    foreach ($prop in @{DisplayName='AnatomyLab 3D'; DisplayVersion='0.2.0'; InstallLocation=$target; DisplayIcon=(Join-Path $target 'AnatomyLab.ico'); UninstallString=('"' + (Join-Path $target 'Uninstall.exe') + '"')}.GetEnumerator()) {
        [void](New-ItemProperty -Path $key -Name $prop.Key -Value $prop.Value -PropertyType String -Force)
    }
    [void](New-ItemProperty -Path $key -Name NoModify -Value 1 -PropertyType DWord -Force)
    [void](New-ItemProperty -Path $key -Name NoRepair -Value 1 -PropertyType DWord -Force)
    if ($backup) { Remove-Item -LiteralPath $backup -Recurse -Force; $backup=$null }
    if ([Windows.Forms.MessageBox]::Show('Installation complete. Open AnatomyLab now?', 'AnatomyLab Setup', 'YesNo') -eq 'Yes') { Start-Process -FilePath (Join-Path $target 'AnatomyLab.exe') }
} catch { [void][Windows.Forms.MessageBox]::Show($_.Exception.Message, 'AnatomyLab Setup error') }
finally {
    if ($zip -and (Test-Path -LiteralPath $zip)) { Remove-Item -LiteralPath $zip -Force -ErrorAction SilentlyContinue }
    if ($stage -and (Test-Path -LiteralPath $stage)) { Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue }
    if ($mutex) { if ($created) { $mutex.ReleaseMutex() }; $mutex.Dispose() }
}
