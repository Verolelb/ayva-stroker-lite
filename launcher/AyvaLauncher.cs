using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Win32;

namespace AyvaStrokerLite
{
    static class Program
    {
        const string AppName = "AyvaStrokerLite";
        const string ResourceName = "Ayva.dist.zip";
        // Change this string every time the bundled app changes, so the old
        // extracted copy is replaced on the next launch.
        const string BuildStamp = "1.48.0-updater";

        // Set in Main: closes Edge, stops the server and starts the downloaded exe.
        public static Action<string> RestartForUpdate;

        [STAThread]
        static int Main(string[] args)
        {
            try
            {
                ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
                bool serveOnly = false;
                foreach (string arg in args)
                {
                    if (arg == "--serve") serveOnly = true;
                }

                string baseDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    AppName);
                string webRoot = Path.Combine(baseDir, "app");
                string urlFile = Path.Combine(baseDir, "url.txt");
                string profileDir = Path.Combine(baseDir, "edge-profile");

                if (serveOnly)
                {
                    ExtractApp(baseDir, webRoot);
                    StaticServer testServer = new StaticServer(webRoot, 17381);
                    testServer.Start();
                    Thread.Sleep(Timeout.Infinite);
                    return 0;
                }

                bool createdNew;
                using (Mutex mutex = new Mutex(true, "Local\\AyvaStrokerLiteLauncher", out createdNew))
                {
                    if (!createdNew)
                    {
                        // The app is already running: open another window on the existing server.
                        try
                        {
                            string existingUrl = File.ReadAllText(urlFile).Trim();
                            if (existingUrl.Length > 0)
                            {
                                LaunchEdge(existingUrl, profileDir);
                            }
                        }
                        catch
                        {
                        }
                        return 0;
                    }

                    ExtractApp(baseDir, webRoot);

                    int port = PickPort(17381);
                    StaticServer server = new StaticServer(webRoot, port);
                    server.Start();
                    string url = "http://127.0.0.1:" + port + "/";
                    File.WriteAllText(urlFile, url);

                    Process edge = LaunchEdge(url, profileDir);
                    RestartForUpdate = delegate(string newExePath)
                    {
                        try
                        {
                            if (edge != null && !edge.HasExited)
                            {
                                edge.CloseMainWindow();
                                if (!edge.WaitForExit(2000))
                                {
                                    edge.Kill();
                                }
                            }
                        }
                        catch
                        {
                        }
                        server.Stop();
                        try { mutex.ReleaseMutex(); } catch { }
                        try
                        {
                            ProcessStartInfo startInfo = new ProcessStartInfo(newExePath);
                            startInfo.UseShellExecute = false;
                            startInfo.WorkingDirectory = Path.GetDirectoryName(newExePath);
                            Process.Start(startInfo);
                        }
                        catch
                        {
                        }
                        Environment.Exit(0);
                    };
                    if (edge != null)
                    {
                        edge.WaitForExit();
                    }
                    else
                    {
                        // No Edge: keep the server alive until the user closes this message.
                        MessageBox.Show(
                            "Microsoft Edge n'a pas ete trouve. Installez Edge pour lancer Ayva Stroker Lite.",
                            "Ayva Stroker Lite",
                            MessageBoxButtons.OK,
                            MessageBoxIcon.Error);
                    }
                    server.Stop();
                    try { File.Delete(urlFile); } catch { }
                    GC.KeepAlive(mutex);
                    return 0;
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Impossible de lancer Ayva Stroker Lite :\n\n" + ex.Message,
                    "Ayva Stroker Lite",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error);
                return 1;
            }
        }

