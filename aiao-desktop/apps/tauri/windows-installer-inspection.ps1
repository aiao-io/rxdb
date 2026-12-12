param([Parameter(Mandatory)][string] $Installer)
$ErrorActionPreference = 'Stop'

$signature = Get-AuthenticodeSignature -LiteralPath $Installer
$publisher = $null
if ($signature.SignerCertificate) {
    $publisher = $signature.SignerCertificate.GetCertHashString([System.Security.Cryptography.HashAlgorithmName]::SHA256).ToLowerInvariant()
}
$version = [System.Diagnostics.FileVersionInfo]::GetVersionInfo($Installer)
[ordered]@{
    status = [string] $signature.Status
    signatureType = [string] $signature.SignatureType
    publisherSha256 = $publisher
    timestampPresent = [bool] $signature.TimeStamperCertificate
    productName = $version.ProductName
    productVersion = '{0}.{1}.{2}.{3}' -f $version.ProductMajorPart, $version.ProductMinorPart, $version.ProductBuildPart, $version.ProductPrivatePart
    fileVersion = '{0}.{1}.{2}.{3}' -f $version.FileMajorPart, $version.FileMinorPart, $version.FileBuildPart, $version.FilePrivatePart
} | ConvertTo-Json -Compress
