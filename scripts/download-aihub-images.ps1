$cookie = "L-VISITOR=x31c09rukejhia; LENA-UID=f6e2d93c.64cdeb684e90b; SCOUTER=z513fcombfavan; egovLatestServerTime=1773369472813; egovExpireSessionTime=1773371272813"
$baseUrl = "https://www.aihub.or.kr/apishell/dwld.do"
$outDir = "E:\aihub-images"

# File keys for 원천데이터 (TS = Training Source)
$files = @{
    "TS_1.문제_초등학교_3학년" = 529059
    "TS_1.문제_초등학교_4학년" = 529060
    "TS_1.문제_초등학교_5학년" = 529061
    "TS_1.문제_초등학교_6학년" = 529062
    "TS_1.문제_중학교_1학년" = 529056
    "TS_1.문제_중학교_2학년" = 529057
    "TS_1.문제_중학교_3학년" = 529058
    "TS_1.문제_고등학교_공통수학" = 529055
}

foreach ($name in $files.Keys) {
    $fileSn = $files[$name]
    $outFile = "$outDir\$name.zip"
    
    if (Test-Path $outFile) {
        Write-Output "SKIP: $name (already exists)"
        continue
    }
    
    Write-Output "Downloading $name (key: $fileSn)..."
    try {
        $session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
        $headers = @{
            "Cookie" = $cookie
            "Referer" = "https://www.aihub.or.kr/aihubdata/data/view.do?dataSetSn=71718"
        }
        
        # POST form submission like the browser does
        $body = @{
            dataSetSn = "71718"
            fileSn = $fileSn
        }
        
        Invoke-WebRequest -Uri $baseUrl -Method Post -Body $body -Headers $headers -OutFile $outFile -UseBasicParsing
        $size = [math]::Round((Get-Item $outFile).Length / 1MB, 1)
        Write-Output "OK: $name → $size MB"
    } catch {
        Write-Output "FAILED: $name → $_"
    }
}

Write-Output "DONE!"
