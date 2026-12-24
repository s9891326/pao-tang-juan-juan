# 用 Windows 內建語音把每個字各唸一次，存成 WAV。用法：voice.ps1 <字.txt> <輸出資料夾>
param($chars, $out)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage, ContentType = WindowsRuntime]
$m = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Wait-Op($op, $type) { $t = $m.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(); $t.Result }
$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$list = (Get-Content $chars -Encoding utf8 -Raw).Trim().ToCharArray()
foreach ($v in 'Yating', 'Zhiwei') {
  $s.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -like "*$v*" } | Select-Object -First 1
  foreach ($c in $list) {
    $st = Wait-Op ($s.SynthesizeTextToStreamAsync([string]$c)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
    $r = New-Object Windows.Storage.Streams.DataReader($st.GetInputStreamAt(0))
    $null = Wait-Op ($r.LoadAsync([uint32]$st.Size)) ([uint32])
    $b = New-Object byte[] $st.Size; $r.ReadBytes($b)
    [IO.File]::WriteAllBytes("$out\$v-$([int]$c).wav", $b)
  }
}
"done $($list.Count)"
