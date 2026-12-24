+++
title = "An opt-in Windows 11 context menu, delivered through Intune"
description = "A small Win32 package that lets people bring back the classic right-click menu themselves, and lets IT take it back cleanly."
date = "2025-01-22"
status = "Released"
stack = ["PowerShell", "Microsoft Intune", "Win32 packaging", "Windows registry"]
repo = "https://github.com/jason-dawnbreaktech/w11-rightclick-w32"
relatedPost = "restore-w11-context"
cover = "../../static/images/comp-portal-1.png"
coverAlt = "The package in Company Portal, showing as installed, with a note that it restarts File Explorer."
featured = true
+++

## Problem

A modernization effort moved every end user to Windows 11. The redesigned right-click menu arrived with it, and the complaints were loud: some of the most used commands, such as copy and paste, had turned from words into symbols.

The classic menu can be restored with a single registry key. The harder question was how to offer that to a whole organization without forcing it on people who liked the new menu, and without leaving a change behind that nobody could reverse.

## Approach

Make it a choice. The change ships as a Win32 app in Company Portal, so each person installs it when they want it and uninstalls it when they don't. Intune tracks its state like any other app.

That also gave people a reason to open Company Portal, which had been slow to catch on.

## Architecture

<ol class="flow">
<li><strong>Company Portal</strong> A person chooses Install or Uninstall.</li>
<li><strong>Intune management agent</strong> Runs the package in that user's context, from a 32-bit process.</li>
<li><strong>64-bit PowerShell</strong> Started through <code>sysnative</code> to avoid 32-bit redirection.</li>
<li><strong>Current user's registry</strong> The script creates or removes one key.</li>
<li><strong>Detection script</strong> Reads the key back and reports the state to Intune.</li>
</ol>

The key is an empty default value at this path:

```text
HKCU\Software\Classes\CLSID\{86ca1aa0-34aa-4e8b-a509-50c905bae2a2}\InprocServer32
```

## Tradeoffs

| Decision | Alternative | Why |
| --- | --- | --- |
| Run as the user | Run as SYSTEM and edit every loaded user hive | The setting is personal. User context changes one profile and needs no hive enumeration. |
| Optional app | Required app or policy | People who prefer the new menu keep it. |
| Custom detection script | Intune's built-in registry rule | The value has to exist and be empty. A script can check exactly that. |
| Call PowerShell through `sysnative` | Call `powershell.exe` directly | Intune's 32-bit host would otherwise be redirected to a different registry view. |

The SYSTEM route was tried along the way. Those scripts are still in the repository under `system-scripts/`, as a reference for changes that do need to reach every loaded profile on a machine.

## Implementation

Install and uninstall are separate scripts that check the current state before acting, so running either one twice is safe. Detection is a single condition:

```powershell
if ((Get-ItemProperty "HKCU:\Software\Classes\CLSID\{86ca1aa0-34aa-4e8b-a509-50c905bae2a2}\InprocServer32")."(Default)" -eq "") {
    Write-Output "The classic right-click context menu is already restored."
    Exit 0
} else {
    Exit 1
}
```

The install script restarts Explorer so the change shows immediately, and the Company Portal description warns people first. The uninstall script only removes the key, so the Windows 11 menu returns the next time Explorer starts.

## Outcome

People could turn the classic menu on and off themselves, IT kept an administrative way to undo it, and Company Portal gained a reason to be opened. The scripts are public and small enough to read in a few minutes.
