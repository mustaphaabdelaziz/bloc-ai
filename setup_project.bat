@echo off
REM Create main project folder
mkdir operating-room-management
cd operating-room-management

REM Create main files
echo. > app.js

REM Config folder
mkdir config
echo. > config\database.js
echo. > config\passport.js
echo. > config\roles.js

REM Other folders
mkdir models
mkdir controllers
mkdir routes
mkdir middleware
mkdir views
mkdir utils

REM Public folder with subfolders
mkdir public
mkdir public\css
mkdir public\scss
mkdir public\js
mkdir public\images

echo Folder structure created successfully!
pause