        static void ExtractApp(string baseDir, string webRoot)
        {
            string stampFile = Path.Combine(baseDir, "stamp.txt");
            Directory.CreateDirectory(baseDir);

            if (Directory.Exists(webRoot) && File.Exists(stampFile) && File.ReadAllText(stampFile) == BuildStamp)
            {
                return;
            }

            if (Directory.Exists(webRoot))
            {
                Directory.Delete(webRoot, true);
            }

            string zipPath = Path.Combine(baseDir, "app.zip");
            using (Stream res = Assembly.GetExecutingAssembly().GetManifestResourceStream(ResourceName))
            {
                if (res == null)
                {
                    throw new Exception("L'application embarquee est introuvable.");
                }
                using (FileStream fs = File.Create(zipPath))
                {
                    res.CopyTo(fs);
                }
            }

            ZipFile.ExtractToDirectory(zipPath, webRoot);
            File.Delete(zipPath);
            File.WriteAllText(stampFile, BuildStamp);
        }

        static int PickPort(int preferred)
        {
            try
            {
                TcpListener probe = new TcpListener(IPAddress.Loopback, preferred);
                probe.Start();
                int port = ((IPEndPoint)probe.LocalEndpoint).Port;
                probe.Stop();
                return port;
            }
            catch
            {
                TcpListener probe = new TcpListener(IPAddress.Loopback, 0);
                probe.Start();
                int port = ((IPEndPoint)probe.LocalEndpoint).Port;
                probe.Stop();
                return port;
            }
        }

        static Process LaunchEdge(string url, string profileDir)
        {
            string edge = FindEdge();
            if (edge == null)
            {
                return null;
            }

            Directory.CreateDirectory(profileDir);

            string arguments =
                "--app=" + url +
                " --user-data-dir=\"" + profileDir + "\"" +
                " --window-size=1400,900" +
                " --no-first-run --no-default-browser-check" +
                " --disable-background-timer-throttling" +
                " --disable-backgrounding-occluded-windows" +
                " --disable-renderer-backgrounding" +
                " --disable-features=CalculateNativeWinOcclusion";

            ProcessStartInfo info = new ProcessStartInfo();
            info.FileName = edge;
            info.Arguments = arguments;
            info.UseShellExecute = false;
            return Process.Start(info);
        }

        static string FindEdge()
        {
            string[] candidates = new string[] {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft\\Edge\\Application\\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft\\Edge\\Application\\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Microsoft\\Edge\\Application\\msedge.exe")
            };
            foreach (string candidate in candidates)
            {
                if (candidate.IndexOf("msedge.exe", StringComparison.OrdinalIgnoreCase) > 0 && File.Exists(candidate))
                {
                    return candidate;
                }
            }

            try
            {
                using (RegistryKey key = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe"))
                {
                    if (key != null)
                    {
                        string value = key.GetValue(null) as string;
                        if (!string.IsNullOrEmpty(value) && File.Exists(value)) return value;
                    }
                }
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe"))
                {
                    if (key != null)
                    {
                        string value = key.GetValue(null) as string;
                        if (!string.IsNullOrEmpty(value) && File.Exists(value)) return value;
                    }
                }
            }
            catch
            {
            }

            return null;
        }
    }

    // Checks GitHub Releases for a newer exe and, on request, downloads it next
    // to the current exe then restarts the app on it.
    static class UpdateService
    {
        const string Repository = "Verolelb/ayva-stroker-lite";
        static readonly object installLock = new object();
        static string currentVersion;
        static string latestVersion;
        static string latestUrl;
        static string latestName;
        static string latestPage;

        public static string CurrentVersion
        {
            get
            {
                if (currentVersion == null)
                {
                    object[] attributes = typeof(UpdateService).Assembly.GetCustomAttributes(typeof(AssemblyInformationalVersionAttribute), false);
                    if (attributes.Length > 0)
                    {
                        string value = ((AssemblyInformationalVersionAttribute)attributes[0]).InformationalVersion;
                        int plus = value.IndexOf('+');
                        currentVersion = plus >= 0 ? value.Substring(0, plus) : value;
                    }
                    else
                    {
                        currentVersion = "0.0.0";
                    }
                }
                return currentVersion;
            }
        }

