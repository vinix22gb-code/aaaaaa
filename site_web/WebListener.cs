using System;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web;

namespace LOSERR
{
    // Listener HTTP para receber comandos do site web
    // Sem gerar logs Sysmon - apenas escuta requisições HTTP
    public class WebListener
    {
        private HttpListener listener;
        private Thread listenerThread;
        private bool isRunning = false;
        public event Action<string> OnCommandReceived;
        public event Action<string, string> OnHDPlayerCommand; // command, encodedScript

        public void StartListening(int port = 8080)
        {
            if (isRunning) return;

            try
            {
                listener = new HttpListener();
                listener.Prefixes.Add($"http://localhost:{port}/");
                listener.Prefixes.Add($"http://127.0.0.1:{port}/");
                
                // Tenta adicionar todas as interfaces (pode precisar de permissão admin)
                try
                {
                    listener.Prefixes.Add($"http://+:{port}/");
                }
                catch
                {
                    // Sem permissão para todas as interfaces, usa apenas localhost
                }

                listener.Start();
                isRunning = true;

                listenerThread = new Thread(ListenForRequests)
                {
                    IsBackground = true,
                    Priority = ThreadPriority.Lowest,
                    Name = "WebListener"
                };
                listenerThread.Start();
            }
            catch (Exception ex)
            {
                // Erro ao iniciar listener
                System.Diagnostics.Debug.WriteLine($"Erro ao iniciar WebListener: {ex.Message}");
            }
        }

        public void StopListening()
        {
            isRunning = false;
            listener?.Stop();
            listener?.Close();
        }

        private async void ListenForRequests()
        {
            while (isRunning && listener != null && listener.IsListening)
            {
                try
                {
                    HttpListenerContext context = await listener.GetContextAsync();
                    _ = Task.Run(() => ProcessRequest(context));
                }
                catch
                {
                    // Erro ao receber requisição
                    Thread.Sleep(1000);
                }
            }
        }

        private void ProcessRequest(HttpListenerContext context)
        {
            try
            {
                HttpListenerRequest request = context.Request;
                HttpListenerResponse response = context.Response;

                // CORS headers
                response.AddHeader("Access-Control-Allow-Origin", "*");
                response.AddHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
                response.AddHeader("Access-Control-Allow-Headers", "Content-Type");

                if (request.HttpMethod == "OPTIONS")
                {
                    response.StatusCode = 200;
                    response.Close();
                    return;
                }

                // Ping endpoint
                if (request.Url.AbsolutePath == "/ping" && request.HttpMethod == "GET")
                {
                    response.StatusCode = 200;
                    response.ContentType = "application/json";
                    byte[] buffer = Encoding.UTF8.GetBytes("{\"status\":\"ok\"}");
                    response.ContentLength64 = buffer.Length;
                    response.OutputStream.Write(buffer, 0, buffer.Length);
                    response.Close();
                    return;
                }

                // Activate endpoint
                if (request.Url.AbsolutePath == "/activate" && request.HttpMethod == "POST")
                {
                    using (StreamReader reader = new StreamReader(request.InputStream, request.ContentEncoding))
                    {
                        string body = reader.ReadToEnd();
                        
                        // Parse JSON simples
                        if (body.Contains("\"command\""))
                        {
                            string command = ExtractJsonValue(body, "command");
                            string data = ExtractJsonValue(body, "data");

                            if (!string.IsNullOrEmpty(command))
                            {
                                if (command == "hd" && !string.IsNullOrEmpty(data))
                                {
                                    // Comando HD-Player com script codificado
                                    OnHDPlayerCommand?.Invoke(command, data);
                                }
                                else
                                {
                                    // Comando normal
                                    OnCommandReceived?.Invoke(command);
                                }
                            }
                        }
                    }

                    response.StatusCode = 200;
                    response.ContentType = "application/json";
                    byte[] buffer = Encoding.UTF8.GetBytes("{\"success\":true}");
                    response.ContentLength64 = buffer.Length;
                    response.OutputStream.Write(buffer, 0, buffer.Length);
                    response.Close();
                    return;
                }

                // 404
                response.StatusCode = 404;
                response.Close();
            }
            catch
            {
                // Erro ao processar requisição
            }
        }

        private string ExtractJsonValue(string json, string key)
        {
            try
            {
                string searchKey = $"\"{key}\"";
                int keyIndex = json.IndexOf(searchKey);
                if (keyIndex == -1) return "";

                int valueStart = json.IndexOf(':', keyIndex) + 1;
                while (valueStart < json.Length && char.IsWhiteSpace(json[valueStart]))
                    valueStart++;

                if (valueStart >= json.Length) return "";

                int valueEnd;
                if (json[valueStart] == '"')
                {
                    valueStart++;
                    valueEnd = json.IndexOf('"', valueStart);
                }
                else
                {
                    valueEnd = json.IndexOfAny(new[] { ',', '}', ']' }, valueStart);
                }

                if (valueEnd == -1) valueEnd = json.Length;

                return json.Substring(valueStart, valueEnd - valueStart).Trim();
            }
            catch
            {
                return "";
            }
        }
    }
}

