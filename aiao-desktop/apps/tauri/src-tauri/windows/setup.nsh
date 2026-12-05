!include LogicLib.nsh

!macroundef CheckIfAppIsRunning
!macro CheckIfAppIsRunning executablePath productName
  ${If} ${FileExists} "${executablePath}"
    Push $0
    Push $1
    Push $2
    Push $3
    StrCpy $2 0
    StrCpy $3 0
    System::Call 'RSTRTMGR::RmStartSession(*i .r0, i0, w)i.r1'
    ${If} $1 == 0
      System::Call 'RSTRTMGR::RmRegisterResources(ir0, i1, *ws, i0, p0, i0, p0)i.r1' "${executablePath}"
      ${If} $1 == 0
        System::Call 'RSTRTMGR::RmGetList(ir0, *i .r2, *i0, p0, *i .r3)i.r1'
      ${EndIf}
      System::Call 'RSTRTMGR::RmEndSession(ir0)'
    ${EndIf}
    ${If} $1 != 0
    ${OrIf} $2 != 0
    ${OrIf} $3 != 0
      DetailPrint "Application close check returned $1, processes $2, restart flags $3 for ${executablePath}"
      IfSilent +2
      MessageBox MB_ICONEXCLAMATION|MB_OK "Save your work in ${productName}, quit the application, and try again. If you already quit, close any other process using the installation files."
      SetErrorLevel 1603
      Abort
    ${EndIf}
    Pop $3
    Pop $2
    Pop $1
    Pop $0
  ${EndIf}
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  ${If} $DeleteAppDataCheckboxState = 1
    IfSilent +2
    MessageBox MB_ICONEXCLAMATION|MB_OK "Uninstallation stopped. To delete the Aiao Desktop workspace, open Disk Utility > Prepare to Uninstall in Aiao Desktop. To keep the data, run the uninstaller again without selecting Delete app data."
    SetErrorLevel 1603
    Abort
  ${EndIf}
!macroend
