#requires -Version 7
# Sàmm : lance le serveur de lecture. pwsh -File samm.ps1 [-Config <fichier>]
param([string]$Config = (Join-Path $PSScriptRoot 'samm.config.json'))
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'serveur/serveur.ps1')
Start-Samm (Read-Config $Config)