        static int CompareVersions(string a, string b)
        {
            string[] left = a.Split('.');
            string[] right = b.Split('.');
            int length = Math.Max(left.Length, right.Length);
            for (int i = 0; i < length; i++)
            {
                int leftValue = 0;
                int rightValue = 0;
                if (i < left.Length) int.TryParse(left[i], out leftValue);
                if (i < right.Length) int.TryParse(right[i], out rightValue);
                if (leftValue != rightValue) return leftValue > rightValue ? 1 : -1;
            }
            return 0;
        }

        static void FetchLatest()
        {
            HttpWebRequest request = (HttpWebRequest)WebRequest.Create("https://api.github.com/repos/" + Repository + "/releases/latest");
            request.UserAgent = "AyvaStrokerLite";
            request.Accept = "application/vnd.github+json";
            request.Timeout = 4500;
            request.ReadWriteTimeout = 4500;
            string json;
            using (WebResponse response = request.GetResponse())
            using (StreamReader reader = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
            {
                json = reader.ReadToEnd();
            }

            JavaScriptSerializer serializer = new JavaScriptSerializer();
            Dictionary<string, object> release = serializer.DeserializeObject(json) as Dictionary<string, object>;
            if (release == null) throw new Exception("Bad release data");
            object tagObject;
            if (!release.TryGetValue("tag_name", out tagObject) || tagObject == null) throw new Exception("No release tag");
            string tag = Convert.ToString(tagObject).TrimStart('v', 'V');
            string page = release.ContainsKey("html_url") ? Convert.ToString(release["html_url"]) : "";
            object assetsObject;
            object[] assets = (release.TryGetValue("assets", out assetsObject) ? assetsObject : null) as object[];
            string name = null;
            string url = null;
            if (assets != null)
            {
                foreach (object item in assets)
                {
                    Dictionary<string, object> asset = item as Dictionary<string, object>;
                    if (asset == null) continue;
                    string assetName = asset.ContainsKey("name") ? Convert.ToString(asset["name"]) : "";
                    if (assetName.Length > 0 &&
                        assetName.StartsWith("AyvaStrokerLite", StringComparison.OrdinalIgnoreCase) &&
                        assetName.EndsWith(".exe", StringComparison.OrdinalIgnoreCase))
                    {
                        name = assetName;
                        url = asset.ContainsKey("browser_download_url") ? Convert.ToString(asset["browser_download_url"]) : null;
                        break;
                    }
                }
            }

            latestVersion = tag;
            latestName = name;
            latestUrl = url;
            latestPage = page;
        }

        public static string CheckJson()
        {
            JavaScriptSerializer serializer = new JavaScriptSerializer();
            Dictionary<string, object> result = new Dictionary<string, object>();
            result["launcher"] = true;
            try
            {
                FetchLatest();
                string current = CurrentVersion;
                result["ok"] = true;
                result["current"] = current;
                result["latest"] = latestVersion;
                result["available"] = latestUrl != null && CompareVersions(latestVersion, current) > 0;
                result["url"] = latestUrl != null ? latestUrl : "";
                result["name"] = latestName != null ? latestName : "";
                result["page"] = latestPage != null ? latestPage : "";
            }
            catch (Exception)
            {
                result["ok"] = false;
            }
            return serializer.Serialize(result);
        }

        public static string InstallAndRestartJson()
        {
            JavaScriptSerializer serializer = new JavaScriptSerializer();
            Dictionary<string, object> result = new Dictionary<string, object>();
            lock (installLock)
            {
                try
                {
                    if (Program.RestartForUpdate == null) throw new Exception("No restart handler");
                    FetchLatest();
                    if (latestUrl == null || latestName == null) throw new Exception("No exe in release");

                    string folder = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
                    string target = Path.Combine(folder, latestName);
                    string part = target + ".part";
                    if (File.Exists(part)) File.Delete(part);

                    HttpWebRequest request = (HttpWebRequest)WebRequest.Create(latestUrl);
                    request.UserAgent = "AyvaStrokerLite";
                    request.Timeout = 30000;
                    request.ReadWriteTimeout = 30000;
                    long contentLength;
                    using (WebResponse response = request.GetResponse())
                    using (Stream input = response.GetResponseStream())
                    using (FileStream output = File.Create(part))
                    {
                        contentLength = response.ContentLength;
                        byte[] buffer = new byte[65536];
                        int read;
                        while ((read = input.Read(buffer, 0, buffer.Length)) > 0)
                        {
                            output.Write(buffer, 0, read);
                        }
                    }

                    FileInfo info = new FileInfo(part);
                    if (info.Length < 1024 * 1024 || (contentLength > 0 && info.Length != contentLength))
                    {
                        throw new Exception("Bad download");
                    }
                    if (File.Exists(target)) File.Delete(target);
                    File.Move(part, target);

                    Thread thread = new Thread(delegate()
                    {
                        Thread.Sleep(700);
                        Program.RestartForUpdate(target);
                    });
                    thread.IsBackground = true;
                    thread.Start();
                    result["ok"] = true;
                }
                catch (Exception)
                {
                    result["ok"] = false;
                }
            }
            return serializer.Serialize(result);
        }
    }

