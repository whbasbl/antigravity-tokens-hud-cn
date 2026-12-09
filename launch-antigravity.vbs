' Antigravity Tokens HUD CN - Windows One-Click Launcher
' 1) Ensures the independent node.exe HUD daemon is running (never uses Antigravity.exe as Node)
' 2) Launches antigravity-hans (if installed) or official Antigravity with --remote-debugging-port=9222
Option Explicit
Dim sh, fso, wmi, procs, home, localApp, pf, pf86
Dim hudScript, nodeExe, hansDir, hansExe, agyExe, onlyHud

Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
home = sh.ExpandEnvironmentStrings("%USERPROFILE%")
localApp = sh.ExpandEnvironmentStrings("%LOCALAPPDATA%")
pf = sh.ExpandEnvironmentStrings("%ProgramFiles%")
pf86 = sh.ExpandEnvironmentStrings("%ProgramFiles(x86)%")

hudScript = home & "\.antigravity-tokens-hud\index.js"

nodeExe = pf & "\nodejs\node.exe"
If Not fso.FileExists(nodeExe) Then
  If fso.FileExists(pf86 & "\nodejs\node.exe") Then
    nodeExe = pf86 & "\nodejs\node.exe"
  ElseIf fso.FileExists(localApp & "\Programs\nodejs\node.exe") Then
    nodeExe = localApp & "\Programs\nodejs\node.exe"
  Else
    nodeExe = "node.exe"
  End If
End If

onlyHud = False
If WScript.Arguments.Count > 0 Then
  If LCase(WScript.Arguments(0)) = "/hud-only" Then onlyHud = True
End If

' 1. Start HUD daemon via independent node.exe if not already running
Set wmi = GetObject("winmgmts:\\.\root\cimv2")
Set procs = wmi.ExecQuery("SELECT ProcessId FROM Win32_Process WHERE Name = 'node.exe' AND CommandLine LIKE '%antigravity-tokens-hud%index.js%'")
If procs.Count = 0 Then
  sh.Run """" & nodeExe & """ """ & hudScript & """", 0, False
End If

If onlyHud Then WScript.Quit 0

' 2. Prefer antigravity-hans if installed; otherwise launch official Antigravity with local CDP port
hansDir = localApp & "\Programs\antigravity-hans"
hansExe = hansDir & "\antigravity-hans.exe"
If fso.FileExists(hansExe) Then
  sh.CurrentDirectory = hansDir
  sh.Run """" & hansExe & """ --app --nogui", 0, False
  WScript.Quit 0
End If

agyExe = localApp & "\Programs\antigravity\Antigravity.exe"
If Not fso.FileExists(agyExe) Then agyExe = pf & "\Antigravity\Antigravity.exe"
If fso.FileExists(agyExe) Then
  sh.CurrentDirectory = fso.GetParentFolderName(agyExe)
  sh.Run """" & agyExe & """ --remote-debugging-port=9222", 1, False
End If
