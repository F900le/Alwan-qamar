using System; using System.Collections.Generic; using System.Runtime.InteropServices; using System.Threading;
// The button on the side of the pen, and its other end. A web page hears of the button only while the tip touches the glass; Windows knows it in the air too.
// This listens to the pen digitizer alone (never the keyboard, the mouse or touch) and counts the presses.
public static class PenButton {
  delegate IntPtr WndProc(IntPtr h, uint m, IntPtr w, IntPtr l);
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] struct WC { public uint style; public WndProc proc; public int ce, we; public IntPtr inst, icon, cur, bg; public string menu, name; }
  [StructLayout(LayoutKind.Sequential)] struct RID { public ushort page, usage; public uint flags; public IntPtr hwnd; }
  [StructLayout(LayoutKind.Sequential)] struct MSG { public IntPtr h; public uint m; public IntPtr w, l; public uint t; public int x, y; }
  [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern ushort RegisterClassW(ref WC c);
  [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern IntPtr CreateWindowExW(uint ex, string cls, string name, uint st, int x, int y, int w, int h, IntPtr parent, IntPtr menu, IntPtr inst, IntPtr p);
  [DllImport("user32.dll")] static extern IntPtr DefWindowProcW(IntPtr h, uint m, IntPtr w, IntPtr l);
  [DllImport("user32.dll", SetLastError = true)] static extern bool RegisterRawInputDevices([In] RID[] d, uint n, uint s);
  [DllImport("user32.dll", SetLastError = true)] static extern uint GetRawInputData(IntPtr h, uint c, byte[] b, ref uint n, uint hs);
  [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern uint GetRawInputDeviceInfoW(IntPtr h, uint c, byte[] b, ref uint n);
  [DllImport("user32.dll")] static extern int GetMessageW(out MSG m, IntPtr h, uint a, uint b);
  [DllImport("user32.dll")] static extern IntPtr DispatchMessageW(ref MSG m);
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern IntPtr GetModuleHandleW(string n);
  [DllImport("hid.dll")] static extern int HidP_GetUsages(int type, ushort page, ushort link, [Out] ushort[] list, ref uint n, byte[] prep, byte[] rep, uint len);
  public static volatile int Presses = 0, End = 0, Error = 0; public static string Seen = "";
  static int side = 0; static WndProc keep; static Dictionary<IntPtr, byte[]> prep = new Dictionary<IntPtr, byte[]>(); static HashSet<string> seen = new HashSet<string>();
  public static void Start() { var t = new Thread(Run); t.IsBackground = true; t.SetApartmentState(ApartmentState.STA); t.Start(); }
  static void Run() {
    keep = Proc; var c = new WC(); c.proc = keep; c.inst = GetModuleHandleW(null); c.name = "QamarPenButton"; RegisterClassW(ref c);
    IntPtr h = CreateWindowExW(0, c.name, "", 0, 0, 0, 0, 0, new IntPtr(-3), IntPtr.Zero, c.inst, IntPtr.Zero); if (h == IntPtr.Zero) { Error = Marshal.GetLastWin32Error(); return; }
    var d = new RID[] { new RID { page = 0x0D, usage = 0x02, flags = 0x100, hwnd = h } }; // 0x100: also while the game's own window is in front
    if (!RegisterRawInputDevices(d, 1, (uint)Marshal.SizeOf(typeof(RID)))) { Error = Marshal.GetLastWin32Error(); return; }
    MSG m; while (GetMessageW(out m, IntPtr.Zero, 0, 0) > 0) DispatchMessageW(ref m);
  }
  static IntPtr Proc(IntPtr h, uint m, IntPtr w, IntPtr l) { if (m == 0x00FF) { try { Read(l); } catch { } } return DefWindowProcW(h, m, w, l); }
  static void Read(IntPtr l) {
    uint n = 0, hs = (uint)(8 + 2 * IntPtr.Size); GetRawInputData(l, 0x10000003, null, ref n, hs); if (n == 0) return; var b = new byte[n]; if (GetRawInputData(l, 0x10000003, b, ref n, hs) == uint.MaxValue) return; if (BitConverter.ToUInt32(b, 0) != 2) return;
    IntPtr dev = new IntPtr(BitConverter.ToInt64(b, 8)); byte[] pd; if (!prep.TryGetValue(dev, out pd)) { uint k = 0; GetRawInputDeviceInfoW(dev, 0x20000005, null, ref k); pd = new byte[k]; GetRawInputDeviceInfoW(dev, 0x20000005, pd, ref k); prep[dev] = pd; }
    int size = BitConverter.ToInt32(b, (int)hs), count = BitConverter.ToInt32(b, (int)hs + 4); for (int i = 0; i < count; i++) { var r = new byte[size]; Array.Copy(b, (int)hs + 8 + i * size, r, 0, size); Take(pd, r); }
  }
  static void Take(byte[] pd, byte[] r) {
    var u = new ushort[32]; uint n = 32; if (HidP_GetUsages(0, 0x0D, 0, u, ref n, pd, r, (uint)r.Length) != 0x00110000) return; int bar = 0, end = 0, near = 0; string s = "";
    for (int i = 0; i < n; i++) { s += u[i].ToString("X2") + " "; if (u[i] == 0x44 || u[i] == 0x5A) bar = 1; else if (u[i] == 0x45 || u[i] == 0x3C) end = 1; else if (u[i] == 0x32) near = 1; } // 44, 5A: the side button · 3C, 45: the other end · 32: near the glass
    if (seen.Count < 40 && seen.Add(s)) Seen += "[" + s.Trim() + "] "; if (bar == 1 && side == 0 && end == 0) Presses++; side = bar; if (near == 1) End = end;
  }
}