    // Reads the gamepad directly through XInput so it keeps working when Edge
    // is not the focused window (Edge's Gamepad API stops when another window
    // has focus). Served at /api/gamepad for the web app.
    static class NativeGamepad
    {
        [StructLayout(LayoutKind.Sequential)]
        struct XInputState
        {
            public uint PacketNumber;
            public ushort Buttons;
            public byte LeftTrigger;
            public byte RightTrigger;
            public short ThumbLX;
            public short ThumbLY;
            public short ThumbRX;
            public short ThumbRY;
        }

        [DllImport("xinput1_4.dll")]
        static extern int XInputGetState(int userIndex, out XInputState state);

        static bool xinputUnavailable;

        static string Num(double value)
        {
            double clamped = Math.Max(-1.0, Math.Min(1.0, value));
            return clamped.ToString("0.####", CultureInfo.InvariantCulture);
        }

        public static string ReadJson()
        {
            if (!xinputUnavailable)
            {
                try
                {
                    for (int i = 0; i < 4; i++)
                    {
                        XInputState state;
                        if (XInputGetState(i, out state) == 0)
                        {
                            return BuildJson(state);
                        }
                    }
                    return "{\"connected\":false}";
                }
                catch (DllNotFoundException)
                {
                    xinputUnavailable = true;
                }
                catch (EntryPointNotFoundException)
                {
                    xinputUnavailable = true;
                }
            }
            return "{\"connected\":false}";
        }

        static string BuildJson(XInputState state)
        {
            ushort b = state.Buttons;
            // Same order as the browser "standard" gamepad mapping.
            bool[] buttons = new bool[] {
                (b & 0x1000) != 0,          // 0: A
                (b & 0x2000) != 0,          // 1: B
                (b & 0x4000) != 0,          // 2: X
                (b & 0x8000) != 0,          // 3: Y
                (b & 0x0100) != 0,          // 4: LB
                (b & 0x0200) != 0,          // 5: RB
                state.LeftTrigger > 30,     // 6: LT
                state.RightTrigger > 30,    // 7: RT
                (b & 0x0020) != 0,          // 8: Back
                (b & 0x0010) != 0,          // 9: Start
                (b & 0x0040) != 0,          // 10: left stick click
                (b & 0x0080) != 0,          // 11: right stick click
                (b & 0x0001) != 0,          // 12: D-pad up
                (b & 0x0002) != 0,          // 13: D-pad down
                (b & 0x0004) != 0,          // 14: D-pad left
                (b & 0x0008) != 0,          // 15: D-pad right
                false                       // 16: guide (not exposed by XInput)
            };

            StringBuilder json = new StringBuilder();
            json.Append("{\"connected\":true,\"id\":\"Xbox Controller (XInput)\",\"mapping\":\"standard\",\"axes\":[");
            json.Append(Num(state.ThumbLX / 32767.0)).Append(',');
            json.Append(Num(-state.ThumbLY / 32767.0)).Append(',');
            json.Append(Num(state.ThumbRX / 32767.0)).Append(',');
            json.Append(Num(-state.ThumbRY / 32767.0));
            json.Append("],\"buttons\":[");
            for (int i = 0; i < buttons.Length; i++)
            {
                if (i > 0) json.Append(',');
                json.Append(buttons[i] ? "true" : "false");
            }
            json.Append("]}");
            return json.ToString();
        }
    }

