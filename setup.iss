[Setup]
AppName=AI Workspace
AppVersion=1.0
DefaultDirName={autopf}\AI Workspace
DefaultGroupName=AI Workspace
SetupIconFile=app_icon.ico
UninstallDisplayIcon={app}\AI Workspace.exe
OutputDir=installer
OutputBaseFilename=AI Workspace Setup
Compression=lzma
SolidCompression=yes
[Tasks]
Name: desktopicon; Description: Create a desktop shortcut; GroupDescription: Additional icons:
[Files]
Source: dist\AI Workspace.exe; DestDir: {app}; Flags: ignoreversion
[Icons]
Name: {group}\AI Workspace; Filename: {app}\AI Workspace.exe
Name: {autodesktop}\AI Workspace; Filename: {app}\AI Workspace.exe; Tasks: desktopicon
[Run]
Filename: {app}\AI Workspace.exe; Description: Launch AI Workspace; Flags: nowait postinstall skipifsilent