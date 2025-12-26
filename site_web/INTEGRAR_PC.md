# 🔧 Integrar WebListener ao Programa PC

## 📋 Passo a Passo

### 1. Adicionar WebListener.cs ao Projeto

1. **Copie o arquivo:**
   - `site_web/WebListener.cs` → `XRCPASTE/Glowz/Glowz/LOSERR/WebListener.cs`

2. **Adicione ao .csproj:**
   - Abra `Glowz.csproj`
   - Adicione:
   ```xml
   <Compile Include="WebListener.cs" />
   ```

### 2. Modificar Form1.cs

Adicione o seguinte código:

```csharp
// No topo do arquivo, adicione:
using System.Net;
using System.Text;

// Na classe Form1, adicione:
private WebListener webListener;

// No método Form1_Load, adicione:
private void Form1_Load(object sender, EventArgs e)
{
    // ... código existente (usbActivator, adbListener, etc) ...
    
    // Inicia listener web na porta 8080
    webListener = new WebListener();
    webListener.OnCommandReceived += ProcessWebActivation;
    webListener.OnHDPlayerCommand += ProcessWebHDPlayer;
    webListener.StartListening(8080);
}

// Adicione estes métodos:
private void ProcessWebActivation(string command)
{
    // Processa comandos normais do site
    ProcessUSBActivation(command);
}

private void ProcessWebHDPlayer(string command, string encodedScript)
{
    // Decodifica e executa script HD-Player
    try
    {
        byte[] data = Convert.FromBase64String(encodedScript);
        string script = Encoding.UTF8.GetString(data);
        
        // Executa script usando método existente
        ExecuteNTAPIScript(script);
    }
    catch (Exception ex)
    {
        // Erro ao processar - tenta método alternativo
        ProcessUSBActivation("hd");
    }
}

// No método OnFormClosing, adicione:
private void OnFormClosing(object sender, FormClosingEventArgs e)
{
    // ... código existente ...
    
    // Para listener web
    webListener?.StopListening();
}
```

### 3. Adicionar método ExecuteNTAPIScript (se não existir)

Se o método `ExecuteNTAPIScript` não existir no Form1.cs, adicione:

```csharp
private void ExecuteNTAPIScript(string encodedScript)
{
    try
    {
        // Decodifica script
        byte[] data = Convert.FromBase64String(encodedScript);
        string script = Encoding.UTF8.GetString(data);
        
        // Cria arquivo VBScript temporário
        string vbsPath = Path.Combine(Path.GetTempPath(), "xrc_" + Guid.NewGuid().ToString() + ".vbs");
        string vbsContent = $@"
Set shell = CreateObject(""WScript.Shell"")
shell.Run ""powershell.exe -ExecutionPolicy Bypass -WindowStyle Hidden -NoProfile -EncodedCommand {Convert.ToBase64String(Encoding.Unicode.GetBytes(script))}"", 0, False
";
        
        File.WriteAllText(vbsPath, vbsContent);
        
        // Executa via wscript.exe (processo legítimo)
        ProcessStartInfo psi = new ProcessStartInfo
        {
            FileName = "wscript.exe",
            Arguments = $"\"{vbsPath}\"",
            WindowStyle = ProcessWindowStyle.Hidden,
            CreateNoWindow = true,
            UseShellExecute = false
        };
        
        Process.Start(psi);
        
        // Deleta arquivo após 1 segundo
        Task.Delay(1000).ContinueWith(t => {
            try { File.Delete(vbsPath); } catch { }
        });
    }
    catch { }
}
```

### 4. Compilar e Testar

1. **Compile o projeto**
2. **Execute o programa**
3. **Acesse o site no celular:**
   - `http://IP-DO-PC:8080` (se site local)
   - OU use site hospedado com parâmetro: `?ip=IP-DO-PC&port=8080`

### 5. Verificar Funcionamento

- O programa deve iniciar o WebListener na porta 8080
- O site deve conseguir conectar e enviar comandos
- HD-Player deve ser ativado quando selecionado no site

---

## 🔒 Segurança

- O WebListener escuta apenas na rede local
- Pode adicionar autenticação se necessário
- Firewall pode bloquear - adicione exceção se necessário

---

## 🆘 Problemas

**Erro ao compilar:**
- Verifique se adicionou `using System.Net;`
- Verifique se WebListener.cs está no projeto

**Site não conecta:**
- Verifique se programa está rodando
- Verifique firewall do Windows
- Verifique se porta 8080 está livre

**Comandos não funcionam:**
- Verifique logs do programa
- Verifique se métodos estão sendo chamados
- Use método de download de arquivo como fallback