    sealed class StaticServer
    {
        readonly string root;
        readonly TcpListener listener;
        readonly Dictionary<string, string> mime;
        volatile bool running;

        public StaticServer(string root, int port)
        {
            this.root = Path.GetFullPath(root);
            this.listener = new TcpListener(IPAddress.Loopback, port);
            this.mime = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            this.mime.Add(".html", "text/html; charset=utf-8");
            this.mime.Add(".js", "text/javascript; charset=utf-8");
            this.mime.Add(".mjs", "text/javascript; charset=utf-8");
            this.mime.Add(".css", "text/css; charset=utf-8");
            this.mime.Add(".json", "application/json; charset=utf-8");
            this.mime.Add(".map", "application/json; charset=utf-8");
            this.mime.Add(".svg", "image/svg+xml");
            this.mime.Add(".png", "image/png");
            this.mime.Add(".jpg", "image/jpeg");
            this.mime.Add(".jpeg", "image/jpeg");
            this.mime.Add(".gif", "image/gif");
            this.mime.Add(".webp", "image/webp");
            this.mime.Add(".ico", "image/x-icon");
            this.mime.Add(".woff", "font/woff");
            this.mime.Add(".woff2", "font/woff2");
            this.mime.Add(".ttf", "font/ttf");
            this.mime.Add(".wasm", "application/wasm");
            this.mime.Add(".glb", "model/gltf-binary");
            this.mime.Add(".gltf", "model/gltf+json");
            this.mime.Add(".bin", "application/octet-stream");
            this.mime.Add(".txt", "text/plain; charset=utf-8");
            this.mime.Add(".mp3", "audio/mpeg");
            this.mime.Add(".wav", "audio/wav");
            this.mime.Add(".ogg", "audio/ogg");
        }

        public void Start()
        {
            this.listener.Start();
            this.running = true;
            Thread thread = new Thread(this.AcceptLoop);
            thread.IsBackground = true;
            thread.Start();
        }

        public void Stop()
        {
            this.running = false;
            try { this.listener.Stop(); } catch { }
        }

        void AcceptLoop()
        {
            while (this.running)
            {
                try
                {
                    TcpClient client = this.listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(this.HandleClient, client);
                }
                catch
                {
                    if (!this.running) break;
                }
            }
        }

