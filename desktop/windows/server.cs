using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;

public sealed class AnatomyLabServer : IDisposable {
    private readonly string root;
    private readonly TcpListener listener;
    private readonly Thread acceptor;
    private volatile bool stopping;
    public int Port { get; private set; }
    public AnatomyLabServer(string directory) {
        root = Path.GetFullPath(directory).TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
        for (int p = 48721; p <= 48740; p++) {
            TcpListener candidate = new TcpListener(IPAddress.Loopback, p);
            try { candidate.Start(64); listener = candidate; Port = p; break; }
            catch (SocketException) { candidate.Stop(); }
        }
        if (listener == null) throw new IOException("No local port available.");
        acceptor = new Thread(Accept); acceptor.IsBackground = true; acceptor.Start();
    }
    private void Accept() {
        while (!stopping) {
            try { var client = listener.AcceptTcpClient(); ThreadPool.QueueUserWorkItem(x => Serve(client)); }
            catch (SocketException) { if (stopping) return; }
            catch (ObjectDisposedException) { return; }
        }
    }
    private static string Line(Stream s) {
        var b = new StringBuilder();
        while (b.Length < 8192) {
            int c = s.ReadByte();
            if (c < 0) throw new EndOfStreamException();
            if (c == 10) return b.ToString().TrimEnd('\r');
            b.Append((char)c);
        }
        throw new IOException("Header too long.");
    }
    private string Mime(string path) {
        switch(Path.GetExtension(path).ToLowerInvariant()) {
            case ".html": return "text/html; charset=utf-8";
            case ".js": case ".mjs": return "text/javascript; charset=utf-8";
            case ".css": return "text/css; charset=utf-8";
            case ".json": return "application/json";
            case ".webmanifest": return "application/manifest+json";
            case ".png": return "image/png";
            case ".svg": return "image/svg+xml";
            case ".glb": return "model/gltf-binary";
            case ".woff2": return "font/woff2";
            case ".md": case ".txt": return "text/plain; charset=utf-8";
            default: return "application/octet-stream";
        }
    }
    private static void Header(Stream s, string status, string mime, long size) {
        byte[] b = Encoding.ASCII.GetBytes("HTTP/1.1 "+status+"\r\nContent-Type: "+mime+"\r\nContent-Length: "+size+"\r\nConnection: close\r\nX-Content-Type-Options: nosniff\r\nCache-Control: no-cache\r\n\r\n");
        s.Write(b,0,b.Length);
    }
    private void Serve(TcpClient client) {
        using (client) {
            try {
                client.ReceiveTimeout = 8000; client.SendTimeout = 15000;
                using (var s = client.GetStream()) {
                    string[] req = Line(s).Split(' ');
                    if (req.Length != 3) return;
                    string host = ""; int lines = 0; string h;
                    while ((h = Line(s)).Length != 0) {
                        if (++lines > 64) return;
                        if (h.StartsWith("Host:",StringComparison.OrdinalIgnoreCase)) host=h.Substring(5).Trim();
                    }
                    if (host != "127.0.0.1:"+Port) { Header(s,"403 Forbidden","text/plain",0); return; }
                    if (req[0] != "GET" && req[0] != "HEAD") { Header(s,"405 Method Not Allowed","text/plain",0); return; }
                    string url = Uri.UnescapeDataString(req[1].Split('?')[0]);
                    if (!url.StartsWith("/") || url.IndexOf('\\') >= 0 || url.IndexOf(':') >= 0 || url.IndexOf('\0') >= 0) { Header(s,"400 Bad Request","text/plain",0); return; }
                    string relative = url == "/" ? "index.html" : url.Substring(1);
                    string path = Path.GetFullPath(Path.Combine(root,relative.Replace('/',Path.DirectorySeparatorChar)));
                    if (!path.StartsWith(root,StringComparison.OrdinalIgnoreCase) || !File.Exists(path)) { Header(s,"404 Not Found","text/plain",0); return; }
                    using (var file = File.OpenRead(path)) {
                        Header(s,"200 OK",Mime(path),file.Length);
                        if (req[0] == "GET") file.CopyTo(s);
                    }
                }
            } catch (IOException) {} catch (SocketException) {} catch (ArgumentException) {} catch (UnauthorizedAccessException) {} catch (NotSupportedException) {}
        }
    }
    public void Dispose() { stopping=true; listener.Stop(); }
}
