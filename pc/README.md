# The game on a Windows laptop

`index.html` runs by itself in any browser. This folder is what the installed copy on the laptop adds around it:

- `launch.ps1` opens the game in Microsoft Edge, full screen, with its own profile folder (`profile\`, where the drawings and settings live), and keeps a small helper beside it until the game is closed. The helper answers on `127.0.0.1:47321` only.
- `penbutton.cs` hears the button on the side of the pen also while the pen is in the air (a web page hears it only while the tip touches the glass).
- The TV button in the grown-ups' corner appears only when this helper answers. The TV's name is `Smart TV`, or the text in `tv.txt`.

The shortcut on the desktop runs `wscript launch.vbs` (which starts `launch.ps1` without a console window) and wears `qamar.ico`.

Copy `dist/index.html`, `dist/v1/`, `launch.ps1` and `penbutton.cs` next to each other. Never delete `profile\`: it holds what the child made.
