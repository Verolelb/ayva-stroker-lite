@echo off
:: Se place dans le dossier ou se trouve ce fichier .bat
cd /d "%~dp0"

echo Lancement de Ayva Stroker Lite...
echo.

:: Verifie si les dependances sont installees (si le dossier node_modules n'existe pas)
if not exist "node_modules" (
    echo Premiere execution detectee. Installation des dependances en cours...
    call npm install
)

:: Ouvre Microsoft Edge sur l'application des que le serveur est pret (3 secondes de delai)
start "Ayva - Edge" /min cmd /c "timeout /t 3 /nobreak & start msedge http://localhost:8081"

:: Lance l'application sur le port 8081
call npm run dev

:: Garde la fenetre ouverte en cas d'erreur
pause
