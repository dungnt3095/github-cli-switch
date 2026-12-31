; Cài Git và GitHub CLI bằng winget nếu máy chưa có. Thông báo theo ngôn ngữ của bộ cài.
!macro INSTALL_WITH_WINGET EXE ID
  nsExec::Exec 'cmd /c where ${EXE}'
  Pop $0
  ${If} $0 != 0
    ${If} $LANGUAGE == 1066
      DetailPrint "Đang cài ${ID}..."
    ${Else}
      DetailPrint "Installing ${ID}..."
    ${EndIf}
    nsExec::ExecToLog 'winget install --id ${ID} --exact --source winget --silent --accept-package-agreements --accept-source-agreements'
    Pop $0
    ${If} $0 != 0
      ${If} $LANGUAGE == 1066
        MessageBox MB_OK|MB_ICONEXCLAMATION "Không tự cài được ${ID}. Hãy cài tay rồi mở lại app." /SD IDOK
      ${Else}
        MessageBox MB_OK|MB_ICONEXCLAMATION "Could not install ${ID}. Install it manually, then reopen the app." /SD IDOK
      ${EndIf}
    ${EndIf}
  ${EndIf}
!macroend

!macro NSIS_HOOK_POSTINSTALL
  !insertmacro INSTALL_WITH_WINGET "git" "Git.Git"
  !insertmacro INSTALL_WITH_WINGET "gh" "GitHub.cli"
!macroend
