; AutoWin Studio NSIS custom installer script
; Smart upgrade detection with version comparison

Var OldVersion
Var NewVersion
Var UpgradeMode

!macro preInit
  StrCpy $NewVersion "${VERSION}"
  StrCpy $UpgradeMode 0

  ReadRegStr $0 HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_GUID}" "DisplayVersion"
  StrCmp $0 "" preInitCheckHKU
    StrCpy $OldVersion $0
    Goto preInitHasOld

preInitCheckHKU:
  ReadRegStr $0 HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_GUID}" "DisplayVersion"
  StrCmp $0 "" preInitDone
    StrCpy $OldVersion $0

preInitHasOld:
  ; Simple string compare for version detection
  ; If versions are equal -> same version
  ; Otherwise just detect old version exists and show upgrade info
  StrCmp $OldVersion $NewVersion preInitSame

  ; Different version - assume upgrade
  StrCpy $UpgradeMode 1
  MessageBox MB_OK|MB_ICONINFORMATION "Upgrade detected$\n$\nInstalled: $OldVersion$\nPackage: $NewVersion$\n$\nUser data and license will be preserved."
  Goto preInitDone

preInitSame:
  StrCpy $UpgradeMode 3
  MessageBox MB_YESNO|MB_ICONEXCLAMATION "Same version already installed ($OldVersion)$\n$\nReinstall for repair?" /SD IDYES IDYES preInitSameContinue
  Quit

preInitSameContinue:

preInitDone:
!macroend

!macro customInstall
  StrCmp $UpgradeMode 1 customInstallUpgrade
  StrCmp $UpgradeMode 3 customInstallReinstall
  Goto customInstallDone

customInstallUpgrade:
  MessageBox MB_OK|MB_ICONINFORMATION "Upgrade complete$\n$OldVersion to $NewVersion$\n$\nUser data and license preserved."
  Goto customInstallDone

customInstallReinstall:
  MessageBox MB_OK|MB_ICONINFORMATION "Reinstall complete$\nVersion: $NewVersion$\nConfig and data preserved."
  Goto customInstallDone

customInstallDone:
!macroend
