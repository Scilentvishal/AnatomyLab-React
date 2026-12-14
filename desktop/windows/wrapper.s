.intel_syntax noprefix
.section .text
.global image_start, entry, rdata_start, idata_start, data_start, data_end
.global imports_start, imports_end, iat_start, iat_end, reloc_start, reloc_end
image_start:
entry:
    sub rsp, 0x58
    xor ecx, ecx
    lea rdx, [rip+module_path]
    mov r8d, 32768
    call qword ptr [rip+imp_GetModuleFileNameW]
    test eax, eax
    jz fail
    cmp eax, 32768
    jae fail
    lea rcx, [rip+env_name]
    lea rdx, [rip+module_path]
    call qword ptr [rip+imp_SetEnvironmentVariableW]
    test eax, eax
    jz fail
    lea rcx, [rip+powershell_path]
    mov edx, 1024
    call qword ptr [rip+imp_GetSystemDirectoryW]
    test eax, eax
    jz fail
    cmp eax, 970
    jae fail
    lea rdx, [rip+powershell_path]
    lea rdx, [rdx+rax*2]
    lea rcx, [rip+ps_suffix]
copy_suffix:
    mov ax, word ptr [rcx]
    mov word ptr [rdx], ax
    add rcx, 2
    add rdx, 2
    test ax, ax
    jne copy_suffix
    lea r8, [rip+command]
    lea r9, [rip+command_buffer]
copy_command:
    mov ax, word ptr [r8]
    mov word ptr [r9], ax
    add r8, 2
    add r9, 2
    test ax, ax
    jne copy_command
    lea rcx, [rip+powershell_path]
    lea rdx, [rip+command_buffer]
    xor r8d, r8d
    xor r9d, r9d
    mov qword ptr [rsp+32], 0
    mov qword ptr [rsp+40], 0x08000000
    mov qword ptr [rsp+48], 0
    mov qword ptr [rsp+56], 0
    lea rax, [rip+startup_info]
    mov dword ptr [rax], 104
    mov qword ptr [rsp+64], rax
    lea rax, [rip+process_info]
    mov qword ptr [rsp+72], rax
    call qword ptr [rip+imp_CreateProcessW]
    test eax, eax
    jz fail
    mov rcx, qword ptr [rip+process_info]
    call qword ptr [rip+imp_CloseHandle]
    mov rcx, qword ptr [rip+process_info+8]
    call qword ptr [rip+imp_CloseHandle]
    xor ecx, ecx
    call qword ptr [rip+imp_ExitProcess]
fail:
    xor ecx, ecx
    lea rdx, [rip+error_text]
    lea r8, [rip+title_text]
    mov r9d, 0x10
    call qword ptr [rip+imp_MessageBoxW]
    mov ecx, 1
    call qword ptr [rip+imp_ExitProcess]
.balign 4096,0
rdata_start:
env_name: .incbin "env_name.bin"
ps_suffix: .incbin "ps_suffix.bin"
error_text: .incbin "error_text.bin"
title_text: .incbin "title_text.bin"
command: .incbin "command.bin"
.balign 4096,0
idata_start:
.macro rva label
    .long \label - image_start + 0x1000
.endm
.macro rva64 label
    .quad \label - image_start + 0x1000
.endm
imports_start:
    rva kernel_ilt
    .long 0,0
    rva kernel_name
    rva kernel_iat
    rva user_ilt
    .long 0,0
    rva user_name
    rva user_iat
    .long 0,0,0,0,0
imports_end:
.balign 8,0
kernel_ilt:
    rva64 hint_GetModuleFileNameW
    rva64 hint_SetEnvironmentVariableW
    rva64 hint_GetSystemDirectoryW
    rva64 hint_ExitProcess
    rva64 hint_CreateProcessW
    rva64 hint_CloseHandle
    .quad 0
user_ilt:
    rva64 hint_MessageBoxW
    .quad 0
iat_start:
kernel_iat:
imp_GetModuleFileNameW: rva64 hint_GetModuleFileNameW
imp_SetEnvironmentVariableW: rva64 hint_SetEnvironmentVariableW
imp_GetSystemDirectoryW: rva64 hint_GetSystemDirectoryW
imp_ExitProcess: rva64 hint_ExitProcess
imp_CreateProcessW: rva64 hint_CreateProcessW
imp_CloseHandle: rva64 hint_CloseHandle
    .quad 0
user_iat:
imp_MessageBoxW: rva64 hint_MessageBoxW
    .quad 0
iat_end:
kernel_name: .asciz "KERNEL32.dll"
user_name: .asciz "USER32.dll"
.balign 2,0
hint_GetModuleFileNameW: .short 0; .asciz "GetModuleFileNameW"
.balign 2,0
hint_SetEnvironmentVariableW: .short 0; .asciz "SetEnvironmentVariableW"
.balign 2,0
hint_GetSystemDirectoryW: .short 0; .asciz "GetSystemDirectoryW"
.balign 2,0
hint_ExitProcess: .short 0; .asciz "ExitProcess"
.balign 2,0
hint_CreateProcessW: .short 0; .asciz "CreateProcessW"
.balign 2,0
hint_CloseHandle: .short 0; .asciz "CloseHandle"
.balign 2,0
hint_MessageBoxW: .short 0; .asciz "MessageBoxW"
.balign 4,0
reloc_start:
    .long 0x1000,12
    .short 0,0
reloc_end:
.balign 4096,0
data_start:
module_path: .zero 65536
powershell_path: .zero 2048
command_buffer: .zero 65536
.balign 8,0
startup_info: .zero 104
process_info: .zero 24
data_end:
