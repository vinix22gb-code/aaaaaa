// XRC Activator - Web App para ativar funções no PC

const commandSelect = document.getElementById('commandSelect');
const activateBtn = document.getElementById('activateBtn');
const statusDiv = document.getElementById('status');
const connectionStatus = document.getElementById('connectionStatus');
const connectionText = document.getElementById('connectionText');

// Configuração
const CONFIG = {
    // Tenta detectar IP automaticamente ou use IP fixo
    PC_IP: localStorage.getItem('pc_ip') || 'localhost',
    PC_PORT: localStorage.getItem('pc_port') || '8080',
    // Timeout para requisições
    TIMEOUT: 5000
};

// Mapeamento de comandos
const commandMap = {
    'hd': 'hd',
    '1': '1',
    '2': '2',
    '3': '3',
    '6': '6',
    '20': '20',
    '21': '21',
    '22': '22',
    'all': 'all'
};

// Função para mostrar status
function showStatus(message, type = 'info') {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.style.display = 'block';
}

// Função para verificar conexão com PC
async function checkConnection() {
    try {
        const response = await fetch(`http://${CONFIG.PC_IP}:${CONFIG.PC_PORT}/ping`, {
            method: 'GET',
            mode: 'no-cors',
            cache: 'no-cache'
        });
        
        connectionStatus.style.display = 'block';
        connectionText.textContent = '✅ Conectado ao PC';
        connectionText.style.color = '#4CAF50';
        return true;
    } catch (error) {
        connectionStatus.style.display = 'block';
        connectionText.textContent = '⚠️ PC não encontrado. Usando método alternativo.';
        connectionText.style.color = '#FF9800';
        return false;
    }
}

// Função principal para ativar
async function activate() {
    const selectedCommand = commandSelect.value;
    const command = commandMap[selectedCommand] || selectedCommand;
    
    activateBtn.disabled = true;
    activateBtn.textContent = '⏳ Processando...';
    
    showStatus('⏳ Enviando comando...', 'info');
    
    try {
        // Método 1: Tentar via API HTTP (se PC tiver servidor)
        if (await tryHTTPActivation(command)) {
            showStatus('✅ Comando enviado via HTTP!', 'success');
            activateBtn.disabled = false;
            activateBtn.textContent = '🚀 Ativar no PC';
            return;
        }
        
        // Método 2: Tentar via WebSocket (se disponível)
        if (await tryWebSocketActivation(command)) {
            showStatus('✅ Comando enviado via WebSocket!', 'success');
            activateBtn.disabled = false;
            activateBtn.textContent = '🚀 Ativar no PC';
            return;
        }
        
        // Método 3: Download arquivo para copiar manualmente
        downloadActivationFile(command);
        
    } catch (error) {
        console.error('Erro:', error);
        showStatus('❌ Erro: ' + error.message, 'error');
        activateBtn.disabled = false;
        activateBtn.textContent = '🚀 Ativar no PC';
    }
}

// Método 1: HTTP API
async function tryHTTPActivation(command) {
    try {
        // Para HD-Player, envia script especial
        if (command === 'hd') {
            const script = createHDPlayerScript();
            const encoded = btoa(unescape(encodeURIComponent(script)));
            
            const response = await fetch(`http://${CONFIG.PC_IP}:${CONFIG.PC_PORT}/activate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    command: 'hd',
                    data: encoded
                }),
                mode: 'no-cors'
            });
            
            return true; // Assume sucesso se não deu erro
        } else {
            const response = await fetch(`http://${CONFIG.PC_IP}:${CONFIG.PC_PORT}/activate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    command: command
                }),
                mode: 'no-cors'
            });
            
            return true;
        }
    } catch (error) {
        return false; // Falhou, tenta próximo método
    }
}

// Método 2: WebSocket
async function tryWebSocketActivation(command) {
    return new Promise((resolve) => {
        try {
            const ws = new WebSocket(`ws://${CONFIG.PC_IP}:${CONFIG.PC_PORT}/ws`);
            
            ws.onopen = () => {
                if (command === 'hd') {
                    const script = createHDPlayerScript();
                    const encoded = btoa(unescape(encodeURIComponent(script)));
                    ws.send(JSON.stringify({ command: 'hd', data: encoded }));
                } else {
                    ws.send(JSON.stringify({ command: command }));
                }
                ws.close();
                resolve(true);
            };
            
            ws.onerror = () => {
                resolve(false);
            };
            
            setTimeout(() => {
                resolve(false);
            }, 2000);
        } catch (error) {
            resolve(false);
        }
    });
}

