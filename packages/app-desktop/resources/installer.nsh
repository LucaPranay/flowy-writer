; custom: Flowy Writer appears under "Open with" for Markdown and text files.
; The default program of .md and .txt files is NOT changed, which is why the
; "fileAssociations" setting of electron-builder is not used.

!macro customInstall
  WriteRegStr SHCTX "Software\Classes\FlowyWriter.Markdown" "" "Markdown file"
  WriteRegStr SHCTX "Software\Classes\FlowyWriter.Markdown\DefaultIcon" "" "$INSTDIR\${APP_EXECUTABLE_FILENAME},0"
  WriteRegStr SHCTX "Software\Classes\FlowyWriter.Markdown\shell\open\command" "" '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" "%1"'
  WriteRegStr SHCTX "Software\Classes\.md\OpenWithProgids" "FlowyWriter.Markdown" ""
  WriteRegStr SHCTX "Software\Classes\.markdown\OpenWithProgids" "FlowyWriter.Markdown" ""
  WriteRegStr SHCTX "Software\Classes\FlowyWriter.Text" "" "Text file"
  WriteRegStr SHCTX "Software\Classes\FlowyWriter.Text\DefaultIcon" "" "$INSTDIR\${APP_EXECUTABLE_FILENAME},0"
  WriteRegStr SHCTX "Software\Classes\FlowyWriter.Text\shell\open\command" "" '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" "%1"'
  WriteRegStr SHCTX "Software\Classes\.txt\OpenWithProgids" "FlowyWriter.Text" ""
  WriteRegStr SHCTX "Software\Classes\FlowyWriter.Html" "" "HTML file"
  WriteRegStr SHCTX "Software\Classes\FlowyWriter.Html\DefaultIcon" "" "$INSTDIR\${APP_EXECUTABLE_FILENAME},0"
  WriteRegStr SHCTX "Software\Classes\FlowyWriter.Html\shell\open\command" "" '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" "%1"'
  WriteRegStr SHCTX "Software\Classes\.html\OpenWithProgids" "FlowyWriter.Html" ""
  WriteRegStr SHCTX "Software\Classes\.htm\OpenWithProgids" "FlowyWriter.Html" ""
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend

!macro customUnInstall
  DeleteRegValue SHCTX "Software\Classes\.md\OpenWithProgids" "FlowyWriter.Markdown"
  DeleteRegValue SHCTX "Software\Classes\.markdown\OpenWithProgids" "FlowyWriter.Markdown"
  DeleteRegKey SHCTX "Software\Classes\FlowyWriter.Markdown"
  DeleteRegValue SHCTX "Software\Classes\.txt\OpenWithProgids" "FlowyWriter.Text"
  DeleteRegKey SHCTX "Software\Classes\FlowyWriter.Text"
  DeleteRegValue SHCTX "Software\Classes\.html\OpenWithProgids" "FlowyWriter.Html"
  DeleteRegValue SHCTX "Software\Classes\.htm\OpenWithProgids" "FlowyWriter.Html"
  DeleteRegKey SHCTX "Software\Classes\FlowyWriter.Html"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend
