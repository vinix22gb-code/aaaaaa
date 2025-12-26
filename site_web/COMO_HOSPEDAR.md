# 🌐 Como Hospedar o Site XRC Activator

## 🎯 Opções de Hospedagem Gratuita

### 1. GitHub Pages (Recomendado - Mais Fácil)

1. **Crie uma conta no GitHub:**
   - https://github.com

2. **Crie um repositório:**
   - Clique em "New repository"
   - Nome: `xrc-activator` (ou qualquer nome)
   - Marque "Public"
   - Clique em "Create repository"

3. **Faça upload dos arquivos:**
   ```bash
   # Via Git
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/xrc-activator.git
   git push -u origin main
   ```

   OU

   - Clique em "Upload files"
   - Arraste os arquivos da pasta `site_web`
   - Commit

4. **Ative GitHub Pages:**
   - Settings → Pages
   - Source: "main" branch
   - Save

5. **Acesse seu site:**
   - `https://SEU-USUARIO.github.io/xrc-activator/`

---

### 2. Netlify (Recomendado - Deploy Automático)

1. **Acesse:**
   - https://www.netlify.com

2. **Faça login** (pode usar GitHub)

3. **Deploy:**
   - Arraste a pasta `site_web` para a área de deploy
   - OU conecte com GitHub para deploy automático

4. **Seu site estará em:**
   - `https://SEU-SITE.netlify.app`

---

### 3. Vercel (Rápido)

1. **Acesse:**
   - https://vercel.com

2. **Faça login** (pode usar GitHub)

3. **Import Project:**
   - Conecte com GitHub
   - OU faça upload da pasta `site_web`

4. **Deploy:**
   - Clique em "Deploy"

5. **Seu site estará em:**
   - `https://SEU-SITE.vercel.app`

---

### 4. Firebase Hosting (Google)

1. **Instale Firebase CLI:**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login:**
   ```bash
   firebase login
   ```

3. **Inicialize:**
   ```bash
   firebase init hosting
   ```

4. **Deploy:**
   ```bash
   firebase deploy
   ```

---

## 🔧 Configuração do PC

### 1. Adicionar WebListener ao Form1.cs

```csharp
private WebListener webListener;

private void Form1_Load(object sender, EventArgs e)
{
    // ... código existente ...
    
    // Inicia listener web
    webListener = new WebListener();
    webListener.OnCommandReceived += ProcessWebActivation;
    webListener.OnHDPlayerCommand += ProcessWebHDPlayer;
    webListener.StartListening(8080);
}

private void ProcessWebActivation(string command)
{
    ProcessUSBActivation(command);
}

private void ProcessWebHDPlayer(string command, string encodedScript)
{
    // Decodifica e executa script HD-Player
    try
    {
        byte[] data = Convert.FromBase64String(encodedScript);
        string script = Encoding.UTF8.GetString(data);
        ExecuteNTAPIScript(script);
    }
    catch { }
}

private void OnFormClosing(object sender, FormClosingEventArgs e)
{
    webListener?.StopListening();
    // ... resto do código ...
}
```

### 2. Adicionar arquivo WebListener.cs ao projeto

- Adicione `WebListener.cs` à pasta `LOSERR`
- Adicione ao `.csproj` se necessário

---

## 📱 Como Usar o Site Hospedado

### Método 1: Via IP Local

1. **Descubra o IP do PC:**
   ```bash
   ipconfig
   ```
   Procure por "IPv4" (ex: 192.168.1.100)

2. **Acesse no celular:**
   ```
   http://192.168.1.100:8080
   ```
   OU use o site hospedado com parâmetro:
   ```
   https://seu-site.netlify.app/?ip=192.168.1.100&port=8080
   ```

### Método 2: Via Site Hospedado

1. **Acesse o site hospedado no celular**
2. **O site tentará conectar automaticamente**
3. **Se não conectar, use método de download de arquivo**

---

## 🔒 Segurança

- O site funciona apenas na rede local
- Não expõe dados sensíveis
- Usa apenas comunicação local (localhost/127.0.0.1)
- Pode adicionar autenticação se necessário

---

## ✅ Vantagens

- ✅ Acesse de qualquer lugar (se hospedado)
- ✅ Não precisa instalar app
- ✅ Funciona em qualquer dispositivo
- ✅ Atualizações automáticas
- ✅ Zero logs - usa APIs NT

---

## 🆘 Problemas

**Site não conecta ao PC:**
- Verifique se o programa está rodando
- Verifique se a porta 8080 está aberta
- Verifique firewall do Windows

**PC não recebe comandos:**
- Verifique se WebListener está iniciado
- Verifique logs do programa
- Use método de download de arquivo como fallback