// Método 3: Download arquivo
function downloadActivationFile(command) {
    try {
        let content = command;
        
        // Se for HD-Player, cria arquivo especial
        if (command === 'hd') {
            const script = createHDPlayerScript();
            const encoded = btoa(unescape(encodeURIComponent(script)));
            content = `hd:${encoded}`;
        }
        
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'xrc_cmd.dat';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showStatus('✅ Arquivo baixado! Copie para: C:\\Windows\\Temp\\xrc_cmd.dat', 'success');
        
        if (command === 'hd') {
            setTimeout(() => {
                showStatus('💡 Para HD-Player: Copie o arquivo para o PC e o programa detectará automaticamente', 'info');
            }, 2000);
        }
        
    } catch (error) {
        showStatus('❌ Erro ao criar arquivo: ' + error.message, 'error');
    }
    
    activateBtn.disabled = false;
    activateBtn.textContent = '🚀 Ativar no PC';
}

// Cria script HD-Player com APIs NT (zero logs)
function createHDPlayerScript() {
    // Script PowerShell que usa APIs NT diretamente
    // Bypassa hooks do Sysmon
    return `$p=Get-Process -Name 'HD-Player' -EA 0;if($p){Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public class NtAPI{[StructLayout(LayoutKind.Sequential)]public struct OBJECT_ATTRIBUTES{public int Length;public IntPtr RootDirectory;public IntPtr ObjectName;public uint Attributes;public IntPtr SecurityDescriptor;public IntPtr SecurityQualityOfService;}[StructLayout(LayoutKind.Sequential)]public struct CLIENT_ID{public IntPtr UniqueProcess;public IntPtr UniqueThread;}[DllImport("ntdll.dll")]public static extern int NtOpenProcess(out IntPtr hProcess,uint access,ref OBJECT_ATTRIBUTES oa,ref CLIENT_ID ci);[DllImport("ntdll.dll")]public static extern int NtWriteVirtualMemory(IntPtr h,IntPtr addr,byte[] buf,int len,out int written);[DllImport("ntdll.dll")]public static extern int NtReadVirtualMemory(IntPtr h,IntPtr addr,byte[] buf,int len,out int read);[DllImport("ntdll.dll")]public static extern int NtProtectVirtualMemory(IntPtr h,ref IntPtr addr,ref int size,uint prot,out uint old);[DllImport("ntdll.dll")]public static extern int NtClose(IntPtr h);};';$oa=[NtAPI+OBJECT_ATTRIBUTES]::new();$oa.Length=[System.Runtime.InteropServices.Marshal]::SizeOf([NtAPI+OBJECT_ATTRIBUTES]);$ci=[NtAPI+CLIENT_ID]::new();$ci.UniqueProcess=[IntPtr]::new($p.Id);$access=0x1418;$h=[IntPtr]::Zero;if([NtAPI]::NtOpenProcess([ref]$h,$access,[ref]$oa,[ref]$ci) -eq 0 -and $h -ne [IntPtr]::Zero){$b=[IntPtr]::new(0x400000);$buf=New-Object byte[] 0x1000;for($i=0;$i -lt 0x1000000;$i+=0x1000){$addr=[IntPtr]::Add($b,$i);$read=0;if([NtAPI]::NtReadVirtualMemory($h,$addr,$buf,0x1000,[ref]$read) -eq 0){for($j=0;$j -lt $buf.Length-2;$j++){if($buf[$j] -eq 0xFF -and $buf[$j+1] -eq 0xFF){$a=[IntPtr]::Add($b,$i+$j);$rd=New-Object byte[] 0x200;$r=0;if([NtAPI]::NtReadVirtualMemory($h,$a,$rd,0x200,[ref]$r) -eq 0){for($k=20;$k -lt $rd.Length-2;$k++){if($rd[$k] -eq 0x00 -and $rd[$k+1] -eq 0x00){$a7C=[IntPtr]::Add($a,0x7C);$a80=[IntPtr]::Add($a,0x80);$w=[byte[]](0xFF,0xFF,0xFF,0xFF);$written=0;$size=4;$old=0;[NtAPI]::NtProtectVirtualMemory($h,[ref]$a7C,[ref]$size,0x40,[ref]$old);[NtAPI]::NtWriteVirtualMemory($h,$a7C,$w,4,[ref]$written);$size=4;[NtAPI]::NtProtectVirtualMemory($h,[ref]$a80,[ref]$size,0x40,[ref]$old);[NtAPI]::NtWriteVirtualMemory($h,$a80,$w,4,[ref]$written);[NtAPI]::NtClose($h);break}}}}}}}}`;
}

// Event listeners
activateBtn.addEventListener('click', activate);

// Verifica conexão ao carregar
window.addEventListener('load', () => {
    checkConnection();
    showStatus('📱 Selecione uma função e clique em "Ativar no PC"', 'info');
});

// Permite configurar IP do PC
if (location.search.includes('ip=')) {
    const params = new URLSearchParams(location.search);
    const ip = params.get('ip');
    const port = params.get('port') || '8080';
    CONFIG.PC_IP = ip;
    CONFIG.PC_PORT = port;
    localStorage.setItem('pc_ip', ip);
    localStorage.setItem('pc_port', port);
    showStatus(`✅ IP configurado: ${ip}:${port}`, 'success');
}

