[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidatePattern('^[a-zA-Z0-9][a-zA-Z0-9_-]{0,47}$')][string]$RunId,
    [ValidateSet('drill','overnight','resume')][string]$Mode = 'drill',
    [switch]$Confirmed
)
$ErrorActionPreference = 'Stop'
if ($Mode -ne 'drill' -and !$Confirmed) { throw 'Operator confirmation required' }
if (-not ('ReceiptPower' -as [type])) {
    Add-Type -TypeDefinition @'
using System.Runtime.InteropServices;
public static class ReceiptPower {
    [DllImport("kernel32.dll", ExactSpelling=true)]
    public static extern uint SetThreadExecutionState(uint flags);
}
'@
}
$continuous = [uint32]2147483648
$previous = [ReceiptPower]::SetThreadExecutionState($continuous + 1)
if (!$previous) { throw 'Cannot request Windows system availability' }
try {
    $options = @('dist/cli.js','supervise',$RunId,$Mode)
    if ($Confirmed) { $options += '--confirmed' }
    & node @options
    if ($LASTEXITCODE -ne 0) { throw "Controller failed: $LASTEXITCODE" }
} finally {
    if (![ReceiptPower]::SetThreadExecutionState($previous)) { throw 'Could not restore previous thread power request' }
}
