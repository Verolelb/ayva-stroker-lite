using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.IO.Ports;
using System.Management;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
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
        const string BuildStamp = "1.63.0-launcher-serial";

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
                    StaticServer testServer = new StaticServer(webRoot, 17381, profileDir);
                    testServer.Start();
                    Thread.Sleep(Timeout.Infinite);
                    return 0;
                }

                Log("Demarrage" + (args.Length > 0 ? " " + string.Join(" ", args) : ""));

                bool createdNew;
                using (Mutex mutex = new Mutex(true, "Local\\AyvaStrokerLiteLauncher", out createdNew))
                {
                    if (!createdNew)
                    {
                        // The app is already running: open another window on the existing server.
                        string existingUrl = ReadExistingUrl(urlFile);
                        if (existingUrl != null && IsServerAlive(existingUrl))
                        {
                            Log("Instance deja lancee, ouverture d'une fenetre sur " + existingUrl);
                            LaunchEdge(existingUrl, profileDir);
                            return 0;
                        }

                        // The previous instance may be closing right now: wait for it
                        // to release the mutex, then start our own server.
                        Log("Instance precedente en cours de fermeture, attente du verrou");
                        bool owned = false;
                        try
                        {
                            owned = mutex.WaitOne(3000);
                        }
                        catch (AbandonedMutexException)
                        {
                            owned = true;
                        }
                        if (!owned)
                        {
                            existingUrl = ReadExistingUrl(urlFile);
                            Log("Verrou toujours pris, ouverture sur " + (existingUrl != null ? existingUrl : "aucune url"));
                            if (existingUrl != null)
                            {
                                LaunchEdge(existingUrl, profileDir);
                            }
                            return 0;
                        }
                        Log("Verrou recupere, demarrage normal");
                    }

                    RunSetupPrompt(baseDir);

                    // Leftover Edge windows of our profile (from a stopped launcher)
                    // can only show an old dead address: close them before launching.
                    CloseEdge(profileDir, null);

                    ExtractApp(baseDir, webRoot);

                    int port = PickPort(17381);
                    StaticServer server = new StaticServer(webRoot, port, profileDir);
                    server.Start();
                    string url = "http://127.0.0.1:" + port + "/";
                    File.WriteAllText(urlFile, url);
                    Log("Serveur demarre sur " + url);

                    Process edge = LaunchEdge(url, profileDir);
                    Log(edge != null ? "Edge lance (pid " + edge.Id + ")" : "Edge introuvable");
                    RestartForUpdate = delegate(string newExePath)
                    {
                        Log("Redemarrage sur " + newExePath);
                        CloseEdge(profileDir, edge);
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
                        WaitForEdgeClose(edge, profileDir);
                    }
                    else
                    {
                        // No Edge: keep the server alive until the user closes this message.
                        MessageBox.Show(
                            "Microsoft Edge n'a pas été trouvé.\n\nInstallez Microsoft Edge depuis https://www.microsoft.com/edge puis relancez Ayva Stroker Lite.",
                            "Ayva Stroker Lite",
                            MessageBoxButtons.OK,
                            MessageBoxIcon.Error);
                    }
                    Log("Fenetre fermee, arret du serveur");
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
                    throw new Exception("L'application embarquée est introuvable.");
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

        static void Log(string message)
        {
            try
            {
                string dir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    AppName);
                Directory.CreateDirectory(dir);
                string path = Path.Combine(dir, "launcher.log");
                FileInfo info = new FileInfo(path);
                if (info.Exists && info.Length > 102400) File.Delete(path);
                File.AppendAllText(path, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " " + message + "\r\n");
            }
            catch
            {
            }
        }

        static string ReadExistingUrl(string urlFile)
        {
            try
            {
                if (!File.Exists(urlFile)) return null;
                string existingUrl = File.ReadAllText(urlFile).Trim();
                if (existingUrl.StartsWith("http://127.0.0.1:", StringComparison.OrdinalIgnoreCase))
                {
                    return existingUrl;
                }
            }
            catch
            {
            }
            return null;
        }

        static bool IsServerAlive(string url)
        {
            try
            {
                Uri uri = new Uri(url);
                using (TcpClient client = new TcpClient())
                {
                    IAsyncResult result = client.BeginConnect(IPAddress.Loopback, uri.Port, null, null);
                    if (!result.AsyncWaitHandle.WaitOne(400))
                    {
                        return false;
                    }
                    client.EndConnect(result);
                    return true;
                }
            }
            catch
            {
                return false;
            }
        }

        // Process ids of the Edge processes that use the app profile folder.
        static List<int> FindEdgePids(string profileDir)
        {
            List<int> pids = new List<int>();
            try
            {
                using (ManagementObjectSearcher searcher = new ManagementObjectSearcher(
                    "SELECT ProcessId, CommandLine FROM Win32_Process WHERE Name='msedge.exe'"))
                {
                    foreach (ManagementObject item in searcher.Get())
                    {
                        try
                        {
                            string commandLine = Convert.ToString(item["CommandLine"]);
                            if (!string.IsNullOrEmpty(commandLine) &&
                                commandLine.IndexOf(profileDir, StringComparison.OrdinalIgnoreCase) >= 0)
                            {
                                pids.Add(Convert.ToInt32(item["ProcessId"]));
                            }
                        }
                        catch
                        {
                        }
                        finally
                        {
                            try { item.Dispose(); } catch { }
                        }
                    }
                }
            }
            catch
            {
            }
            return pids;
        }

        static bool AnyAlive(List<int> pids)
        {
            foreach (int pid in pids)
            {
                try
                {
                    Process process = Process.GetProcessById(pid);
                    if (!process.HasExited) return true;
                }
                catch
                {
                }
            }
            return false;
        }

        // Closes every Edge process of the app profile. The process we started
        // can be a small launcher that already exited when Edge was already open.
        static void CloseEdge(string profileDir, Process launched)
        {
            List<int> pids = FindEdgePids(profileDir);
            if (launched != null)
            {
                try
                {
                    if (!launched.HasExited && !pids.Contains(launched.Id))
                    {
                        pids.Add(launched.Id);
                    }
                }
                catch
                {
                }
            }
            if (pids.Count == 0) return;
            Log("Fermeture d'Edge (" + pids.Count + " processus)");
            foreach (int pid in pids)
            {
                try
                {
                    Process process = Process.GetProcessById(pid);
                    process.CloseMainWindow();
                }
                catch
                {
                }
            }
            int waited = 0;
            while (waited < 2500)
            {
                Thread.Sleep(250);
                waited += 250;
                if (!AnyAlive(pids)) break;
            }
            foreach (int pid in pids)
            {
                try
                {
                    Process process = Process.GetProcessById(pid);
                    if (!process.HasExited)
                    {
                        process.Kill();
                        process.WaitForExit(2000);
                    }
                }
                catch
                {
                }
            }
            Thread.Sleep(300);
        }

        // Keeps the server alive while the app window is open. The msedge.exe
        // process we start can exit at once when Edge hands the URL to another
        // Edge process already using the profile folder, so also watch all Edge
        // processes of the profile.
        static void WaitForEdgeClose(Process launched, string profileDir)
        {
            try
            {
                launched.WaitForExit();
            }
            catch
            {
            }
            int idle = 0;
            while (idle < 2)
            {
                Thread.Sleep(1000);
                if (FindEdgePids(profileDir).Count > 0)
                {
                    idle = 0;
                }
                else
                {
                    idle++;
                }
            }
        }

        // Shows the missing-elements prompt at startup. Silent and fast when
        // everything is already installed or when the user asked to skip it.
        static void RunSetupPrompt(string baseDir)
        {
            try
            {
                string skipFile = Path.Combine(baseDir, "setup-skip.txt");
                List<Prerequisite> missing = SetupCheck.FindMissing();
                if (missing.Count == 0)
                {
                    if (File.Exists(skipFile)) File.Delete(skipFile);
                    return;
                }
                if (File.Exists(skipFile)) return;
                Directory.CreateDirectory(baseDir);
                using (SetupForm form = new SetupForm(missing, skipFile))
                {
                    form.ShowDialog();
                }
            }
            catch
            {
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
                " --disable-translate" +
                " --disable-background-timer-throttling" +
                " --disable-backgrounding-occluded-windows" +
                " --disable-renderer-backgrounding" +
                " --disable-features=CalculateNativeWinOcclusion,msEdgeTranslate,Translate";

            ProcessStartInfo info = new ProcessStartInfo();
            info.FileName = edge;
            info.Arguments = arguments;
            info.UseShellExecute = false;
            return Process.Start(info);
        }

        internal static string FindEdge()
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

    // Checks the programs and files the app needs on Windows (Edge, CH340
    // serial driver) and offers to download and install what is missing.
    sealed class Prerequisite
    {
        public readonly string Id;
        public readonly string Title;
        public readonly string Detail;

        public Prerequisite(string id, string title, string detail)
        {
            Id = id;
            Title = title;
            Detail = detail;
        }
    }

    sealed class InstallResult
    {
        public readonly bool Ok;
        public readonly string Message;

        public InstallResult(bool ok, string message)
        {
            Ok = ok;
            Message = message;
        }
    }

    static class SetupCheck
    {
        public const string EdgeId = "edge";
        public const string DriverId = "driver";
        const string DriverZipUrl = "https://wch-ic.com/download/file?id=5";
        const string EdgePageUrl = "https://www.microsoft.com/edge/download";

        public static List<Prerequisite> FindMissing()
        {
            List<Prerequisite> list = new List<Prerequisite>();
            if (Program.FindEdge() == null)
            {
                list.Add(new Prerequisite(
                    EdgeId,
                    "Microsoft Edge",
                    "Le navigateur qui affiche l'application (téléchargement automatique)."));
            }
            if (!IsDriverInstalled())
            {
                list.Add(new Prerequisite(
                    DriverId,
                    "Pilote USB-SERIAL CH340",
                    "Le pilote de l'appareil SR6 / OSR2 branché en USB (environ 0,7 Mo)."));
            }
            return list;
        }

        public static bool IsDriverInstalled()
        {
            string[] services = new string[] { "CH341SER_A64", "CH341SER_X64", "CH341SER", "CH341" };
            foreach (string service in services)
            {
                try
                {
                    using (RegistryKey key = Registry.LocalMachine.OpenSubKey(@"SYSTEM\CurrentControlSet\Services\" + service))
                    {
                        if (key != null) return true;
                    }
                }
                catch
                {
                }
            }

            try
            {
                string windows = Environment.GetFolderPath(Environment.SpecialFolder.Windows);
                string repository = Path.Combine(windows, @"System32\DriverStore\FileRepository");
                if (Directory.Exists(repository))
                {
                    string[] matches = Directory.GetDirectories(repository, "ch341ser.inf_*");
                    if (matches.Length > 0) return true;
                }
            }
            catch
            {
            }

            try
            {
                using (RegistryKey classKey = Registry.LocalMachine.OpenSubKey(@"SYSTEM\CurrentControlSet\Control\Class\{4d36e978-e325-11ce-bfc1-08002be10318}"))
                {
                    if (classKey != null)
                    {
                        foreach (string name in classKey.GetSubKeyNames())
                        {
                            if (name.Length == 0 || !char.IsDigit(name[0])) continue;
                            try
                            {
                                using (RegistryKey subKey = classKey.OpenSubKey(name))
                                {
                                    if (subKey == null) continue;
                                    string description = Convert.ToString(subKey.GetValue("DriverDesc", ""));
                                    string provider = Convert.ToString(subKey.GetValue("ProviderName", ""));
                                    if (description.IndexOf("CH340", StringComparison.OrdinalIgnoreCase) >= 0 ||
                                        description.IndexOf("CH341", StringComparison.OrdinalIgnoreCase) >= 0 ||
                                        provider.IndexOf("wch", StringComparison.OrdinalIgnoreCase) >= 0)
                                    {
                                        return true;
                                    }
                                }
                            }
                            catch
                            {
                            }
                        }
                    }
                }
            }
            catch
            {
            }
            return false;
        }

        public static InstallResult Install(string id, Action<string> status)
        {
            if (id == EdgeId) return InstallEdge(status);
            if (id == DriverId) return InstallDriver(status);
            return new InstallResult(false, "Élément inconnu.");
        }

        static InstallResult InstallEdge(Action<string> status)
        {
            status("Installation de Microsoft Edge en cours...");
            string winget = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                @"Microsoft\WindowsApps\winget.exe");
            if (File.Exists(winget))
            {
                string folder = Path.Combine(Path.GetTempPath(), "ayva-setup");
                Directory.CreateDirectory(folder);
                string script = Path.Combine(folder, "install-edge.cmd");
                string log = Path.Combine(folder, "install-edge.log");
                File.WriteAllText(script,
                    "@echo off\r\n" +
                    "\"" + winget + "\" install --id Microsoft.Edge -e --source winget --silent --accept-package-agreements --accept-source-agreements --disable-interactivity > \"" + log + "\" 2>&1\r\n" +
                    "exit /b %ERRORLEVEL%\r\n",
                    Encoding.Default);
                int code = RunElevated("cmd.exe", "/c \"\"" + script + "\"\"", ProcessWindowStyle.Hidden);
                if (Program.FindEdge() != null)
                {
                    return new InstallResult(true, "Microsoft Edge est installé.");
                }
                if (code == 1223)
                {
                    return new InstallResult(false, "Installation de Microsoft Edge annulée (autorisation administrateur refusée).");
                }
            }

            try
            {
                ProcessStartInfo info = new ProcessStartInfo(EdgePageUrl);
                info.UseShellExecute = true;
                Process.Start(info);
            }
            catch
            {
            }
            return new InstallResult(false, "Microsoft Edge n'a pas pu être installé automatiquement. Installez-le depuis la page qui s'ouvre, puis relancez Ayva Stroker Lite.");
        }

        public static string DownloadDriverInf(Action<string> status)
        {
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            string folder = Path.Combine(Path.GetTempPath(), "ayva-setup");
            Directory.CreateDirectory(folder);
            string zip = Path.Combine(folder, "CH341SER.zip");
            string extract = Path.Combine(folder, "CH341SER");
            if (Directory.Exists(extract)) Directory.Delete(extract, true);
            if (File.Exists(zip)) File.Delete(zip);

            if (status != null) status("Téléchargement du pilote CH340...");
            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(DriverZipUrl);
            request.UserAgent = "AyvaStrokerLite";
            request.Timeout = 20000;
            request.ReadWriteTimeout = 30000;
            using (WebResponse response = request.GetResponse())
            using (Stream input = response.GetResponseStream())
            using (FileStream output = File.Create(zip))
            {
                byte[] buffer = new byte[32768];
                int read;
                while ((read = input.Read(buffer, 0, buffer.Length)) > 0)
                {
                    output.Write(buffer, 0, read);
                }
            }

            FileInfo info = new FileInfo(zip);
            if (info.Length < 100000)
            {
                throw new Exception("Fichier du pilote incomplet.");
            }
            ZipFile.ExtractToDirectory(zip, extract);
            string[] infs = Directory.GetFiles(extract, "CH341SER.INF", SearchOption.AllDirectories);
            if (infs.Length == 0)
            {
                throw new Exception("Pilote introuvable dans l'archive.");
            }
            return infs[0];
        }

        static InstallResult InstallDriver(Action<string> status)
        {
            string folder = Path.Combine(Path.GetTempPath(), "ayva-setup");
            string inf;
            try
            {
                inf = DownloadDriverInf(status);
            }
            catch
            {
                return new InstallResult(false, "Le pilote CH340 n'a pas pu être téléchargé. Vérifiez la connexion Internet puis réessayez.");
            }

            status("Installation du pilote USB-SERIAL CH340 (autorisation administrateur demandée)...");
            string pnputil = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.System), "pnputil.exe");
            int code = RunElevated(pnputil, "/add-driver \"" + inf + "\" /install", ProcessWindowStyle.Hidden);
            try { Directory.Delete(folder, true); } catch { }
            if (code == 1223)
            {
                return new InstallResult(false, "Installation du pilote annulée (autorisation administrateur refusée).");
            }
            if (IsDriverInstalled())
            {
                return new InstallResult(true, "Le pilote USB-SERIAL CH340 est installé.");
            }
            return new InstallResult(false, "Le pilote USB-SERIAL CH340 n'a pas pu être installé (code " + code + "). Branchez l'appareil puis réessayez.");
        }

        static int RunElevated(string fileName, string arguments, ProcessWindowStyle windowStyle)
        {
            try
            {
                ProcessStartInfo info = new ProcessStartInfo();
                info.FileName = fileName;
                info.Arguments = arguments;
                info.UseShellExecute = true;
                info.Verb = "runas";
                info.WindowStyle = windowStyle;
                using (Process process = Process.Start(info))
                {
                    if (process == null) return -1;
                    process.WaitForExit();
                    return process.ExitCode;
                }
            }
            catch (System.ComponentModel.Win32Exception ex)
            {
                return ex.NativeErrorCode == 1223 ? 1223 : ex.NativeErrorCode;
            }
            catch
            {
                return -1;
            }
        }
    }

    sealed class SetupForm : Form
    {
        readonly string skipFile;
        readonly List<CheckBox> itemBoxes = new List<CheckBox>();
        readonly List<string> selectedIds = new List<string>();
        readonly Label statusLabel;
        readonly ProgressBar progressBar;
        readonly Button installButton;
        readonly Button laterButton;
        readonly CheckBox dontAskBox;
        bool installing;
        bool finished;

        public SetupForm(List<Prerequisite> items, string skipFile)
        {
            this.skipFile = skipFile;

            Text = "Ayva Stroker Lite";
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); }
            catch { }
            Font = new Font("Segoe UI", 9.5f);
            BackColor = Color.White;
            ForeColor = Color.FromArgb(30, 30, 34);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            MinimizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            AutoScaleMode = AutoScaleMode.None;

            int width = 560;
            int margin = 24;
            int inner = width - margin * 2;
            int y = 20;

            Label title = new Label();
            title.Text = "Préparer Ayva Stroker Lite";
            title.Font = new Font("Segoe UI", 14f, FontStyle.Bold);
            title.AutoSize = true;
            title.Location = new Point(margin, y);
            Controls.Add(title);
            y += 38;

            Label intro = new Label();
            intro.Text = "L'application est déjà incluse dans ce fichier exe. Pour qu'elle fonctionne, ces éléments doivent être installés sur votre ordinateur :";
            intro.Location = new Point(margin, y);
            intro.Size = new Size(inner, 38);
            Controls.Add(intro);
            y += 44;

            foreach (Prerequisite item in items)
            {
                CheckBox box = new CheckBox();
                box.Text = item.Title + "\r\n" + item.Detail;
                box.Location = new Point(margin, y);
                box.Size = new Size(inner, 42);
                box.Checked = true;
                box.Tag = item.Id;
                box.CheckAlign = ContentAlignment.TopLeft;
                box.TextAlign = ContentAlignment.TopLeft;
                Controls.Add(box);
                itemBoxes.Add(box);
                y += 48;
            }
            y += 4;

            statusLabel = new Label();
            statusLabel.Text = "Cliquez sur Installer pour télécharger et installer automatiquement ce qui manque.";
            statusLabel.Location = new Point(margin, y);
            statusLabel.Size = new Size(inner, 56);
            statusLabel.ForeColor = Color.FromArgb(90, 90, 98);
            Controls.Add(statusLabel);
            y += 62;

            progressBar = new ProgressBar();
            progressBar.Location = new Point(margin, y);
            progressBar.Size = new Size(inner, 14);
            progressBar.Style = ProgressBarStyle.Marquee;
            progressBar.Visible = false;
            Controls.Add(progressBar);
            y += 24;

            installButton = new Button();
            installButton.Text = "Installer";
            installButton.Size = new Size(120, 32);
            installButton.Location = new Point(width - margin - 120, y);
            installButton.Click += delegate { StartInstall(); };
            Controls.Add(installButton);

            laterButton = new Button();
            laterButton.Text = "Plus tard";
            laterButton.Size = new Size(110, 32);
            laterButton.Location = new Point(installButton.Left - 10 - laterButton.Width, y);
            laterButton.Click += delegate { Close(); };
            Controls.Add(laterButton);

            dontAskBox = new CheckBox();
            dontAskBox.Text = "Ne plus me proposer au démarrage";
            dontAskBox.AutoSize = true;
            dontAskBox.Location = new Point(margin, y + 6);
            dontAskBox.ForeColor = Color.FromArgb(90, 90, 98);
            Controls.Add(dontAskBox);

            AcceptButton = installButton;
            CancelButton = laterButton;
            ClientSize = new Size(width, y + 32 + 20);
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            if (installing)
            {
                e.Cancel = true;
                return;
            }
            if (!finished && dontAskBox.Visible && dontAskBox.Checked)
            {
                try { File.WriteAllText(skipFile, "1"); }
                catch { }
            }
            base.OnFormClosing(e);
        }

        void StartInstall()
        {
            if (installing) return;
            selectedIds.Clear();
            foreach (CheckBox box in itemBoxes)
            {
                if (box.Checked) selectedIds.Add(Convert.ToString(box.Tag));
            }
            if (selectedIds.Count == 0)
            {
                statusLabel.Text = "Cochez au moins un élément à installer, ou cliquez sur Plus tard.";
                return;
            }

            installing = true;
            foreach (CheckBox box in itemBoxes) box.Enabled = false;
            installButton.Enabled = false;
            laterButton.Enabled = false;
            dontAskBox.Visible = false;
            progressBar.Visible = true;
            statusLabel.ForeColor = Color.FromArgb(30, 30, 34);
            UseWaitCursor = true;

            Thread worker = new Thread(InstallWorker);
            worker.IsBackground = true;
            worker.Start();
        }

        void InstallWorker()
        {
            List<string> okIds = new List<string>();
            List<string> errors = new List<string>();
            foreach (string id in selectedIds)
            {
                InstallResult result = SetupCheck.Install(id, delegate(string message)
                {
                    SetStatus(message);
                });
                if (result.Ok) okIds.Add(id);
                else errors.Add(result.Message);
            }
            try
            {
                BeginInvoke((MethodInvoker)delegate { FinishInstall(okIds, errors); });
            }
            catch
            {
            }
        }

        void SetStatus(string text)
        {
            try
            {
                if (IsDisposed) return;
                if (InvokeRequired)
                {
                    BeginInvoke((MethodInvoker)delegate { statusLabel.Text = text; });
                }
                else
                {
                    statusLabel.Text = text;
                }
            }
            catch
            {
            }
        }

        void FinishInstall(List<string> okIds, List<string> errors)
        {
            installing = false;
            UseWaitCursor = false;
            progressBar.Visible = false;

            if (errors.Count == 0)
            {
                finished = true;
                DialogResult = DialogResult.OK;
                Close();
                return;
            }

            foreach (CheckBox box in itemBoxes)
            {
                string id = Convert.ToString(box.Tag);
                if (okIds.Contains(id))
                {
                    box.Checked = false;
                    box.Enabled = false;
                }
                else
                {
                    box.Enabled = true;
                }
            }
            statusLabel.ForeColor = Color.FromArgb(160, 40, 40);
            statusLabel.Text = string.Join("\r\n", errors.ToArray());
            installButton.Enabled = true;
            installButton.Text = "Réessayer";
            laterButton.Enabled = true;
            laterButton.Text = "Continuer";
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

    // Finds the SR6 / OSR2 serial port (CH340 USB adapter) and exposes it to the
    // app through a WebSocket, so the app connects without the slow Edge serial
    // port search dialog. Falls back to Web Serial in the page when no port is
    // found or the port cannot be opened.
    static class SerialBridge
    {
        public const int BaudRate = 115200;

        public static string FindDevicePort()
        {
            string usbCandidate = null;
            try
            {
                using (ManagementObjectSearcher searcher = new ManagementObjectSearcher(
                    "SELECT Name, PNPDeviceID FROM Win32_PnPEntity WHERE Name LIKE '%(COM%)'"))
                {
                    foreach (ManagementObject item in searcher.Get())
                    {
                        try
                        {
                            string name = Convert.ToString(item["Name"]);
                            string pnp = Convert.ToString(item["PNPDeviceID"]);
                            string port = ExtractComPort(name);
                            if (port == null) continue;
                            if (name.IndexOf("CH340", StringComparison.OrdinalIgnoreCase) >= 0 ||
                                name.IndexOf("CH341", StringComparison.OrdinalIgnoreCase) >= 0 ||
                                pnp.IndexOf("VID_1A86", StringComparison.OrdinalIgnoreCase) >= 0)
                            {
                                return port;
                            }
                            if (usbCandidate == null &&
                                ((pnp != null && pnp.StartsWith("USB", StringComparison.OrdinalIgnoreCase)) ||
                                 name.IndexOf("USB-SERIAL", StringComparison.OrdinalIgnoreCase) >= 0 ||
                                 name.IndexOf("USB Serial", StringComparison.OrdinalIgnoreCase) >= 0))
                            {
                                usbCandidate = port;
                            }
                        }
                        catch
                        {
                        }
                        finally
                        {
                            try { item.Dispose(); } catch { }
                        }
                    }
                }
            }
            catch
            {
            }
            if (usbCandidate != null) return usbCandidate;
            try
            {
                string[] ports = SerialPort.GetPortNames();
                if (ports != null && ports.Length == 1)
                {
                    return ports[0].Trim().ToUpperInvariant();
                }
            }
            catch
            {
            }
            return null;
        }

        static string ExtractComPort(string name)
        {
            if (string.IsNullOrEmpty(name)) return null;
            int start = name.LastIndexOf("(COM", StringComparison.OrdinalIgnoreCase);
            if (start < 0) return null;
            int end = name.IndexOf(')', start);
            if (end < 0) return null;
            string port = name.Substring(start + 1, end - start - 1).Trim();
            if (port.Length < 4) return null;
            for (int i = 3; i < port.Length; i++)
            {
                if (!char.IsDigit(port[i])) return null;
            }
            return port.ToUpperInvariant();
        }

        public static string StatusJson()
        {
            string port = FindDevicePort();
            if (port == null) return "{\"available\":false}";
            return "{\"available\":true,\"port\":\"" + port + "\"}";
        }

        public static SerialPort OpenDevicePort()
        {
            string port = FindDevicePort();
            if (port == null) return null;
            SerialPort serial = null;
            try
            {
                serial = new SerialPort(port, BaudRate, Parity.None, 8, StopBits.One);
                serial.Handshake = Handshake.None;
                serial.DtrEnable = true;
                serial.RtsEnable = true;
                serial.ReadTimeout = 500;
                serial.WriteTimeout = 1000;
                serial.Open();
                return serial;
            }
            catch
            {
                if (serial != null)
                {
                    try { serial.Dispose(); } catch { }
                }
                return null;
            }
        }

        public static void AcceptWebSocket(NetworkStream stream, string key)
        {
            string accept = Convert.ToBase64String(SHA1.Create().ComputeHash(
                Encoding.ASCII.GetBytes(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")));
            string response =
                "HTTP/1.1 101 Switching Protocols\r\n" +
                "Upgrade: websocket\r\n" +
                "Connection: Upgrade\r\n" +
                "Sec-WebSocket-Accept: " + accept + "\r\n" +
                "\r\n";
            byte[] bytes = Encoding.ASCII.GetBytes(response);
            stream.Write(bytes, 0, bytes.Length);
        }

        // Reads masked client text frames and passes their text to writeText.
        public static void PumpWebSocket(Stream stream, Action<string> writeText)
        {
            StringBuilder message = new StringBuilder();
            byte[] header = new byte[2];
            while (true)
            {
                if (!ReadExact(stream, header, 2)) break;
                bool fin = (header[0] & 0x80) != 0;
                int opcode = header[0] & 0x0F;
                bool masked = (header[1] & 0x80) != 0;
                long length = header[1] & 0x7F;
                if (length == 126)
                {
                    byte[] ext = new byte[2];
                    if (!ReadExact(stream, ext, 2)) break;
                    length = (ext[0] << 8) | ext[1];
                }
                else if (length == 127)
                {
                    byte[] ext = new byte[8];
                    if (!ReadExact(stream, ext, 8)) break;
                    length = 0;
                    for (int i = 0; i < 8; i++) length = (length << 8) | ext[i];
                }
                if (length < 0 || length > 65536) break;
                byte[] mask = new byte[4];
                if (masked && !ReadExact(stream, mask, 4)) break;
                byte[] payload = new byte[length];
                if (length > 0 && !ReadExact(stream, payload, (int)length)) break;
                if (masked)
                {
                    for (int i = 0; i < payload.Length; i++) payload[i] = (byte)(payload[i] ^ mask[i % 4]);
                }

                if (opcode == 0x8)
                {
                    SendFrame(stream, 0x8, new byte[0]);
                    break;
                }
                if (opcode == 0x9)
                {
                    SendFrame(stream, 0xA, payload);
                    continue;
                }
                if (opcode == 0xA) continue;
                if (opcode == 0x1 || opcode == 0x0)
                {
                    message.Append(Encoding.UTF8.GetString(payload));
                    if (!fin) continue;
                    string text = message.ToString();
                    message.Length = 0;
                    if (text.Length == 0) continue;
                    try
                    {
                        writeText(text);
                    }
                    catch
                    {
                        SendFrame(stream, 0x8, new byte[0]);
                        break;
                    }
                }
            }
        }

        static bool ReadExact(Stream stream, byte[] buffer, int count)
        {
            int offset = 0;
            while (offset < count)
            {
                int read;
                try
                {
                    read = stream.Read(buffer, offset, count - offset);
                }
                catch
                {
                    return false;
                }
                if (read <= 0) return false;
                offset += read;
            }
            return true;
        }

        static void SendFrame(Stream stream, int opcode, byte[] payload)
        {
            try
            {
                byte[] frame;
                if (payload.Length < 126)
                {
                    frame = new byte[2 + payload.Length];
                    frame[0] = (byte)(0x80 | opcode);
                    frame[1] = (byte)payload.Length;
                    Buffer.BlockCopy(payload, 0, frame, 2, payload.Length);
                }
                else
                {
                    frame = new byte[4 + payload.Length];
                    frame[0] = (byte)(0x80 | opcode);
                    frame[1] = 126;
                    frame[2] = (byte)((payload.Length >> 8) & 0xFF);
                    frame[3] = (byte)(payload.Length & 0xFF);
                    Buffer.BlockCopy(payload, 0, frame, 4, payload.Length);
                }
                stream.Write(frame, 0, frame.Length);
            }
            catch
            {
            }
        }
    }

    sealed class StaticServer
    {
        readonly string root;
        readonly string profileDir;
        readonly TcpListener listener;
        readonly Dictionary<string, string> mime;
        volatile bool running;

        public StaticServer(string root, int port, string profileDir)
        {
            this.root = Path.GetFullPath(root);
            this.profileDir = profileDir;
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
                    string head = ReadRequestHead(stream);
                    if (head == null) return;

                    int firstLineEnd = head.IndexOf("\r\n");
                    string requestLine = firstLineEnd >= 0 ? head.Substring(0, firstLineEnd) : head;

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
                    if (path == "/api/open-settings")
                    {
                        if (method != "POST")
                        {
                            WriteText(stream, 405, "Method Not Allowed", "text/plain", "Method not allowed");
                            return;
                        }
                        try
                        {
                            string folder = Path.Combine(this.profileDir, "Local Storage", "leveldb");
                            if (!Directory.Exists(folder)) folder = Path.Combine(this.profileDir, "Local Storage");
                            if (!Directory.Exists(folder)) folder = this.profileDir;
                            if (!Directory.Exists(folder)) Directory.CreateDirectory(folder);
                            ProcessStartInfo explorer = new ProcessStartInfo("explorer.exe", "\"" + folder + "\"");
                            explorer.UseShellExecute = false;
                            Process.Start(explorer);
                            WriteText(stream, 200, "OK", "application/json", "{\"ok\":true}");
                        }
                        catch
                        {
                            WriteText(stream, 500, "Internal Server Error", "application/json", "{\"ok\":false}");
                        }
                        return;
                    }
                    if (path == "/api/serial/status")
                    {
                        if (method != "GET" && method != "HEAD")
                        {
                            WriteText(stream, 405, "Method Not Allowed", "text/plain", "Method not allowed");
                            return;
                        }
                        WriteText(stream, 200, "OK", "application/json", SerialBridge.StatusJson());
                        return;
                    }
                    if (path == "/api/serial")
                    {
                        if (method != "GET")
                        {
                            WriteText(stream, 405, "Method Not Allowed", "text/plain", "Method not allowed");
                            return;
                        }
                        string upgrade = GetHeader(head, "Upgrade");
                        if (upgrade == null || !string.Equals(upgrade, "websocket", StringComparison.OrdinalIgnoreCase))
                        {
                            WriteText(stream, 400, "Bad Request", "application/json", "{\"ok\":false}");
                            return;
                        }
                        if (!IsSameOrigin(head))
                        {
                            WriteText(stream, 403, "Forbidden", "application/json", "{\"ok\":false}");
                            return;
                        }
                        string wsKey = GetHeader(head, "Sec-WebSocket-Key");
                        if (string.IsNullOrEmpty(wsKey))
                        {
                            WriteText(stream, 400, "Bad Request", "application/json", "{\"ok\":false}");
                            return;
                        }
                        SerialPort serial = SerialBridge.OpenDevicePort();
                        if (serial == null)
                        {
                            WriteText(stream, 503, "Service Unavailable", "application/json", "{\"ok\":false}");
                            return;
                        }
                        try
                        {
                            SerialBridge.AcceptWebSocket(stream, wsKey);
                            client.ReceiveTimeout = 0;
                            client.SendTimeout = 0;
                            SerialBridge.PumpWebSocket(stream, delegate(string text)
                            {
                                byte[] data = Encoding.ASCII.GetBytes(text);
                                serial.Write(data, 0, data.Length);
                            });
                        }
                        finally
                        {
                            try { if (serial.IsOpen) serial.Close(); } catch { }
                            try { serial.Dispose(); } catch { }
                        }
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
        // and Chromium may drop the response.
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
            return head.Length == 0 ? null : head;
        }

        static string GetHeader(string head, string name)
        {
            string[] lines = head.Split(new string[] { "\r\n" }, StringSplitOptions.None);
            for (int i = 1; i < lines.Length; i++)
            {
                int colon = lines[i].IndexOf(':');
                if (colon <= 0) continue;
                if (string.Equals(lines[i].Substring(0, colon).Trim(), name, StringComparison.OrdinalIgnoreCase))
                {
                    return lines[i].Substring(colon + 1).Trim();
                }
            }
            return null;
        }

        // Only the app page served by this launcher may use the serial bridge.
        static bool IsSameOrigin(string head)
        {
            string origin = GetHeader(head, "Origin");
            string host = GetHeader(head, "Host");
            if (string.IsNullOrEmpty(origin) || string.IsNullOrEmpty(host)) return false;
            if (!origin.StartsWith("http://", StringComparison.OrdinalIgnoreCase)) return false;
            return string.Equals(origin.Substring(7), host, StringComparison.OrdinalIgnoreCase);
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
