@echo off
echo ============================================================
echo    INTELLIGENT PEER LEARNING SYSTEM - STARTUP
echo ============================================================
echo.

echo [1/2] Starting Backend Server...
start "Backend Server" cmd /k "cd /d \"%~dp0backend\" && echo Starting Flask backend server... && echo Backend URL: http://localhost:5000 && python app.py"

echo Waiting for backend to initialize...
timeout /t 5 /nobreak > nul

echo [2/2] Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d \"%~dp0frontend\" && echo Starting React development server... && echo Frontend URL: http://localhost:5173 && npm run dev"

echo.
echo ============================================================
echo                    SYSTEM STARTED!
echo ============================================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo FEATURES:
echo - Data Management: Upload CSV, add students
echo - Clustering: AI-powered group formation
echo - Results: View clustering results
echo - Analytics: System insights
echo.
echo Both servers are running in separate windows.
echo Close the terminal windows to stop the servers.
echo.
echo Press any key to close this window...
pause > nul
