# Extract images from AI Hub 111 ZIPs and upload to GCS
# Images are organized by grade prefix (P3, P4, P5, P6, M1, M2, M3, H)

Add-Type -AssemblyName System.IO.Compression.FileSystem

$dir111 = Get-ChildItem "E:\AIHUB" -Directory | Where-Object { $_.Name -like "111*" }
$zipFiles = Get-ChildItem "$($dir111.FullName)" -Recurse -Filter "TS_1*.zip"
$tempDir = "C:\temp\math-tutor-images"
$bucket = "gs://math-tutor-images-aihub"

# Create temp extraction directory
if (-not (Test-Path $tempDir)) {
    New-Item -ItemType Directory -Path $tempDir -Force | Out-Null
}

$totalExtracted = 0

foreach ($zf in $zipFiles) {
    Write-Host "`n=== Processing: $($zf.Name) ===" -ForegroundColor Cyan
    
    $zip = [System.IO.Compression.ZipFile]::OpenRead($zf.FullName)
    $pngEntries = $zip.Entries | Where-Object { $_.Name -like "*.png" }
    $count = $pngEntries.Count
    Write-Host "  Images: $count"
    
    # Determine grade subfolder from first file name
    $firstFile = $pngEntries | Select-Object -First 1
    $grade = ""
    if ($firstFile.Name -match "^(P\d|M\d|H)_") {
        $grade = $Matches[1]
    }
    
    $gradeDir = Join-Path $tempDir $grade
    if (-not (Test-Path $gradeDir)) {
        New-Item -ItemType Directory -Path $gradeDir -Force | Out-Null
    }
    
    # Extract all PNGs
    $extracted = 0
    foreach ($entry in $pngEntries) {
        $destPath = Join-Path $gradeDir $entry.Name
        if (-not (Test-Path $destPath)) {
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $destPath, $true)
            $extracted++
        }
    }
    $totalExtracted += $extracted
    Write-Host "  Extracted: $extracted new files (grade: $grade)"
    
    $zip.Dispose()
}

Write-Host "`n=== Total extracted: $totalExtracted ===" -ForegroundColor Green
Write-Host "Temp directory: $tempDir"

# Upload to GCS with parallel copy
Write-Host "`n=== Uploading to GCS ===" -ForegroundColor Cyan
$gradeDirs = Get-ChildItem $tempDir -Directory
foreach ($gd in $gradeDirs) {
    $fileCount = (Get-ChildItem $gd -Filter "*.png").Count
    Write-Host "Uploading $($gd.Name)/: $fileCount files..."
    gcloud storage cp --recursive "$($gd.FullName)/*" "$bucket/images/$($gd.Name)/" --quiet 2>&1
    Write-Host "  Done: $($gd.Name)"
}

Write-Host "`n=== Upload complete ===" -ForegroundColor Green
Write-Host "Public URL pattern: https://storage.googleapis.com/math-tutor-images-aihub/images/{grade}/{filename}"