        void HandleClient(object state)
        {
            TcpClient client = (TcpClient)state;
            try
            {
                client.ReceiveTimeout = 5000;
                client.SendTimeout = 15000;
                using (client)
                using (NetworkStream stream = client.GetStream())
                {
                    string requestLine = ReadRequestHead(stream);
                    if (requestLine == null) return;

                    string[] parts = requestLine.Split(' ');
                    if (parts.Length < 2)
                    {
                        WriteText(stream, 400, "Bad Request", "text/plain", "Bad request");
                        return;
                    }

                    string method = parts[0];
                    string target = parts[1];

                    string path = target;
                    int query = path.IndexOf('?');
                    if (query >= 0) path = path.Substring(0, query);
                    int hash = path.IndexOf('#');
                    if (hash >= 0) path = path.Substring(0, hash);
                    path = Uri.UnescapeDataString(path);

                    if (path == "/api/update/install")
                    {
                        if (method != "POST")
                        {
                            WriteText(stream, 405, "Method Not Allowed", "text/plain", "Method not allowed");
                            return;
                        }
                        WriteText(stream, 200, "OK", "application/json", UpdateService.InstallAndRestartJson());
                        return;
                    }
                    if (method != "GET" && method != "HEAD")
                    {
                        WriteText(stream, 405, "Method Not Allowed", "text/plain", "Method not allowed");
                        return;
                    }
                    if (path == "/api/gamepad")
                    {
                        WriteText(stream, 200, "OK", "application/json", NativeGamepad.ReadJson());
                        return;
                    }
                    if (path == "/api/update/check")
                    {
                        WriteText(stream, 200, "OK", "application/json", UpdateService.CheckJson());
                        return;
                    }
                    if (path == "/" || path.Length == 0) path = "/index.html";
                    path = path.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);

                    string full = Path.GetFullPath(Path.Combine(this.root, path));
                    string rootPrefix = this.root.TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
                    if (!full.StartsWith(rootPrefix, StringComparison.OrdinalIgnoreCase))
                    {
                        WriteText(stream, 403, "Forbidden", "text/plain", "Forbidden");
                        return;
                    }
                    if (Directory.Exists(full)) full = Path.Combine(full, "index.html");
                    if (!File.Exists(full))
                    {
                        WriteText(stream, 404, "Not Found", "text/plain", "Not found");
                        return;
                    }

                    string contentType;
                    if (!this.mime.TryGetValue(Path.GetExtension(full), out contentType))
                    {
                        contentType = "application/octet-stream";
                    }

                    FileInfo fileInfo = new FileInfo(full);
                    string headers =
                        "HTTP/1.1 200 OK\r\n" +
                        "Content-Type: " + contentType + "\r\n" +
                        "Content-Length: " + fileInfo.Length + "\r\n" +
                        "Cache-Control: no-cache\r\n" +
                        "Connection: close\r\n" +
                        "\r\n";
                    byte[] headerBytes = Encoding.ASCII.GetBytes(headers);
                    stream.Write(headerBytes, 0, headerBytes.Length);

                    if (method == "HEAD") return;

                    using (FileStream fs = File.OpenRead(full))
                    {
                        byte[] buffer = new byte[81920];
                        int read;
                        while ((read = fs.Read(buffer, 0, buffer.Length)) > 0)
                        {
                            stream.Write(buffer, 0, read);
                        }
                    }
                }
            }
            catch
            {
            }
        }

        // Reads the whole request head (request line + headers) so the receive
        // buffer is empty when the socket closes; otherwise Windows sends a RST
        // and Chromium may drop the response. Returns the request line only.
        static string ReadRequestHead(Stream stream)
        {
            MemoryStream buffer = new MemoryStream();
            byte[] one = new byte[1];
            while (buffer.Length < 65536)
            {
                int read = stream.Read(one, 0, 1);
                if (read <= 0) break;
                buffer.WriteByte(one[0]);
                int n = (int)buffer.Length;
                if (n >= 4)
                {
                    byte[] data = buffer.GetBuffer();
                    if (data[n - 4] == 13 && data[n - 3] == 10 && data[n - 2] == 13 && data[n - 1] == 10) break;
                }
            }
            if (buffer.Length == 0) return null;
            string head = Encoding.ASCII.GetString(buffer.ToArray());
            int lineEnd = head.IndexOf("\r\n");
            if (lineEnd >= 0) head = head.Substring(0, lineEnd);
            return head.Length == 0 ? null : head;
        }

        static void WriteText(NetworkStream stream, int code, string reason, string contentType, string body)
        {
            byte[] bodyBytes = Encoding.UTF8.GetBytes(body);
            string headers =
                "HTTP/1.1 " + code + " " + reason + "\r\n" +
                "Content-Type: " + contentType + "; charset=utf-8\r\n" +
                "Content-Length: " + bodyBytes.Length + "\r\n" +
                "Connection: close\r\n" +
                "\r\n";
            byte[] headerBytes = Encoding.ASCII.GetBytes(headers);
            stream.Write(headerBytes, 0, headerBytes.Length);
            stream.Write(bodyBytes, 0, bodyBytes.Length);
        }
    }
}
