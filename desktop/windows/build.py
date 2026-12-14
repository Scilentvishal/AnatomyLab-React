"""Reproducible x64 Win32 desktop bootstrapper builder.
Requires Python 3 and GNU binutils (as, nm, objcopy) on Linux/WSL.
The installed program uses only Windows PowerShell/.NET and Edge or Chrome.
All PowerShell/C# implementation is in adjacent source files.
"""
import argparse
import base64
import hashlib
import io
import pathlib
import struct
import subprocess
import tempfile
import zipfile

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
ALIGNMENT = 4096
FILE_ALIGNMENT = 512

def align(n, size):
    return (n + size - 1) // size * size

def utf16(text):
    return (text + '\0').encode('utf-16-le')

def run(*args, cwd):
    return subprocess.check_output(args, cwd=cwd)

def wrapper(script):
    encoded = base64.b64encode(script.encode('utf-16-le')).decode('ascii')
    command = 'powershell.exe -NoLogo -NoProfile -NonInteractive -WindowStyle Hidden -EncodedCommand ' + encoded
    assert len(command) < 30000, 'Windows command line exceeds safe limit'
    with tempfile.TemporaryDirectory() as tmp:
        work = pathlib.Path(tmp)
        strings = {
            'env_name': 'ANATOMYLAB_EXECUTABLE',
            'ps_suffix': r'\WindowsPowerShell\v1.0\powershell.exe',
            'error_text': 'AnatomyLab could not start Windows PowerShell. Windows 10 or 11 with Windows PowerShell 5.1 is required.',
            'title_text': 'AnatomyLab 3D',
            'command': command,
        }
        for name, content in strings.items():
            (work / (name + '.bin')).write_bytes(utf16(content))
        run('as','--64','-o','wrapper.o',str(HERE/'wrapper.s'),cwd=tmp)
        syms = {}
        for line in run('nm','-n','wrapper.o',cwd=tmp).decode().splitlines():
            parts = line.split()
            if len(parts) == 3:
                syms[parts[2]] = int(parts[0],16)
        run('objcopy','-O','binary','-j','.text','wrapper.o','wrapper.bin',cwd=tmp)
        raw = (work/'wrapper.bin').read_bytes()
    # No external toolchain or hidden native launcher code. The Win32 loader
    # supplies the imported system API functions; all code uses RIP-relative addresses.
    def rva(name):
        return 0x1000 + syms[name]
    def span(start,end):
        return syms[end]-syms[start]
    segments = [
        (b'.text',0,syms['rdata_start'],0x60000020,True),
        (b'.rdata',syms['rdata_start'],syms['idata_start'],0x40000040,True),
        (b'.idata',syms['idata_start'],syms['data_start'],0xC0000040,True),
        (b'.data',syms['data_start'],syms['data_end'],0xC0000080,False),
    ]
    peoff = 0x80
    headers_size = align(peoff+4+20+240+len(segments)*40,FILE_ALIGNMENT)
    sections = bytearray()
    data = bytearray()
    sizes = []
    for name, start, end, flags, initialized in segments:
        virtual_size=end-start
        rawsize=align(virtual_size,FILE_ALIGNMENT) if initialized else 0
        offset=headers_size+len(data) if initialized else 0
        sections += struct.pack('<8sIIIIIIHHI',name,virtual_size,0x1000+start,rawsize,offset,0,0,0,0,flags)
        if initialized:
            data += raw[start:end].ljust(rawsize,b'\0')
        sizes.append(rawsize)
    dos = bytearray(peoff); dos[0:2]=b'MZ'; struct.pack_into('<I',dos,0x3c,peoff)
    coff=struct.pack('<HHIIIHH',0x8664,len(segments),0,0,0,240,0x0022)
    image_size=align(0x1000+syms['data_end'],ALIGNMENT)
    opt=struct.pack('<HBBIIIIIQIIHHHHHHIIIIHHQQQQII',
        0x20b,1,0,sizes[0],sizes[1]+sizes[2],span('data_start','data_end'),
        rva('entry'),0x1000,0x140000000,ALIGNMENT,FILE_ALIGNMENT,
        6,0,0,1,6,0,0,image_size,headers_size,0,2,0x8160,
        0x100000,0x1000,0x100000,0x1000,0,16)
    assert len(opt)==112
    directories=[(0,0)]*16
    directories[1]=(rva('imports_start'),span('imports_start','imports_end'))
    directories[5]=(rva('reloc_start'),span('reloc_start','reloc_end'))
    directories[12]=(rva('iat_start'),span('iat_start','iat_end'))
    opt+=b''.join(struct.pack('<II',*d) for d in directories)
    headers=(bytes(dos)+b'PE\0\0'+coff+opt+sections).ljust(headers_size,b'\0')
    return headers+data

def build(dist, output):
    if not (dist/'index.html').is_file():
        raise SystemExit('Run npm run build before packaging (dist/index.html missing).')
    launcher = (HERE/'launcher.ps1').read_text().replace('__SERVER_CS__',(HERE/'server.cs').read_text().rstrip())
    app = wrapper(launcher)
    uninstall = wrapper((HERE/'uninstall.ps1').read_text())
    archive = io.BytesIO()
    with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('AnatomyLab.exe',app)
        z.writestr('Uninstall.exe',uninstall)
        z.writestr('AnatomyLab-3D.install','AnatomyLab 3D 0.2.0\n')
        z.write(ROOT/'src-tauri/icons/icon.ico','AnatomyLab.ico')
        for file in sorted(dist.rglob('*')):
            if file.is_file():
                z.write(file,'web/'+file.relative_to(dist).as_posix())
    payload = archive.getvalue()
    script = (HERE/'installer.ps1').read_text().replace('__PAYLOAD_SIZE__',str(len(payload))).replace('__PAYLOAD_HASH__',hashlib.sha256(payload).hexdigest().upper())
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_bytes(wrapper(script)+payload)
    print(output, output.stat().st_size, 'bytes; payload SHA256',hashlib.sha256(payload).hexdigest())
    return payload

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--dist',type=pathlib.Path,default=ROOT/'dist')
    p.add_argument('--output',type=pathlib.Path,default=ROOT/'AnatomyLab_Setup_Win64.exe')
    a=p.parse_args()
    build(a.dist.resolve(),a.output.resolve())
