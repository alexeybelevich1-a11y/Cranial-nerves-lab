# Builds a 100% offline, UTF-8 (no mojibake) single-file NeuroSim3D-standalone.html
$ErrorActionPreference = 'Stop'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$html  = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'index.html'), [System.Text.Encoding]::UTF8)
$css   = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'styles.css'), [System.Text.Encoding]::UTF8)
$three = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'js\vendor\three.min.js'), [System.Text.Encoding]::UTF8)
$head  = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'js\vendor\human_head_asset.js'), [System.Text.Encoding]::UTF8)
$data  = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'js\data.js'), [System.Text.Encoding]::UTF8)
$scene = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'js\scene3d.js'), [System.Text.Encoding]::UTF8)
$app   = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'js\app.js'), [System.Text.Encoding]::UTF8)

$threeSafe = $three.Replace('</script>', '<\/script>')

$out = $html.Replace('<link rel="stylesheet" href="styles.css" />', "<style>`n$css`n</style>")
$out = $out.Replace('<script src="js/vendor/three.min.js"></script>', "<script>`n$threeSafe`n</script>")
$out = $out.Replace('<script src="js/vendor/human_head_asset.js"></script>', "<script>`n$head`n</script>")
$out = $out.Replace('<script src="js/data.js"></script>', "<script>`n$data`n</script>")
$out = $out.Replace('<script src="js/scene3d.js"></script>', "<script>`n$scene`n</script>")
$out = $out.Replace('<script src="js/app.js"></script>', "<script>`n$app`n</script>")

$dest = Join-Path $PSScriptRoot 'NeuroSim3D-standalone.html'
[System.IO.File]::WriteAllText($dest, $out, $utf8NoBom)
Write-Output "Built $dest ($(([System.IO.FileInfo]$dest).Length) bytes)"
